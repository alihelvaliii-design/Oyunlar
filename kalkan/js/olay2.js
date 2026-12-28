'use strict';
(() => {
const EKLI = {
'Aydınkale': ['Aydınkale’de', 'Aydınkale’den', 'Aydınkale’ye', 'Aydınkale’yi', 'Aydınkale’nin'],
'Liman': ['limanda', 'limandan', 'limana', 'limanı', 'limanın'],
'Şahinkaya': ['Şahinkaya’da', 'Şahinkaya’dan', 'Şahinkaya’ya', 'Şahinkaya’yı', 'Şahinkaya’nın'],
'Kalkan': ['Kalkan’da', 'Kalkan’dan', 'Kalkan’a', 'Kalkan’ı', 'Kalkan’ın'],
'Ilıca Santrali': ['Ilıca Santrali’nde', 'Ilıca Santrali’nden', 'Ilıca Santrali’ne', 'Ilıca Santrali’ni', 'Ilıca Santrali’nin'],
'Körfez Rafinerisi': ['Körfez Rafinerisi’nde', 'Körfez Rafinerisi’nden', 'Körfez Rafinerisi’ne', 'Körfez Rafinerisi’ni', 'Körfez Rafinerisi’nin'],
'Karasu Barajı': ['Karasu Barajı’nda', 'Karasu Barajı’ndan', 'Karasu Barajı’na', 'Karasu Barajı’nı', 'Karasu Barajı’nın']
};
const EK = ['de', 'den', 'e', 'i', 'in'], DUN = { safak: 'dün şafakta', gunduz: 'dün öğlen', aksam: 'dün akşam', gece: 'dün gece' },
DUNLU = { dunku: { safak: 'dün şafaktaki', gunduz: 'dünkü', aksam: 'dün akşamki', gece: 'dün geceki' }, dunden: { safak: 'dün şafaktan', gunduz: 'dünden', aksam: 'dün akşamdan', gece: 'dün geceden' }, dunu: { safak: 'dün şafağı', gunduz: 'dünü', aksam: 'dün akşamı', gece: 'dün geceyi' }, bugece: { gunduz: 'bugün', aksam: 'bu akşam' } };
const kelime = (k, D) => {
if (k === 'dun') return DUN[D.son && D.son.tod] || DUN.gece;
if (k === 'bugece') return DUNLU.bugece[D.savas && OPS.S && OPS.S.cfg ? OPS.S.cfg.tod : D.sonrakiTod] || 'bu gece';
if (DUNLU[k]) return DUNLU[k][D.son && D.son.tod] || DUNLU[k].gece;
const y = D.yer || 'Aydınkale'; if (k === 'yer') return y === 'Liman' ? 'liman' : y;
const L = EKLI[y]; return L ? L[EK.indexOf(k.slice(3))] : y;
};
const cevir = (t, D) => tirnak(String(t)).replace(/\{(dun(?:ku|den|u)?|bugece|yer(?:de|den|e|i|in)?)\}/gi, (a, k) => {
const v = kelime(k.toLowerCase(), D); return k[1] !== k[1].toLowerCase() ? v.toLocaleUpperCase('tr') : k[0] !== k[0].toLowerCase() ? v[0].toLocaleUpperCase('tr') + v.slice(1) : v;
});
const tirnak = t => t.replace(/"([^"]*)"/g, '“$1”');
const sar = t => typeof t === 'function' ? D => cevir(t(D), D) : /\{(dun|bugece|yer)/i.test(t || '') ? D => cevir(t, D) : typeof t === 'string' ? tirnak(t) : t;
const GUNU = D => ['Pazarmış', 'Pazartesiymiş', 'Salıymış', 'Çarşambaymış', 'Perşembeymiş', 'Cumaymış', 'Cumartesiymiş'][new Date(Date.UTC(2031, 2, 5 + D.gun)).getUTCDay()]; // the date of the paper, ui2.js
const S = (ses, t, y, et, ek) => Object.assign({ ses, t, y, et }, ek);
const ve = (...f) => D => f.every(q => q(D)), Y = (...a) => D => !!D.son.gorev && a.includes(D.yer), T = (...a) => D => a.includes(D.son.tur), G = (...a) => D => a.includes(D.son.gorev), SON = (...a) => D => D.bitti < 14 && a.includes(D.sonrakiTur), HV = (...a) => D => D.bitti < 14 && a.includes(D.wx);
const oldu = D => !!D.son.gorev, w = D => oldu(D) && !!D.kazandi, kayb = D => oldu(D) && !D.kazandi, temiz = D => w(D) && D.gecen === 0, delik = D => oldu(D) && D.gecen > 0, cok = D => oldu(D) && D.gecen > 3, yara = D => oldu(D) && D.yarali > 0, B = k => D => !!D.bayrak[k], once = (k, n) => D => !!D.bayrak[k] && D.gun - D.bayrak[k] <= n, savas = D => D.bitti < 14;
const M = 'meydan', SG = 'siginak', H = 'hastane', O = 'okul', P = 'pazar';
Object.assign(OLAY.AD, {
e: ['Ahmet', 'Hasan', 'Mert', 'Kemal', 'Ozan', 'Rıza', 'Tuna', 'Halil', 'Barış', 'Ekrem', 'Levent', 'Taner', 'Nihat', 'Selçuk', 'Serkan', 'Volkan', 'Cengiz', 'İlhan', 'Yavuz', 'Erdem', 'Orçun', 'Metin', 'Turgut', 'Cihan', 'Uğur', 'Bülent', 'Engin'],
k: ['Ayşe', 'Zehra', 'Sevgi', 'Derya', 'Naz', 'Hatice', 'Selin', 'Meral', 'Esra', 'Filiz', 'Gonca', 'Pınar', 'Aysel', 'Leyla', 'Hülya', 'Bahar', 'Yasemin', 'Müge', 'Feride', 'Canan', 'Nalan', 'İpek', 'Çiğdem', 'Aslı', 'Songül', 'Burcu', 'Perihan'],
soy: ['Demir', 'Çelik', 'Yıldız', 'Koç', 'Aydın', 'Şen', 'Aksoy', 'Kaptan', 'Ünal', 'Doğru', 'Yurt', 'Keskin', 'Taş', 'Bulut', 'Güler', 'Ekinci', 'Tok', 'Çınar', 'Ateş', 'Özkan', 'Kurt', 'Erdal', 'Sezer', 'Yalçın']
});
Object.assign(OLAY.KISI, {
h_nermin: { ad: 'Nermin Usta', unvan: 'Fırıncı', tip: 'firinci', cins: 'k', yas: 57, ton: 1, sac: 'ortulu', tohum: 211 },
h_salih: { ad: 'Kaptan Hayri', unvan: 'Balıkçı', tip: 'balikci', cins: 'e', yas: 66, ton: 2, sac: 'kir', tohum: 223 },
h_ece: { ad: 'Ece', unvan: 'Üçüncü sınıf', tip: 'cocuk', cins: 'k', yas: 9, ton: 0, sac: 'orgu', tohum: 227 },
h_kenan: { ad: 'Kenan Hoca', unvan: 'Öğretmen', tip: 'ogretmen', cins: 'e', yas: 49, ton: 1, sac: 'dokuk', tohum: 229 },
h_sibel: { ad: 'Sibel Hemşire', unvan: 'Başhemşire', tip: 'hemsire', cins: 'k', yas: 36, ton: 1, sac: 'topuz', tohum: 233 },
h_gulsum: { ad: 'Gülsüm Hanım', unvan: 'Murat’ın annesi', tip: 'anne', cins: 'k', yas: 51, ton: 1, sac: 'ortulu', tohum: 239 },
h_murat: { ad: 'Er Murat', unvan: 'KORKUT mürettebatı', tip: 'er', cins: 'e', yas: 22, ton: 1, sac: 'kisa', tohum: 241 },
h_ferit: { ad: 'Bakkal Ferit', unvan: 'Esnaf', tip: 'esnaf', cins: 'e', yas: 54, ton: 1, sac: 'kel', tohum: 251 },
h_yakup: { ad: 'Yakup Muhtar', unvan: 'Çamlıbel muhtarı', tip: 'muhtar', cins: 'e', yas: 68, ton: 2, sac: 'kir', tohum: 257 },
h_duru: { ad: 'Duru', unvan: 'Işık Ekibi', tip: 'gonullu', cins: 'k', yas: 21, ton: 0, sac: 'atkuyrugu', tohum: 263 },
h_orhan: { ad: 'Makinist Orhan', unvan: 'Emekli makinist', tip: 'yasli', cins: 'e', yas: 72, ton: 0, sac: 'kir', tohum: 269 },
h_melek: { ad: 'Melek Hanım', unvan: 'Emekli terzi', tip: 'yasli', cins: 'k', yas: 82, ton: 0, sac: 'topuz', tohum: 271 },
halime: { ad: 'Halime Teyze', unvan: 'Kuşluca', tip: 'yasli', cins: 'k', yas: 71, ton: 2, sac: 'yemeni', tohum: 277 },
g_macide: { ad: 'Macide Ergun', unvan: 'Aydınkale Güncesi', tip: 'gazeteci', cins: 'k', yas: 62, ton: 0, sac: 'kisa', tohum: 307 },
g_cem: { ad: 'Cem Varol', unvan: 'Kanal Burç', tip: 'gazeteci', cins: 'e', yas: 37, ton: 1, sac: 'dokuk', tohum: 311 },
g_suna: { ad: 'Suna Yazgan', unvan: 'Hesap Dergisi', tip: 'gazeteci', cins: 'k', yas: 45, ton: 1, sac: 'topuz', tohum: 313 },
g_tahir: { ad: 'Tahir Oral', unvan: 'Derekent Radyosu', tip: 'gazeteci', cins: 'e', yas: 53, ton: 2, sac: 'kivircik', tohum: 317 },
g_ilgin: { ad: 'Ilgın Tezel', unvan: 'Sokak Arası', tip: 'gazeteci', cins: 'k', yas: 25, ton: 0, sac: 'atkuyrugu', tohum: 331 },
g_ines: { ad: 'Greta Marvik', unvan: 'Kuzey Ajansı', tip: 'gazeteci', cins: 'k', yas: 41, ton: 0, sac: 'kisa', tohum: 337 },
g_rauf: { ad: 'Rauf Tekinalp', unvan: 'Savunma Defteri', tip: 'gazeteci', cins: 'e', yas: 64, ton: 1, sac: 'kir', tohum: 347 },
g_nazli: { ad: 'Nazlı Güner', unvan: 'Foto muhabiri', tip: 'gazeteci', cins: 'k', yas: 32, ton: 2, sac: 'kivircik', tohum: 349 }
});
OLAY.halk.push(
{ id: 'ha_ekmek1', kisi: 'h_nermin', yer: [M, P], tek: 1, agir: 2, konu: 'ekmek', konuAd: 'Fırın', txt: 'Bekçi kapıma dayandı komutanım. Fırının bacası gece uzaktan parlıyormuş. Söndürsem şehir sabaha ekmeksiz kalkıyor, söndürmesem hedef oluyorum. Ben hamurdan anlarım, bu işi siz söyleyin.', duygu: 'yorgun', sec: [
S('sicak', 'Yak fırını. Bacaya kapak yaptırırım, ışığı görünmez.', 'İyi. Kapak gelsin, ilk tepsi sizin. O zamana kadar bir gözüm hamurda, bir gözüm gökte.', { halk: 4, para: -1500, gerilim: 1 }, { bayrak: 'ekmek', sonra: 'ha_ekmek2a', gun: 2, duygu: 'mutlu' }),
S('sert', 'Geceleri sönecek. Ekmek gündüz de pişer.', 'Pişer pişmesine. Kuyruğu görünce beni hatırlayın.', { halk: -4, destek: 4 }, { sonra: 'ha_ekmek2b', gun: 2, duygu: 'yorgun' }),
S('sakin', 'Ordunun seyyar fırınını vereyim, başına sen geç.', 'Olur. Ama hamura ben bakarım. Sizin çocuklar yoğurmuyor, kavga ediyor onunla.', { halk: 2, moral: -3 }, { bayrak: 'ekmek', sonra: 'ha_ekmek2a', gun: 2 })] },
{ id: 'ha_ekmek2a', kisi: 'h_nermin', zincir: 1, konu: 'ekmek', konuAd: 'Fırın', txt: 'Fırın bütün gece yandı, dışarıya bir çizgi ışık sızmadı. Bu sefer de un bitiyor. Değirmenin kamyonu kontrol noktasında üç saat bekliyormuş. Un beklemez komutanım, ben hiç beklemem.', sec: [
S('sicak', 'Un kamyonuna geçiş kâğıdı yazıyorum, durdurmasınlar.', 'Üstüne kocaman ACELE yazın. Sizin çocuklar küçük yazıyı okumuyor.', { halk: 4, istih: -3 }, { bayrak: 'un', duygu: 'mutlu' }),
S('durust', 'Kontrol şart. Ama una ayrı bir sıra açarım.', 'Ayrı sıra da sıradır. Hadi bakalım. Bir saate inerse size poğaça var, inmezse dünkü ekmek.', { halk: 2, istih: 1, moral: -1 }),
S('sicak', 'Kışla deposundaki unun yarısı senin.', 'Asker ne yiyecek peki? Bana bakmayın öyle. Getirin, onlara da ben pişiririm.', { halk: 4, moral: -3 }, { bayrak: 'un' })] },
{ id: 'ha_ekmek2b', kisi: 'h_nermin', zincir: 1, konu: 'ekmek', konuAd: 'Fırın', duygu: 'yorgun', txt: 'Dediğiniz gibi geceleri söndürdük. Sabah beşte kapıda yüz kişi vardı, sekizde ekmek bitti, iki kişi birbirine girdi. Size kızmaya geldim aslında, ona da halim kalmadı.', sec: [
S('durust', 'Sen haklıydın. Bu gece yak, gerisi bende.', 'Haklı çıktığıma sevinirdim ama hamur kabarıyor. Hadi kolay gelsin.', { halk: 4, destek: -3 }, { bayrak: 'ekmek', duygu: 'mutlu' }),
S('sakin', 'Karne çıkaralım, herkese eşit düşsün.', 'Karneyi yazan başka biri olsun. Ben bir defter tutarım, onda da borçlar var.', { halk: -2, destek: 3 }),
S('sakin', 'İki er göndereyim, gündüz iki kat pişir.', 'Gönderin. Biri uzun boylu olsun, üst rafa yetişemiyorum.', { halk: 2, moral: -3 }, { bayrak: 'ekmek' })] },
{ id: 'ha_tekne1', kisi: 'h_salih', yer: [P], tek: 1, agir: 3, konu: 'tekne', konuAd: 'Balıkçı tekneleri', txt: 'Biz geceleri on mil açıktayız komutan. Alçaktan geçeni radarınızdan önce bizim miço görüyor. Çalışıyor sanmayın, sırtüstü yatmış göğe bakıyor. Bize birkaç telsiz verin, o tembellik bir işe yarasın.', sec: [
S('sicak', 'Telsizler akşama sizde. Görün, söyleyin, yaklaşmayın.', 'Yaklaşır mıyım? Füzeye ağ atacak halim yok.', { istih: 6, para: -1800, gerilim: 1 }, { bayrak: 'tekne', sonra: 'ha_tekne2a', gun: 2, duygu: 'gururlu' }),
S('sert', 'Tehlikeli. Geceleri denize çıkmak yasak.', 'Balığa da söyleyin o zaman, gündüz gelsin.', { halk: -4, destek: 4 }, { sonra: 'ha_tekne2b', gun: 2, duygu: 'kizgin' }),
S('sakin', 'Kıyıdan ayrılmayın, gördüğünüzü telefonla söyleyin.', 'Telefon çekse niye telsiz isteyeyim? Peki, çektiği yere kadar açılırız.', { istih: 3, halk: -1 })] },
{ id: 'ha_tekne2a', kisi: 'h_salih', zincir: 1, konu: 'tekne', konuAd: 'Balıkçı tekneleri', duygu: 'endiseli', txt: 'On dört tekne çıktık, on üç döndük. Kısmet’in telsizi sustu. İçinde kardeşimin oğlu var, on dokuz yaşında. Sizi suçlamıyorum komutan. Yalnız başka kime bakacağımı da bilmiyorum.', sec: [
S('sicak', 'Sahil botu şimdi çıkıyor. Sen de bin, yeri göster.', 'Denizi ben bilirim, botu onlar. Buluruz.', { halk: 4, para: -1500, istih: -1 }, { sonra: 'ha_tekne3', gun: 1 }),
S('sakin', 'Keşif uçağını oraya çeviriyorum, gökten baksın.', 'Çevirin. Gözü keskin olsun, tekne beyaz, dalga da beyaz.', { halk: 2, istih: -4 }, { sonra: 'ha_tekne3', gun: 1, duygu: 'endiseli' }),
S('sert', 'Nöbet bitti. Önce herkes limana dönsün.', 'Dönsünler. Ama sayı on dört olmadan ben iskeleden kalkmam.', { halk: -1, istih: -4, moral: 1 }, { sonra: 'ha_tekne3', gun: 1, duygu: 'uzgun' })] },
{ id: 'ha_tekne2b', kisi: 'h_salih', zincir: 1, konu: 'tekne', konuAd: 'Balıkçı tekneleri', duygu: 'yorgun', txt: 'Yasak dediniz, çıkmadık. Tezgâh boş, teknenin altı yosun bağladı. İki deli yine de açılmış, onları ben geri çevirdim. Daha ne kadar komutan? Ağ bile sormaya başladı.', sec: [
S('durust', 'Yanlış yaptım. Bu gece çıkın, telsizleri de alın.', 'Komutanın yanlış dediğini de duydum ya, balık çıkmasa da olur.', { halk: 3, istih: 3, destek: -3 }, { bayrak: 'tekne', duygu: 'mutlu' }),
S('sicak', 'Zararınızı karşılayayım, biraz daha dayanın.', 'Parayı dağıtırım. Ama oturarak kazanılan para adamın cebinde ağır durur.', { halk: 3, para: -2700 }),
S('sert', 'Yasak sürüyor. Sizi denizde arayacak botum yok.', 'Bunu baştan söyleseydiniz ya. İnsan sebebini bilince daha kolay oturuyor.', { halk: -2, destek: 2, istih: 1 })] },
{ id: 'ha_tekne3', kisi: 'h_salih', zincir: 1, konu: 'tekne', konuAd: 'Balıkçı tekneleri', duygu: 'mutlu', txt: 'Bulduk oğlanı! Motor yanmış, akü bitmiş, küreğe asılmış, Fener Sırtı’nın altına kadar gelmiş. Elleri su toplamış, keyfi yerinde. Şimdi bütün tekneler yeniden çıkmak istiyor.', sec: [
S('sicak', 'Çıksınlar. Her teknede iki telsiz, iki akü olacak.', 'İkişer akü. Miçoların hepsi kaptan olur bu gidişle.', { istih: 6, para: -1800 }, { bayrak: 'tekneNobet', duygu: 'gururlu' }),
S('sakin', 'Oğlan dinlensin. Madalyasını ben takarım.', 'Takın. Ama anası görmeden takın, kadın hâlâ elinde terlikle bekliyor.', { halk: 3, istih: -2 }, { bayrak: 'tekneMadalya' }),
S('durust', 'Bunu sen bilirsin kaptan. Ne dersin?', 'Ben denizde büyüdüm, iskelede beklerken yaşlandım. Çıksınlar. İlk gece önde ben giderim.', { halk: 2, istih: 3, gerilim: 2 }, { bayrak: 'tekneNobet' })] },
{ id: 'ha_kedi1', kisi: 'h_ece', yer: [SG, O, M], tek: 1, agir: 2, konu: 'kedi', konuAd: 'Kayıp kedi', duygu: 'endiseli', txt: 'Zeytin kayboldu. Kara kedi, bir kulağı beyaz. Siren çalınca yatağın altından fırladı, bir daha gelmedi. Sizin radarınız kedi de görüyor mu?', sec: [
S('sicak', 'Radar görmez ama askerler görür. Hepsine söylerim.', 'Kuyruğunun ucu da kıvrık. Onu da söyle, yoksa başka kedi getirirler.', { halk: 4, istih: -2 }, { sonra: 'cb_kedi2', gun: 1, duygu: 'mutlu' }),
S('sakin', 'Merak etme, kediler iyi saklanır.', 'Saklandığını biliyorum. Ben nereye saklandığını soruyorum.', { halk: -1, moral: 1 }, { sonra: 'ha_kedi2b', gun: 2, duygu: 'uzgun' }),
S('durust', 'Söz veremem Ece. Bu akşam kapıya biraz mama koyun.', 'Mama bitti. Peynir koyarım. Zeytin zaten peyniri daha çok sever.', { halk: 2, moral: -1 }, { sonra: 'ha_kedi2b', gun: 2 })] },
{ id: 'ha_kedi2b', kisi: 'h_ece', zincir: 1, konu: 'kedi', konuAd: 'Kayıp kedi', txt: 'Zeytin’i buldum. Üç gün okulun kömürlüğündeymiş. Tek başıma buldum. Sen aramadın. Onu söylemeye geldim.', sec: [
S('durust', 'Haklısın Ece. Yardım edebilirdim, etmedim.', 'Büyükler bunu hiç söylemez. Zeytin’e de söylerim, o seni affeder.', { halk: 3, destek: -1 }, { duygu: 'mutlu' }),
S('sicak', 'Senden iyi gözcü olur, bunu bir yere yazıyorum.', 'Olmazmış, sordum. On sekiz yaş lazımmış. Dokuz yılım var, bekleyin.', { halk: 1, moral: 2, destek: -1 }, { duygu: 'gururlu' })] },
{ id: 'ha_kedi3a', kisi: 'h_ece', zincir: 1, konu: 'kedi', konuAd: 'Zeytin döndü', duygu: 'mutlu', txt: 'Zeytin geldi! Şişmanlamış. Asker abiler ona konserve vermiş, şimdi bizim yemeği beğenmiyor. Bir de siren çalmadan kalkıyor. Biz de onunla iniyoruz, herkesten önce.', sec: [
S('sicak', 'Demek en iyi erken uyarı istasyonumuz sizin evde.', 'O zaman maaş bağla. Balık olarak.', { halk: 2, para: -100 }, { kart: 'erken', duygu: 'gururlu' }),
S('sakin', 'Sen yine de kediyi değil, sireni dinle.', 'İkisini de dinlerim. Hangisi önce çalarsa.', { halk: 3, moral: -1 })] },
{ id: 'ha_kedi3b', kisi: 'h_ece', zincir: 1, konu: 'kedi', konuAd: 'Zeytin asker oldu', duygu: 'mutlu', txt: 'Zeytin’i gördüm! Miğferin içinde uyuyordu. Boynuna ip bağlamışlar, üstünde Onbaşı Zeytin yazıyor. Savaş bitince geri gelecek, değil mi?', sec: [
S('sicak', 'Gelecek. Ona o güne kadar iyi bakacaklar, söz.', 'Sözünü yazıyorum. Tarih de attım.', { halk: 4, moral: -1 }, { bayrak: 'kediSoz', duygu: 'mutlu' }),
S('durust', 'Belki orayı da sevmiştir. Ona da sormak lazım.', 'Kediler cevap vermez ki. Ama kapıyı açık bırakırız, isterse gelir.', { moral: 4, halk: -1 })] }
);
OLAY.cephe.push(
{ id: 'cb_kedi2', kisi: 'cavus e 34', zincir: 1, konu: 'kedi', konuAd: 'Bataryadaki kedi', txt: 'Komutanım, jeneratörün altına bir kedi yerleşti. Kara, bir kulağı beyaz. Sirenden yarım dakika önce kalkıp sipere giriyor. İtiraf edeyim, ekip artık biraz da kediye bakıyor.', sec: [
S('durust', 'O kedinin sahibi var. Dokuz yaşında, kapıda bekliyor.', 'Anlaşıldı komutanım. Ben kendi elimle götürürüm. Ekip birkaç gün bana küser, olsun.', { halk: 4, moral: -3 }, { sonra: 'ha_kedi3a', gun: 1, bayrak: 'kediEv' }),
S('sicak', 'Kalsın. Ece gelip görsün, kapıda karşılayın.', 'Mevziye misafir ha? Çocuklar şimdiden yatak topluyor komutanım.', { moral: 6, istih: -4 }, { sonra: 'ha_kedi3b', gun: 1, bayrak: 'kediNobet', duygu: 'mutlu' }),
S('sert', 'Gözünüz ekranda olsun. Kedi bu akşam evine döner.', 'Emredersiniz. Nöbet çizelgesinden de adını siliyorum.', { istih: 3, moral: -4, halk: -1 }, { sonra: 'ha_kedi3a', gun: 1, bayrak: 'kediEv' })] }
);
OLAY.halk.push(
{ id: 'ha_okul1', kisi: 'h_kenan', yer: [O, M], tek: 1, agir: 3, konu: 'okul', konuAd: 'Okul açılsın mı', txt: 'Okulu bu hafta kapattık. Velilerin yarısı açın diyor, yarısı çocuğumu göndermem diyor. İki tarafı da dinledim, ikisi de haklı. Matematikte böyle bir şey olmaz komutanım.', sec: [
S('sakin', 'Dersleri sığınakta yapın, sıraları birlikte indirelim.', 'Tahta da inecek. Tahtasız ders sohbete döner.', { halk: 3, para: -1500, moral: -1 }, { bayrak: 'okulAlt', sonra: 'ha_okul2a', gun: 2, duygu: 'mutlu' }),
S('sicak', 'Açın okulu. Siren çalınca iki dakikada inersiniz.', 'İki dakika, on bir sınıf. Prova yaparız, kronometre bende.', { halk: 5, destek: -3 }, { bayrak: 'okulAcik', sonra: 'ha_okul2b', gun: 2 }),
S('sert', 'Kapalı kalsın. Ders sonra da yapılır.', 'Yapılır. Yalnız arkadaşını özlemenin telafi dersi yok, onu da yazın bir kenara.', { halk: -2, destek: 4 }, { duygu: 'uzgun' })] },
{ id: 'ha_okul2a', kisi: 'h_kenan', zincir: 1, konu: 'okul', konuAd: 'Sığınakta ders', txt: 'Sığınakta ders iyi gidiyor. Matematikte sarsıntı sayıyoruz, fizikte sesin kaç saniyede geldiğini. Müfredatta yok ama kimse esnemiyor. Tek derdimiz ışık, çocuklar satırı parmakla buluyor.', sec: [
S('sicak', 'Bu akşam lamba ve kablo gönderiyorum.', 'Teşekkür ederim. Kabloyu müdür odasından değil, benden sorun, orada kayboluyor.', { halk: 4, para: -1200 }, { sonra: 'ha_okul3', gun: 2 }),
S('sicak', 'Radarcı teğmen gelsin, lambasıyla bir ders anlatsın.', 'Gelsin. Yalnız uyarın, beşinci sınıflar çok zor soru soruyor.', { halk: 3, moral: 2, istih: -3 }, { sonra: 'ha_okul3', gun: 2, duygu: 'mutlu' }),
S('durust', 'Elektriği hastaneye ayırdık. Merdiven başına çıkın.', 'Hastane deyince itiraz edemem. Merdivende yazı eğri olur ama okunur.', { halk: -1, destek: 2, moral: 1 }, { sonra: 'ha_okul3', gun: 2 })] },
{ id: 'ha_okul2b', kisi: 'h_kenan', zincir: 1, konu: 'okul', konuAd: 'Derste siren', duygu: 'endiseli', txt: 'Dün derste siren çaldı. Bütün okul bir dakika elli iki saniyede indi. Sonra saydım, bir çocuk eksik. Tuvaletteymiş. Onu bulana kadar geçen süreyi ölçmedim. Ölçemedim.', sec: [
S('sakin', 'Her kata bir er vereyim, en son onlar insin.', 'Olur. Zili de onlar çalsın, bizim hademe yetişemiyor.', { halk: 3, moral: -3 }, { sonra: 'ha_okul3', gun: 2 }),
S('durust', 'İyi süre. Bir dahakine yoklamayı aşağıda alın.', 'Alacağım. İyi süre dediğiniz şeyi geceleri rüyamda görüyorum, o ayrı.', { halk: -1, moral: 2 }, { sonra: 'ha_okul3', gun: 2, duygu: 'yorgun' }),
S('sert', 'Dersleri aşağı taşıyın. Lambası benden.', 'Taşırız. Çocuklar buna üzülmeyecek, orada tahtaya kalkan görünmüyor.', { halk: 3, para: -1200 }, { bayrak: 'okulAlt', sonra: 'ha_okul3', gun: 2 })] },
{ id: 'ha_okul3', kisi: 'h_kenan', zincir: 1, konu: 'okul', konuAd: 'Karne günü', txt: 'Yarın karne veriyoruz. Çocuklar karneyi sizden almak istiyor. Notu kırık olanlar bilhassa ısrar etti. Siz verince evde kimse bir şey diyemezmiş.', sec: [
S('sicak', 'Gelirim. Bütün okul sıraya dizilsin.', 'Üç yüz yirmi çocuk. Eliniz karnenin yarısında uyuşur.', { halk: 5, moral: -1, istih: -2 }, { bayrak: 'karne', duygu: 'mutlu' }),
S('sakin', 'Gelemem ama her karneyi bu gece imzalarım.', 'Mürekkebi siz mi getirirsiniz, ben mi?', { halk: 2, moral: -1 }, { bayrak: 'karne' }),
S('durust', 'Kırık notu ben saklayamam. Onu sizden öğrensinler.', 'Umduğum cevap buydu. Sizden öğretmen olurmuş.', { halk: -1, destek: 3 }, { duygu: 'gururlu' })] },
{ id: 'ha_jen1', kisi: 'h_sibel', yer: [H], tek: 1, agir: 3, konu: 'jenerator', konuAd: 'Jeneratör', duygu: 'yorgun', txt: 'Jeneratör üç gündür öksürüyor, buraya yatırsam doktor bakardı. Dün ameliyatın ortasında on saniye karardık. On saniye söyleyince kısa. İçeride çok uzun.', sec: [
S('sicak', 'Radarın yedek jeneratörü bu akşam sizde.', 'Radar bozulursa ne olacak? Sormadım sayın. Kabloyu hazırlıyorum.', { halk: 4, istih: -4 }, { bayrak: 'jenerator', sonra: 'ha_jen2', gun: 2, duygu: 'mutlu' }),
S('sakin', 'Yenisini alın. Faturası karargâha gelsin.', 'Fişi de size kestiririm. Sonra koridorda kimse birbirine bakmaz.', { halk: 3, para: -3500 }, { bayrak: 'jenerator', sonra: 'ha_jen2', gun: 2 }),
S('durust', 'Elimde yedek yok. Yenisi yolda, üç güne burada.', 'Üç gün. Hastalara söylerim, o zamana kadar kimse fenalaşmasın.', { halk: -2, destek: 1 }, { duygu: 'kizgin' })] },
{ id: 'ha_jen2', kisi: 'h_sibel', zincir: 1, konu: 'jenerator', konuAd: 'Jeneratör', duygu: 'mutlu', txt: 'Gece bütün mahalle karardı, biz kararmadık. Bir de bebek doğdu, kız. Annesi bu jeneratörü kim gönderdi diye sordu. Komutan dedim. Komutan isim olmaz, dedi.', sec: [
S('sicak', 'Işık koysunlar adını. Jeneratörün hatırına.', 'Söylerim. Işık... Güzelmiş. Jeneratör koymalarından iyidir.', { halk: 4, destek: -1 }, { bayrak: 'bebekIsik', duygu: 'mutlu' }),
S('sakin', 'O geceyi siz atlattınız. Biz kablo gönderdik.', 'Kablo deyip geçmeyin. Ben o kabloya iki gecedir iyi geceler diyorum.', { moral: 3, halk: 1, destek: -1 }),
S('durust', 'Sevindim. Ama yarın sizden bir yedek kablo alacağım.', 'Alın. Karşılığında tatlı istiyorum. Şerbetli olsun, nöbet uzun.', { istih: 4, halk: -1, para: -200 })] },
{ id: 'ha_murat1', kisi: 'h_gulsum', yer: [M, SG], tek: 1, agir: 3, konu: 'murat', konuAd: 'Er annesi', duygu: 'endiseli', txt: 'Oğlum Murat sizin KORKUT’ta. Günlerdir sesini duymadım, telefon yasakmış. Yasağı anladım. Anlamadığım, gece saat üçte ben kiminle konuşacağım?', sec: [
S('sicak', 'Numarayı ver. Benim hattımdan arayalım, bir dakika.', 'Murat! Yemek yedin mi? ... Kapattı. Yemiş. Sağ olun, yemiş.', { halk: 4, moral: 1, istih: -4 }, { sonra: 'ha_murat3b', gun: 3, duygu: 'mutlu' }),
S('sakin', 'Mektup yaz, bu akşam ben elden veririm.', 'Kalemim hep çantamda. İki dakika bekleyin, kısa yazacağım. ... Biraz uzadı, kusura bakmayın.', { halk: 2, destek: -1 }, { bayrak: 'mektup', sonra: 'cb_murat2', gun: 1, duygu: 'mutlu' }),
S('durust', 'Yasak herkese aynı. Bizim evdekiler de bekliyor.', 'Sizinkiler de mi? O zaman onlara da selam söyleyin. Birbirimizi biz anlarız.', { halk: -1, istih: 2, destek: 1 }, { sonra: 'ha_murat3b', gun: 3 })] },
{ id: 'ha_murat3a', kisi: 'h_gulsum', zincir: 1, konu: 'murat', konuAd: 'Er annesi', duygu: 'mutlu', txt: 'Murat eve geldi. Çorbayı içti, oturduğu yerde uyudu. Sabah beşte kendi kalktı, botlarını elinde taşıdı, beni uyuyor sanıyor. Ben de bozmadım, uyuyor gibi yaptım.', sec: [
S('sicak', 'İyi bir asker yetiştirmişsin.', 'Ben çocuk yetiştirdim, askeri siz yaptınız. Ama sağ olun, söylemeniz güzel.', { halk: 3, destek: -1 }, { duygu: 'gururlu' }),
S('sakin', 'Bir dahaki sefere kapıya kadar geçir onu. Görsün.', 'Beni görürse gidemez diye korkuyorum. Yok, gider. Gider o.', { moral: 3, halk: 1, istih: -1 })] },
{ id: 'ha_murat3b', kisi: 'h_gulsum', zincir: 1, konu: 'murat', konuAd: 'Er annesi', txt: 'Murat’tan mektup geldi. Çorapları giymiş, yemek iyiymiş. En altta, kimseye söyleme anne, bazen korkuyorum yazmış. Size söylüyorum, çünkü siz kimse değilsiniz, komutansınız.', duygu: 'uzgun', sec: [
S('durust', 'Ben de korkuyorum. Korkan insan dikkatli olur.', 'Ona yazacağım. Kimden duyduğumu söylemem.', { halk: 4, destek: -2 }, { bayrak: 'muratMektup' }),
S('sicak', 'Birkaç gün geri görevine alayım, soluklansın.', 'Duyarsa bana küser. Küssün. Alın.', { halk: 3, moral: -3 }, { bayrak: 'muratMektup' }),
S('sakin', 'Yanında üç kişi var, üçünü de tanırım.', 'O üçünün de annesi var, değil mi? Adlarını verin, onlara da çorap örerim.', { moral: 3, halk: -1, istih: -1 }, { bayrak: 'corap' })] },
{ id: 'ha_fiyat1', kisi: 'anne k 39', yer: [M, P], tek: 1, agir: 2, konu: 'fiyat', konuAd: 'Pahalılık', duygu: 'kizgin', txt: 'Bakkal Ferit suyu iki katına çıkardı, mumu üç katına. Savaş var diyor. Savaş bize de var, ama bizim maaş aynı duruyor.', sec: [
S('sert', 'Eski fiyattan satmayan dükkânı kapatırım.', 'Oh be! Şunu gidip bir de onun yüzüne söyleyin.', { halk: 1, destek: -2 }, { sonra: 'ha_fiyat2a', gun: 1, bayrak: 'muhur', duygu: 'mutlu' }),
S('sakin', 'Önce Ferit’i bir dinleyeyim.', 'Dinleyin. Ama dikkat edin, çok güzel konuşur.', { halk: -1, destek: 2 }, { sonra: 'ha_fiyat2b', gun: 1 }),
S('sicak', 'Karargâhtan su dağıtalım, fiyat kendi iner.', 'Sıraya ben girerim, ama Ferit’in kapısının önünden geçerek girerim.', { halk: 4, para: -2000 }, { sonra: 'ha_fiyat2b', gun: 1 })] },
{ id: 'ha_fiyat2a', kisi: 'h_ferit', zincir: 1, konu: 'fiyat', konuAd: 'Bakkal Ferit', duygu: 'kizgin', txt: 'Dükkânımı mühürlediler. Peki. Şu faturaya bir bakın. Toptancı bana suyu iki katına verdi, ben üstüne çay parası koydum, mahallede adım hırsıza çıktı.', sec: [
S('durust', 'Mühür kalkıyor. Fatura doğruysa senden özür dilerim.', 'Özürle raf dolmaz ama... iyi geldi. Yarın bir de sokakta söyleyin, mahalle duysun.', { halk: 2, destek: -1 }, { sonra: 'ha_fiyat3', gun: 3 }),
S('sicak', 'Aradaki farkı ben öderim, sen eskiden sat.', 'Olur. Bir hafta. Bak yazıyorum, bir hafta. Herkesi böyle yazdım, kimse ödemedi.', { halk: 4, para: -2000 }, { sonra: 'ha_fiyat3', gun: 3 }),
S('sert', 'Su tamam. Mum üç katıydı, onun faturası nerede?', 'Mum... Mumun faturası biraz karışık komutanım.', { halk: -1, destek: 1 }, { sonra: 'ha_fiyat3', gun: 3, duygu: 'endiseli' })] },
{ id: 'ha_fiyat2b', kisi: 'h_ferit', zincir: 1, konu: 'fiyat', konuAd: 'Bakkal Ferit', txt: 'Beni size şikâyet etmişler. Etsinler. Suyun faturası burada, ben de iki katına alıyorum. Bu da veresiye defterim. Onu kimse anlatmıyor. İçindekilerin yarısı şikâyet edenler!', duygu: 'kizgin', sec: [
S('sakin', 'Toptancıyla ben konuşurum, sen de fiyatı indir.', 'Konuşun. Adam telefonu bana açmıyor, size mecburen açar.', { halk: 2, destek: -2 }, { sonra: 'ha_fiyat3', gun: 3 }),
S('sert', 'Mumu üç katına satmışsın. Defteri de getir, faturayı da.', 'Mum konusunu açmasak mı? Tamam, indiriyorum. Bakın, indirdim.', { halk: -1, istih: -1 }, { sonra: 'ha_fiyat3', gun: 3, duygu: 'endiseli' }),
S('sicak', 'Defter bende kalsın, borcu karargâh kapatsın.', 'Hepsini mi? Yarısını kapatın. Öbür yarısını kendileri ödesin, gururları da kurtulur.', { halk: 5, para: -3500 }, { sonra: 'ha_fiyat3', gun: 3, duygu: 'mutlu' })] },
{ id: 'ha_fiyat3', kisi: 'h_ferit', zincir: 1, konu: 'fiyat', konuAd: 'Veresiye defteri', txt: 'Defteri sobaya attım. Dün sığınağa geç indim, yer yoktu. Hepsi bana borçlu, hepsi de kalkıp yer gösterdi. İnsan orada alacaklı gibi oturamıyor komutanım.', sec: [
S('sicak', 'Güzel iş yapmışsın. Herkes duysun bunu.', 'Duymasın! Yarın kapıda yüz kişi olur. Neyse... Birkaç kişi duyabilir.', { halk: 4, destek: -1 }, { bayrak: 'defter', duygu: 'gururlu' }),
S('sakin', 'Mum borçları da o defterde miydi?', 'Siz de hiçbir şeyi unutmuyorsunuz. Oradaydı, o da yandı. İyi yandı üstelik.', { halk: 2, destek: 1, moral: -1 }, { bayrak: 'defter', duygu: 'mutlu' })] },
{ id: 'ha_bag1', kisi: 'h_yakup', yer: [M, P], tek: 1, agir: 2, konu: 'bag', konuAd: 'Zeytinlik', txt: 'Bataryanız benim zeytinliğin ortasında duruyor. Dursun, lafım yok. Yalnız sizin kamyon her dönüşte bir ağacı götürüyor. En genci babamdan yaşlı o ağaçların.', sec: [
S('sicak', 'Kamyonlar bundan sonra yoldan dolaşacak.', 'Şoförler yol uzun derse, zeytinin büyümesini anlatın onlara.', { halk: 3, moral: -2 }, { sonra: 'ha_bag2', gun: 3 }),
S('sakin', 'Kırılan her ağacın parasını ödeyeceğim.', 'Dedemin diktiğine ben fiyat mı biçeyim? Siz yazın. Ben bakmadan alırım.', { halk: 1, para: -2000 }, { sonra: 'ha_bag2', gun: 3, duygu: 'uzgun' }),
S('durust', 'Batarya oradan oynarsa Çamlıbel açıkta kalır.', 'Kalmasın. Ağaç yeniden dikilir, Çamlıbel dikilmez. Ama ağacı da unutmayın.', { halk: -1, moral: 2 }, { sonra: 'ha_bag2', gun: 3 })] },
{ id: 'ha_bag2', kisi: 'h_yakup', zincir: 1, konu: 'bag', konuAd: 'Fidan zamanı', txt: 'Kırılan ağaçların yerine on iki fidan aldım, dikecek adam yok. Gençler sizde, bizim bel tutmuyor. Bir de ağaçların arasına kablo döşemişsiniz, bizim hanım basmayayım diye keklik gibi sekiyor.', sec: [
S('sicak', 'Nöbetten çıkan ekip yarın kürekle gelir.', 'Derin kazmasınlar. Siper değil bu, zeytin.', { halk: 3, moral: 2, istih: -3 }, { bayrak: 'zeytin', duygu: 'mutlu' }),
S('sakin', 'Şehirden gönüllü çağıralım, yolunu ben öderim.', 'Şehirli küreği ters tutar ama öğretiriz. Ayran da veririz, bir daha gelirler.', { halk: 2, para: -1200 }, { bayrak: 'zeytin' }),
S('durust', 'Nöbeti bölemem. Kabloları bu akşam kaldırtırım.', 'O da bir şeydir. Çukuru ben kazarım, yavaş yavaş. Zeytin zaten acele etmez.', { halk: -1, moral: 2 })] },
{ id: 'ha_isik1', kisi: 'h_duru', yer: [M, SG], tek: 1, agir: 2, konu: 'isik', konuAd: 'Gönüllüler', txt: 'On altı kişiyiz, siren çalınca yaşlıları aşağı indiriyoruz. Dün polis bizi de zorla indirdi. Haklıydı. Ama Müzeyyen Teyze üçüncü katta kaldı, bütün gece onu düşündüm.', sec: [
S('sicak', 'Size yelek, kask ve izin kâğıdı veriyorum.', 'Ciddi misiniz? Kask bana büyük gelir ama olsun, altına bere takarım!', { halk: 4, para: -1200, destek: -1 }, { bayrak: 'isik', sonra: 'ha_isik2', gun: 2, duygu: 'mutlu' }),
S('sakin', 'Listeyi verin, siren çalmadan yarım saat önce ararım.', 'Yani bize gizli bilgi mi? Kimseye söylemem. Anneme bile. Anneme belki.', { halk: 3, istih: -3 }, { bayrak: 'isik', sonra: 'ha_isik2', gun: 2, duygu: 'gururlu' }),
S('sert', 'Siren çaldıysa sokakta kimse kalmaz. Siz de.', 'Peki Müzeyyen Teyze? O zaman onu gündüzden taşırız biz de.', { halk: -2, destek: 3 }, { duygu: 'uzgun' })] },
{ id: 'ha_isik2', kisi: 'h_duru', zincir: 1, konu: 'isik', konuAd: 'Gönüllüler', duygu: 'yorgun', txt: 'Koluma bakmayın, merdivenden yuvarlandım. Kahramanlık yok, terlik var. Ama annem duydu, artık bırakmıyor. Ekip de ben olmayınca kimin hangi sokağa gideceğini karıştırıyor.', sec: [
S('sicak', 'Annenle ben konuşurum.', 'Gerçekten mi? Bakın baştan söyleyeyim, bu cephelerin en zoru.', { halk: 3, istih: -1 }, { bayrak: 'duruAnne', duygu: 'mutlu' }),
S('sakin', 'Kolun geçene kadar telefonun başına otur, sen yönet.', 'Yani karargâh gibi mi? Çay da söyler miyim? Tamam, oldu bu iş.', { halk: 1, moral: 1, para: -500 }, { bayrak: 'duruMerkez' }),
S('durust', 'Annen haklı. İyileşmeden seni görmek istemiyorum.', 'Off. Aynı cümleyi kurdunuz, kelimesi kelimesine.', { halk: -1, destek: 3 }, { duygu: 'uzgun' })] },
{ id: 'ha_tren1', kisi: 'h_orhan', yer: [SG], tek: 1, agir: 3, konu: 'tren', konuAd: 'Kör perondaki vagon', txt: 'Bu hatta otuz dört yıl makinistlik yaptım. Kör peronda duran vagon benim eski vagonum. Kaloriferi çalışır, kimse bilmez. Bana iki elektrikçi verin, çocuklar orada sıcak yatsın.', sec: [
S('sicak', 'İki elektrikçi akşam sekizde yanında olur.', 'Sekiz mi, sekizi beş geçe mi? Bizim meslekte fark eder.', { halk: 4, moral: -2 }, { bayrak: 'vagon', sonra: 'ha_tren2', gun: 2, duygu: 'mutlu' }),
S('sakin', 'Yeni kablo da vereyim, eskiyle uğraşma.', 'Bunu diyen ilk idareci sizsiniz. Emekli olmasam size çalışırdım.', { halk: 3, para: -1500 }, { bayrak: 'vagon', sonra: 'ha_tren2', gun: 2, duygu: 'gururlu' }),
S('sert', 'Eski vagonda çocuk yatırmam. Yangın çıkar.', 'Eski olan benim, vagon değil. Peki. Talimat talimattır.', { halk: -2, destek: 3 }, { duygu: 'uzgun' })] },
{ id: 'ha_tren2', kisi: 'h_orhan', zincir: 1, konu: 'tren', konuAd: 'Kör perondaki vagon', txt: 'Vagonda on sekiz çocuk uyuyor. Her durak için bir masal anlatıyorum, dün Harmanlı’ya kadar geldik. Yalnız biri her gece aynı şeyi soruyor, bu tren ne zaman kalkacak diye.', sec: [
S('sicak', 'Savaş bitince ilk seferi sen yaparsın. Ben de binerim.', 'Bilet kestiririm size. Komutan da olsa biletsiz almam.', { halk: 4, destek: -1 }, { bayrak: 'ilkSefer', duygu: 'mutlu' }),
S('durust', 'De ki, makinist de bilmiyor ama tren sağlam.', 'Bunu severler. Çocuk yalanı istasyondan tanır.', { halk: 3, moral: -1 }),
S('sakin', 'Zaten yolda, sabaha az kaldı de.', 'Dedim. Kaç durak kaldı, dedi. Tarifesiz konuşmaya gelmiyor bunlar.', { halk: 2, moral: 1, destek: -1 })] },
{ id: 'ha_melek1', kisi: 'h_melek', yer: [M, P], tek: 1, kos: D => !D.bayrak.foto, agir: 2, konu: 'melek', konuAd: 'Kırk sekiz basamak', txt: 'Ben o sığınağa inmem evladım. Seksen iki yaşındayım, merdiven kırk sekiz basamak. İnerken yorulurum, çıkarken rezil olurum. Evimde oturur, radyomu dinlerim.', sec: [
S('sicak', 'İki asker sizi koltuğunuzla birlikte indirsin.', 'Koltukla mı? Yeşil olanla ama. Karşı apartman da görsün.', { halk: 4, moral: -2 }, { sonra: 'ha_melek2', gun: 2, duygu: 'mutlu' }),
S('sert', 'İneceksiniz. Bu bir rica değil.', 'Kocam da böyle konuşurdu. Elli yıl dinlemedim, şimdi mi başlayacağım? ... Bir kere inerim.', { halk: -1, destek: 2 }, { sonra: 'ha_melek2', gun: 2, duygu: 'kizgin' }),
S('durust', 'Peki. O zaman camdan uzakta, merdiven altında oturun.', 'Orada kiler var. Reçeller de yanımda olur. Aferin sana evladım.', { halk: 2, destek: -2 }, { sonra: 'ha_melek2', gun: 2 })] },
{ id: 'ha_melek2', kisi: 'h_melek', zincir: 1, konu: 'melek', konuAd: 'Bir atkı', duygu: 'mutlu', txt: 'Siren çalarken elim boş durmuyor, atkı ördüm. İlki senin. Rengini beğenmediysen kabahat bende değil, yün bu kadardı. Boynun üşür senin, açık geziyorsun.', sec: [
S('sicak', 'Takıyorum. Bugün toplantıda da çıkarmam.', 'Çıkarma ki ötekiler de istesin. Yünü onlar getirir artık.', { halk: 3, destek: -1 }, { bayrak: 'atki', duygu: 'gururlu' }),
S('sakin', 'Bunu mevzideki bir ere versem? Orası daha soğuk.', 'Ver. Adını da sor, ikincisini boyuna göre öreyim. Seninki sıraya girdi.', { moral: 4, halk: -1, istih: -1 }, { bayrak: 'atki' })] },
{ id: 'ha_pilot1', kisi: 'h_sibel', yer: [H], tek: 1, agir: 5, kos: ve(w, D => !D.bayrak.pilot_esir, T('hava', 'arh', 'karma', 'doygun')), konu: 'pilot', konuAd: 'Üçüncü kattaki pilot', txt: 'Dün düşen uçağın pilotu üçüncü katta. Kolu kırık, yaşı yirmi altı. Koridorda bir amca, buna niye ilaç veriyorsunuz diye bağırdı. Cevap vermedim, serumu taktım. Doğru mu yaptım?', sec: [
S('durust', 'Doğru yaptınız. Yaralının tarafı olmaz.', 'Ben de öyle bildim. Yine de birinden duymak istedim.', { halk: -2, gerilim: -4, moral: 1 }, { bayrak: 'pilot', sonra: 'ha_pilot2', gun: 2 }),
S('sakin', 'Doğru. Kapısına asker koyuyorum, amcayla da konuşurum.', 'Amcanın oğlu cephede. Yüksek sesle konuşuyor çünkü korkuyor. Yavaş konuşun.', { halk: 1, moral: -3 }, { bayrak: 'pilot', sonra: 'ha_pilot2', gun: 2 }),
S('sert', 'Tedavisi sürsün. Ama önce bizimkiler soru soracak.', 'Önce kemik kaynayacak. Sorularınızı sıraya koyun, numara alın.', { istih: 5, gerilim: 3, halk: -1 }, { bayrak: 'pilotSorgu', sonra: 'ha_pilot2', gun: 2, duygu: 'kizgin' })] },
{ id: 'ha_pilot2', kisi: 'h_sibel', zincir: 1, konu: 'pilot', konuAd: 'Üçüncü kattaki pilot', txt: 'Bizim pilot annesine bir satır yazmak istiyor. Yaşıyorum, kolum kırık, yemek fena değil. Hepsi bu. Karşıya mektup gider mi diye sordu. Ben de bilmiyorum dedim, size geldim.', sec: [
S('sicak', 'Mektubu verin. Bu gece karşı tarafa ulaşır.', 'Zarfa ben koyacağım. Yemek fena değil kısmını duysa aşçı ağlar.', { gerilim: -7, destek: -4, halk: 1 }, { bayrak: 'pilotMektup', sonra: 'tb_pilot3', gun: 2, duygu: 'mutlu' }),
S('sakin', 'Gitsin. Ama önce başkent görsün.', 'Başkent görene kadar kemik kaynar. Peki, bekleriz.', { gerilim: -3, destek: 2, halk: -1 }, { bayrak: 'pilotMektup', sonra: 'tb_pilot3', gun: 3 }),
S('sert', 'Mektup yok. Annesi bekler, bizimkiler de bekliyor.', 'Söylerim. Nasıl söyleyeceğimi de yolda bulurum.', { halk: -1, gerilim: 3, moral: 1 }, { duygu: 'uzgun' })] }
);
OLAY.cephe.push(
{ id: 'cb_murat2', kisi: 'h_murat', zincir: 1, konu: 'murat', konuAd: 'Dört sayfa mektup', txt: 'Annemin mektubu geldi komutanım, dört sayfa. Üçü yün çorap üzerine. Son satırda, acele etme, işini bitir de gel yazmış. Ekip sesli okuttu, sonra herkes oturup kendi evine yazdı.', sec: [
S('sicak', 'Bu gece yedek nişancı var. Eve git, sabah dön.', 'Gidersem topa Selim geçer, Selim solak... Emredersiniz komutanım. Altıda buradayım.', { moral: 5, destek: -2 }, { sonra: 'ha_murat3a', gun: 1, duygu: 'mutlu' }),
S('sakin', 'Bütün mektupları topla, arabam bu akşam dağıtsın.', 'Kırk iki mektup var komutanım. Birinin adresi yok, yalnız “evdeki hanıma” yazıyor. Aşçınınki.', { moral: 4, halk: 1, istih: -3 }, { sonra: 'ha_murat3b', gun: 2, bayrak: 'mektupArabasi', duygu: 'mutlu' }),
S('durust', 'Annen haklı. İşimiz bitsin, hep birlikte gideriz.', 'Haklıdır komutanım. Haksız çıktığını daha görmedik evde.', { moral: -1, istih: 2, destek: 1 }, { sonra: 'ha_murat3b', gun: 2 })] }
);
OLAY.telefon.push(
{ id: 'tb_pilot3', kisi: 'g_ines', zincir: 1, konu: 'pilot', konuAd: 'Karşıdan bir cevap', txt: 'Komutan, pilotun annesi mektubu almış. Karşı tarafın radyosu iki satırını okudu, yemek kısmı dâhil. Şimdi orada da bizden bir balıkçıyı eve bırakmayı konuşuyorlar. Bunu yazarsam iş bozulur mu?', sec: [
S('durust', 'Yazmayın. Adam evine varsın, sonra yazın.', 'Peki. Mesleğimde en zor iş bu, bildiğini bekletmek. Ama beklerim.', { gerilim: -5, destek: -2 }, { kart: 'ateskes' }),
S('sicak', 'Yazın. İki tarafın anneleri de okusun.', 'Bu gece geçiyorum. İki dilde de kısa bir yazı olacak.', { halk: 4, gerilim: -3, destek: -3 }, { duygu: 'mutlu' }),
S('sert', 'Yazın, ama pilot takası demeyin. Bu bir pazarlık değil.', 'Pazarlık yazmam. Olanı yazarım, adını okur koyar.', { destek: 3, gerilim: -2, halk: -1 })] }
);
OLAY.halk.push(
{ id: 'ha_sessiz', kisi: 'sofor e 55', yer: [M, SG], kos: temiz, agir: 2, konu: 'gece', txt: '{Dun} bir tanesi bile düşmedi. İnsan sessizliğe de alışamıyormuş, sabaha kadar tavana baktım. Bu gece uyuyabilir miyim, onu soracaktım.', sec: [
S('sicak', 'Uyu. Bizim yerimize de uyu.', 'Tamam. Taksiyi de kapının önüne çektim, lazım olursa anahtar üstünde.', { halk: 4, moral: -1 }, { duygu: 'mutlu' }),
S('durust', 'Uyu ama ayakkabın yatağın yanında dursun.', 'Günlerdir ayakkabıyla yatıyorum zaten. Bu gece çıkarıp yanına koyarım, o da bir ilerleme.', { halk: -1, istih: 2, moral: 1 })] },
{ id: 'ha_tesekkur', kisi: 'ogretmen k 61', yer: [M, O], kos: D => temiz(D) && D.halk > 50, agir: 2, konu: 'gece', duygu: 'mutlu', txt: 'Ben bir şey istemeye gelmedim. {Dun} balkondan saydık, {vur} ışık yandı söndü. Torunum her birine el salladı. Bunu size söylemek istedim, o kadar.', sec: [
S('sicak', 'Torununa söyle, biz de ona el salladık.', 'Ah, bunu duyunca bu gece hiç uyumaz artık.', { halk: 3, moral: 2, istih: -1 }, { duygu: 'mutlu' }),
S('sert', 'Sağ olun. Ama siren çalarken balkonda olunmaz.', 'Biliyorum. Emekli öğretmenim, suçumu da bilirim. Bir daha pencereden bile bakmayız.', { halk: -1, destek: 2 })] },
{ id: 'ha_camci', kisi: 'esnaf e 48', yer: [M, P], kos: cok, agir: 3, konu: 'hasar', txt: 'Camcıyım. İşler açıldı, utanıyorum söylemeye. {Dun} yine bir sürü pencere indi. Cam başına para almak istemiyorum ama macun da bedava değil.', sec: [
S('sicak', 'Camı karargâh alsın, işçiliği sen ver.', 'Anlaştık. İki çırağım var, birinin eli kesik ama öteki iyidir.', { halk: 5, para: -2500 }, { duygu: 'mutlu' }),
S('sakin', 'Şimdilik naylon gerin, camı yaza bırakalım.', 'Naylon rüzgârda konuşur, uyutmaz insanı. Ama peki, olur.', { halk: -1, destek: 3 }),
S('durust', 'Paranı al. Utanılacak iş değil, iş.', 'Gelin bir de bizim hanıma söyleyin. Bana vurguncu diyor.', { halk: 2, moral: -1 })] },
{ id: 'ha_pabuc', kisi: 'anne k 33', yer: [M, SG], konu: 'cocuk', duygu: 'yorgun', txt: 'Kızım dört yaşında, ayakkabısını çıkarmadan yatıyor. Siren çalınca geç kalmayalım diyormuş. Ona ne diyeceğimi bilemedim.', sec: [
S('durust', '“Ayakkabıları ben beklerim, sen uyu” de ona.', 'Ben beklerim, evet. Bunu diyebilirim ona.', { halk: 3, destek: -1 }),
S('sicak', 'Bizim nöbetçiler de botla yatıyor, yalnız değil.', 'Asker abiler de öyle yapıyor derim. Çok hoşuna gider, botu sorar yalnız.', { halk: 2, moral: 2, istih: -1 }, { duygu: 'mutlu' }),
S('sakin', 'Mahallenize bir siren daha koyayım, vaktiniz artsın.', 'Bir siren daha... Sesi az olanından var mı?', { halk: 1, para: -900 })] },
{ id: 'ha_ihlamur', kisi: 'yasli e 74', yer: [M], tek: 1, konu: 'agac', txt: 'Parktaki ıhlamuru kesip siper yapacaklarmış. O ağacın altında evlenme teklif ettim ben. Kabul edilmedi ama gölgesi güzeldi.', sec: [
S('sicak', 'Ağaç kalsın. Siperi yanına kazsınlar.', 'Kazsınlar, ben başlarında dururum. Kökünü bilirim.', { halk: 4, moral: -2 }, { bayrak: 'ihlamur', duygu: 'mutlu' }),
S('durust', 'Keresteye ihtiyacımız var. Yerine iki tane dikeriz.', 'İki tane... Gölgesine oturmaya benim ömrüm yetmez. Siz oturursunuz.', { halk: -3 }, { kart: 'kum', bayrak: 'ihlamurKesik', duygu: 'uzgun' }),
S('sakin', 'Karşıdaki boş arsadan kereste bulalım, biraz pahalı olur.', 'Farkını ben de veririm. Düğün param duruyor, hiç lazım olmadı.', { halk: 2, para: -1500 })] },
{ id: 'ha_genc', kisi: 'ogrenci e 19', yer: [M, SG], konu: 'gonullu', duygu: 'kizgin', txt: 'Askerlik şubesi beni geri çevirdi. Gözüm dört numara diye. Gözlüğüm var ama! Böyle oturup beklemekten utanıyorum.', sec: [
S('sicak', 'Kulağın iyiyse santrale gel. Telefon numara sormaz.', 'Kulağım çok iyi. Yan odadaki annemi duyuyorum, o da beni. Hemen geliyorum!', { moral: 3, halk: 2, para: -400 }, { duygu: 'mutlu' }),
S('sakin', 'Hastanede sedye taşıyacak adam arıyorlar.', 'Sedye olur. Yalnız birine üniforma giyeceğim demiştim, ona da siz söyler misiniz?', { halk: 2, moral: -1 }),
S('durust', 'Utanacak bir şey yok. Bu iş herkesi cepheye almaz.', 'Babam da böyle dedi. Onun numarası beş.', { halk: -1, destek: 2 })] },
{ id: 'ha_copcu', kisi: 'isci e 44', yer: [M], konu: 'belediye', txt: 'Çöp kamyonu şoförüyüm. Siren çalınca herkes kaçıyor, ben kamyonu yolun ortasında bırakamıyorum. {Dun} köşede tek başıma kaldım, radyoyu açtım. Bana da bir yer gösterin.', sec: [
S('sicak', 'Yolunun üstündeki garajları açtırıyorum, gir oraya.', 'Garaj ha? İçeriye koku siner ama can tatlı.', { halk: 3, destek: -2 }, { duygu: 'mutlu' }),
S('sert', 'Kamyonu bırak, sen in. Yolu biz açarız.', 'Anahtarı üstünde bırakırım o zaman. Çalan olursa kokusunu da o çeksin.', { halk: -1, moral: -1 }),
S('sakin', 'Turu gündüze alalım. Geceleri sokağa çıkma.', 'Gündüz trafikte iki saat uzar. Olsun, güneş görürüm biraz.', { halk: 1, para: -700 })] },
{ id: 'ha_dedikodu', kisi: 'esnaf k 41', yer: [M, P], kos: D => D.destek < 38, konu: 'baskent', txt: 'Kuaförüm, bana her şey anlatılır. Başkent bizi gözden çıkarmış diyorlar. Kaç kişi söyledi, sayamadım. Ben inanmadım ama saçlarını boyarken itiraz da edemedim.', sec: [
S('durust', 'Aramız iyi değil, doğru. Ama kimse bizi bırakmadı.', 'Aramız iyi değil kısmını anlatmayayım mı? ... Anlatırım. Daha inandırıcı oluyor.', { halk: 3, destek: -3 }),
S('sakin', 'Yarın gelen malzemeyi meydandan geçireyim, görsünler.', 'Geçirin. Ben de camı silerim, içeriden de görünsün.', { halk: 2, istih: -3 }, { duygu: 'mutlu' }),
S('sert', 'Bunu kim yayıyor, onu bul bana.', 'Müşterimin adını vermem. Boyasının numarasını bile vermem.', { istih: 2, halk: -3 }, { duygu: 'kizgin' })] },
{ id: 'ha_nedenvurmuyoruz', kisi: 'isci e 51', yer: [M, P], kos: D => cok(D) && D.karsilik === 0, agir: 3, konu: 'karsilik', duygu: 'kizgin', txt: '{Dun} {gecen} tanesi düştü. Onlar atıyor, biz tutuyoruz. Hep biz tutuyoruz. Bir kere de biz atsak ne olur komutan?', sec: [
S('sert', 'Olacak. Yerini biliyoruz, zamanını ben seçeceğim.', 'Tamam. Ben beklerim. Ama bunu duymak iyi geldi, yalan yok.', { halk: 1, gerilim: 4, moral: 1 }),
S('durust', 'Attıkça daha çoğu geliyor. Önce şehri tutmak istiyorum.', 'Yani bekleyeceğiz. Benim kapı yok artık, içeriden de beklenmiyor.', { halk: -2, gerilim: -4 }, { duygu: 'yorgun' }),
S('sakin', 'Öfken bende de var. Onu ateşin yerine koymam.', 'Güzel konuştun. Yine de elim yumruk, görüyorsun.', { halk: -1, moral: 1, destek: -1 })] },
{ id: 'ha_sizvurdukca', kisi: 'ogretmen k 38', yer: [M, O, SG], kos: D => D.karsilik > 0, agir: 2, konu: 'karsilik', txt: 'Karşı tarafı da vurmuşuz. Televizyon alkışladı. Ben alkışlayamadım komutanım. Siz vurdukça onlar daha çok atmıyor mu? Bunu soran bir tek ben miyim?', sec: [
S('durust', 'Tek değilsin. Aynı soruyu ben de her akşam soruyorum.', 'Cevabı bulunca bana da söyleyin. Sınıfta da soruyorlar.', { halk: 2, gerilim: -3, destek: -3 }),
S('sakin', 'Vurduğumuz füze alanıydı. Oradan bir daha atamayacaklar.', 'Yalnız orası mıydı? Size inanmak istiyorum, inanıyorum da.', { halk: 1, destek: 1, gerilim: 1 }),
S('sert', 'Vurmasak bugün burada konuşamazdık.', 'Belki de. Ama insan her doğruyu alkışlamıyor.', { halk: -2, moral: 3, gerilim: 2 }, { duygu: 'uzgun' })] },
{ id: 'ha_sivil', kisi: 'yasli k 67', yer: [M, H, SG], kos: D => D.sivil > 0, agir: 6, konu: 'sivil', duygu: 'uzgun', txt: 'Radyo söyledi. Bizim attığımız bir füze evlerin arasına düşmüş. Karşı tarafta oturan bir kız kardeşim var benim. Otuz yıldır mektuplaşıyoruz. Bir şey soramadım kimseye.', sec: [
S('durust', 'Hata bizimdi. Sorumlusu benim, bunu herkese söyleyeceğim.', 'Bunu söyleyen çıkmıyor pek. Kardeşimin sokağının adını yazayım size, olur mu?', { halk: 2, gerilim: -6, destek: -4, moral: -2 }),
S('sicak', 'Sokağını yazın. İyi olup olmadığını öğreneceğim.', 'Mavi kapılı bir ev. Bir şey diyemem, sadece mavi kapılı.', { halk: 3, istih: -3, gerilim: -1 }),
S('sakin', 'Araştırıyoruz. Bitmeden bir şey söylemem doğru olmaz.', 'Araştırın. Ben de mektubun gelmesini beklerim.', { halk: -2, destek: 2 })] },
{ id: 'ha_yikik', kisi: 'esnaf e 60', yer: [M, SG], kos: kayb, agir: 4, konu: 'gece', duygu: 'uzgun', txt: '{Yer} gitti dediler. Dükkânı açtım yine de. Ne satacağımı bilmiyorum, ama kepengi indirirsem bir daha kaldıramam diye korktum.', sec: [
S('durust', 'Gitmedi. Kötü yaralandı. {Bugece} yeniden deneyeceğiz.', 'Yeniden. Tamam. Ben de tezgâhı silerim o zaman.', { halk: 3, moral: 1, destek: -2 }),
S('sicak', 'Bana bir kilo ne varsa ver. İlk müşterin ben olayım.', 'Yalnız kuru fasulye var. Siftah sizden, bereketi hepimize.', { halk: 4, para: -200, istih: -1 }, { duygu: 'mutlu' }),
S('sert', 'Kepenk inmeyecek. Şehir ayakta duruyorsa siz açık diye.', 'Öyle deyince ağır oldu omzum. Ama doğru, açık duracak.', { halk: -1, moral: 2 }, { duygu: 'gururlu' })] },
{ id: 'ha_ofke', kisi: 'sofor e 43', yer: [M, SG, P], kos: D => D.halk < 40, agir: 3, konu: 'ofke', duygu: 'kizgin', txt: 'Her sabah biriniz gelip güzel güzel konuşuyor. Biz de dinliyoruz. Sonra akşam oluyor, yine aynısı. Bıktık komutan. Alkışlayan yok, farkındasın değil mi?', sec: [
S('durust', 'Farkındayım. Alkış için gelmedim, dinlemeye geldim.', 'O zaman dinle. Üçüncü sokakta su yok. Dört gündür. Buradan başla.', { halk: 5, destek: -2 }),
S('sicak', 'Üçüncü sokağa bu akşam tanker gelsin, başka ne lazım?', 'Tankerle başla. Gelirse konuşuruz, gelmezse beni de görmezsin.', { halk: 5, para: -2000 }),
S('sert', 'Bağırmak kolay. Bu akşam gel, yanımda otur.', 'Gelirim. Gelirim tabii. Çayın şekersiz olsun.', { halk: -1, moral: 1, istih: -1 })] },
{ id: 'ha_dugun', kisi: 'ogrenci k 24', yer: [M, SG], tek: 1, konu: 'dugun', duygu: 'endiseli', txt: 'Cumartesi düğünümüz var, üç kere erteledik. Pasta söylendi, pasta da üç kere ertelendi. Büyükler bekleyin diyor. Siz ne dersiniz, bekleyelim mi?', sec: [
S('sicak', 'Beklemeyin. Öğlen yapın, kısa tutun. Pasta bozulmasın.', 'Öğlen düğün mü olur? Olur ya, neden olmasın! Davetlisiniz, dilim ayırırım.', { halk: 5, istih: -2, destek: -1 }, { bayrak: 'dugun', duygu: 'mutlu' }),
S('sakin', 'Sığınakta yapın. Hem kalabalık hazır.', 'Metroda düğün! Babam kesin peron ikiyi ister, orası daha geniş.', { halk: 3, para: -600 }, { bayrak: 'dugun', duygu: 'mutlu' }),
S('durust', 'O gün için söz veremem. Kararı siz verin.', 'Zaten kimse veremiyor. Belki de bu yüzden beklemeyeceğiz.', { halk: -1, istih: 2, moral: 1 })] },
{ id: 'ha_heykel', kisi: 'gonullu e 29', yer: [M], tek: 1, konu: 'heykel', txt: 'Meydandaki heykele kum torbası yığıyoruz, omzuna kadar geldik. Halk burnu açık kalsın istiyor, uğurluymuş. Torba da bitti. Ne yapalım, burnu mu kapatalım, süvariyi mi?', sec: [
S('sicak', 'Burnu açık kalsın. Size bir kamyon torba yollarım.', 'Süvari kurtuldu! Burun da öyle. Akşama gelin, elinizi sürün, uğur tutar belki.', { halk: 4, para: -900 }, { bayrak: 'heykel', duygu: 'mutlu' }),
S('sakin', 'Heykeli bırakın, torbaları okulun camına taşıyın.', 'Haklısınız. Heykel nasılsa eski savaştan kalma, alışıktır.', { halk: 1, destek: 1, moral: -1 }),
S('sert', 'Torba mevziye lazım. Heykel dayanır.', 'O dayanır da mahalle dayanmaz. Kime anlatacağım şimdi ben bunu.', { halk: -4 }, { kart: 'siper' })] },
{ id: 'ha_postaci', kisi: 'isci e 46', yer: [M, SG], konu: 'posta', txt: 'Postacıyım. Cepheden gelen mektup çoğaldı, bisikletle yetişemiyorum. En kötüsü kapıyı çalınca açan kadının yüzü. Daha zarfı görmeden soruyorlar.', sec: [
S('sicak', 'Sana bir araç veririm. Kapıyı da iki kere çal, bilsinler.', 'İki kere çalarsam iyi haber. Güzel. Yarın bütün mahalle öğrenir bunu.', { halk: 4, para: -1000 }, { duygu: 'mutlu' }),
S('sakin', 'Birliklere söylerim, mektuplar iki günde bir gelsin.', 'Sırtım rahatlar. Ama bekleyenin sırtı ağırlaşır, bilin bunu.', { halk: -1, moral: -1, istih: 3 }),
S('durust', 'O yüzü değiştiremem. Ama iyi haberi önce sen götür.', 'Öyle yapıyorum zaten. En üste iyileri koyuyorum, ağırından belli olur.', { halk: -1, moral: 3 })] },
{ id: 'ha_karanlik', kisi: 'esnaf k 52', yer: [M, SG], kos: Y('Ilıca Santrali'), agir: 5, konu: 'elektrik', txt: 'Santrali dövmüşler, bizim sokakta ışık göz kırpıyor. Dondurma satarım ben. Bütün dolabı mahalleye dağıttım, çocuklar bayram etti. Peki yarın ne satacağım?', sec: [
S('sicak', 'Elindeki sütü hastaneye ver, parasını ben öderim.', 'Verdim gitti. Ama kaşığı bol koyun, hemşireler gizli gizli yiyor.', { halk: 4, para: -1100 }, { duygu: 'mutlu' }),
S('durust', 'Elektrik önce hastaneye ve radara gidecek.', 'Dondurmayla radar yan yana gelince bana laf düşmez.', { halk: 1, istih: 2, destek: -1 }),
S('sakin', 'Akşamları üç saat elektrik veririz, ona göre çalış.', 'Üç saatte çilekli olur, vanilyalı olmaz. İdare ederiz.', { halk: 1, istih: -2 })] },
{ id: 'ha_benzin', kisi: 'sofor e 49', yer: [M, P, H], kos: Y('Körfez Rafinerisi'), agir: 5, konu: 'yakit', duygu: 'endiseli', txt: 'Rafineri vurulunca benzin kuyruğu köprüye dayandı. Ben ambulansa benzin taşıyorum, sıraya giriyorum, önümdeki kamyonet bidon bidon sobalık yağ dolduruyor.', sec: [
S('sert', 'Ambulans, itfaiye, fırın. Önce bunlar, gerisi bekleyecek.', 'Yazıya dökün bunu. Pompacı kâğıda bakıyor, bana bakmıyor.', { halk: -1, destek: 2, moral: -1 }),
S('sicak', 'Ambulansları ordunun tankerinden dolduralım.', 'İşte bu. Hastaneye on dakika erken varırım bundan sonra.', { halk: 4, moral: -3 }, { duygu: 'mutlu' }),
S('sakin', 'Kuyruğa iki er koyayım, düzeni onlar sağlasın.', 'Koyun. Sakin tipler olsun, sabahın dördünde kimsenin şakası yok.', { halk: 1, moral: -2 })] },
{ id: 'ha_baraj', kisi: 'ciftci e 58', yer: [M, P, O], kos: Y('Karasu Barajı'), agir: 5, konu: 'baraj', duygu: 'endiseli', txt: 'Bizim köy barajın altında. Dün bütün hayvanı tepeye çıkardık, geceyi orada geçirdik. İneğin biri sabaha kadar bana baktı. Dönelim mi, kalalım mı komutan?', sec: [
S('durust', 'Gündüz dönün, gece çıkın. Gövde sağlam ama temkin iyidir.', 'İki yol arası üç saat. İnek sayar bunu ama ben saymam.', { halk: 3, destek: -1 }),
S('sicak', 'Tepeye çadır ve yem gönderiyorum, birkaç gün kalın.', 'Yemi çok koyun. Benim hanıma da bir battaniye, sormadan verin, istemez.', { halk: 5, para: -2000 }, { duygu: 'mutlu' }),
S('sakin', 'Dönün. O köyün göğünü biz tutarız.', 'Söz mü? O zaman döneriz. İnek de sevinir, tepede ot yok.', { halk: 1, istih: -2, moral: 1 })] },
{ id: 'ha_us', kisi: 'esnaf e 39', yer: [M, P], kos: Y('Şahinkaya'), agir: 4, konu: 'us', txt: 'Şahinkaya’nın kapısında büfem var. {Dun} toprak öyle sallandı ki tost makinesi kendi kendine kapandı. Uçakçı çocuklar yine de sabah geldi, tost istediler. İki de fazla sardım.', sec: [
S('sicak', 'O ikisini ben ödeyeyim. Bugünkülerin hepsini.', 'Yirmi altı tost. Hesabı yazarken elim titredi, kusura bakmayın.', { moral: 5, para: -300, destek: -1 }, { duygu: 'mutlu' }),
S('sakin', 'Büfeyi yolun karşısına al, kapıya bu kadar yakın durma.', 'Orada kimse durmaz ama. Tamam, taşırım. Çocuklar beni bulur.', { halk: 1, moral: -1 })] },
{ id: 'ha_kalkan', kisi: 'gonullu k 45', yer: [M, SG], kos: Y('Kalkan'), agir: 4, konu: 'merkez', txt: '{Dun} sizin merkezi hedef almışlar. Hep sizin bizi koruduğunuz konuşuluyor. Sizi kim koruyor, bir de onu konuşsak? Mahallede kum torbası dolduruyoruz, yüz tane hazır.', sec: [
S('sicak', 'Torbaları alırım. Bir de çay içeriz birlikte.', 'Kamyon var, çay da var. Termosu geri isteriz yalnız.', { halk: 3, istih: -3 }, { kart: 'siper', duygu: 'mutlu' }),
S('durust', 'Biz betonun altındayız. Torbalar okula gitsin.', 'Okula mı? Tamam. Ama aklımız sizde kalacak, bilin.', { halk: 4, moral: 1, destek: -1 })] },
{ id: 'ha_soylenti', kisi: 'esnaf e 57', yer: [M, SG, P], kos: SON('doygun', 'iha', 'karma'), konu: 'soylenti', duygu: 'endiseli', txt: '{Bugece} bin tane geliyormuş. Berberin kuzeninin komşusu söylemiş, o da sizinkilerden duymuş. Bin tane doğru mu? Ben yarısına da razıyım.', sec: [
S('durust', 'Sayıyı bilmiyorum. Kalabalık gelecek, o kısmı doğru.', 'Dürüst konuştun. O zaman hanımla çocuk erken insin.', { halk: 2, destek: -1 }, { kart: 'tahliye', duygu: 'endiseli' }),
S('sakin', 'Berberler sayı saymaz. Akşam sireni dinleyin, yeter.', 'Berbere bunu aynen söyleyeceğim. Usturayı bıraktığı bir ana denk getireyim.', { halk: 2, moral: 1, istih: -1 }, { duygu: 'mutlu' }),
S('sert', 'Kuzenin komşusu kim? Bizimkilerden konuşan varsa bilmeliyim.', 'Yok yok, kimseyi yakmayayım. Belki de berber uydurdu.', { istih: 4, halk: -3 })] },
{ id: 'ha_firtina', kisi: 'itfaiyeci e 37', yer: [M, SG, P], kos: HV('firtina', 'yagmur'), konu: 'hava', txt: '{Bugece} hava bozuyor. Yağmur bize yarar komutanım, yangın çıkmadan söner. Ama yollar göle döner, merdivenli araç bizim depodan çıkamaz. Önceden dağılalım diyorum.', sec: [
S('sakin', 'Dağılın. Her mahalleye bir ekip.', 'Tek ekip küçük kalır, ama yakın olur. Yakın olan kazanır bizim işte.', { halk: 2, moral: -1 }),
S('sert', 'Toplu durun. Büyük yangına tek kamyon yetmez.', 'O da doğru. O zaman istihkâm bize yolu açık tutsun.', { destek: 2, moral: 1, halk: -1 }),
S('sicak', 'Size iki arazi kamyonu veririm, suya girer çıkar.', 'İki kamyon! Biri benim. Bunu çocuklara söylemeyin, kura çekeceğiz sözde.', { halk: 4, moral: -3 }, { duygu: 'mutlu' })] },
{ id: 'ha_sis', kisi: 'cocuk e 10', yer: [M, O, P], kos: HV('sis', 'kapali'), konu: 'hava', txt: 'Sis var ya, siz füzeyi nasıl görüyorsunuz? Ben annemi bile göremedim, başka teyzenin elini tuttum.', sec: [
S('sicak', 'Radarımız sisin içini görür. Sen de annenin elini bırakma.', 'Bırakmam. O teyze de iyiydi ama, simit verdi.', { halk: 3, istih: -1 }, { duygu: 'mutlu' }),
S('durust', 'Biz de zor görüyoruz. O yüzden daha dikkatli bakıyoruz.', 'Gözünüzü kısın o zaman. Ben öyle yapıyorum.', { halk: 2, moral: 1, destek: -1 })] },
{ id: 'ha_kar', kisi: 'cocuk k 8', yer: [M, O], konu: 'oyun', txt: 'Bizim mahallede savaş oynuyorduk. Kimse füze olmak istemedi. Hep ben füze oluyorum. Artık olmayacağım, kural koydum.', sec: [
S('sicak', 'Bizde de öyle, en zoru kurtarıcı olmak. Onu oyna.', 'Kurtarıcı yoktu bizde! Bugün kurtarıcı benim, füze de Efe olsun.', { halk: 3, destek: -1 }, { duygu: 'mutlu' }),
S('sakin', 'Saklambaç oynayın. Onda kimse düşmüyor.', 'Saklambaçta da en iyi yer sığınak ama orada herkes seni buluyor.', { halk: 2, moral: 1, istih: -1 })] },
{ id: 'ha_alkis', kisi: 'esnaf k 48', yer: [M, P], kos: D => D.halk > 70, konu: 'alkis', duygu: 'mutlu', txt: 'Çiçekçiyim. Sabahtan beri size çiçek alıyorlar, elimde bir tek kaktüs kaldı. O da benden olsun. Su istemez, ilgi istemez, tam size göre.', sec: [
S('sicak', 'Masama koyacağım. Haritanın yanına.', 'Ayda bir bardak su. Unutursanız kızmaz, en iyi huyu o.', { halk: 2, moral: 1, istih: -1 }, { bayrak: 'kaktus', duygu: 'mutlu' }),
S('durust', 'Çiçekleri hastaneye götürelim. Kaktüs bende kalsın.', 'Ona daha çok sevindim. El arabamı getireyim, birlikte götürürüz.', { halk: 3, destek: -1 }, { bayrak: 'kaktus' })] },
{ id: 'ha_koprucu', kisi: 'muhtar k 56', yer: [M, SG], konu: 'siren', duygu: 'kizgin', txt: 'Muhtarım, dört yüz hane. Bizim yukarı mahallede siren duyulmuyor. Köpekler havlayınca anlıyoruz. Köpekler iyi, ama her havlamada dört yüz kişi iniyor merdivenden.', sec: [
S('sicak', 'Bu hafta tepeye bir siren direği dikiyorum.', 'Köpeklere de söylerim, dinlensinler biraz.', { halk: 4, para: -1400 }, { duygu: 'mutlu' }),
S('sakin', 'Okulun, istasyonun, itfaiyenin hoparlörünü bağlayalım.', 'Üçü aynı anda konuşursa anlaşılmaz ama sesi gelir. Ses yeter.', { halk: 1, destek: -1 }),
S('sakin', 'Her sokaktan bir kişi seç, ona telefon açarız.', 'Seçerim. En az uyuyan kim, hepsini bilirim.', { halk: 1, istih: 1, moral: -1 })] },
{ id: 'ha_uyku', kisi: 'doktor k 50', yer: [M, SG, H], konu: 'uyku', txt: 'Aile hekimiyim. Bu hafta gelenlerin hepsi aynı şeyi söylüyor, uyuyamıyorum. Reçete yazıyorum, işe yaramıyor. Siz en son ne zaman uyudunuz komutan?', sec: [
S('durust', 'Hatırlamıyorum. Hatırlamadığıma göre iyi değil.', 'Değil. Bugün yirmi dakika. Haritayı bir başkası da bekleyebilir.', { moral: 3, istih: -2, halk: 1 }),
S('sakin', 'Boş verin beni. Gündüzleri sessiz bir oda açalım mı?', 'Açalım. Perdesi kalın olsun. İlk hastam sizsiniz, randevunuz hazır.', { halk: 3, para: -800 }),
S('sert', 'Savaş bitince uyurum.', 'Herkes öyle diyor. Sonra benim muayenehanede sandalyede uyuyorlar.', { halk: -1, destek: 2 })] },
{ id: 'ha_tuvalet', kisi: 'yasli e 70', yer: [SG], konu: 'duzen', txt: 'Komutanım, her şey güzel, füzeyi de anladık. Ama burada altı yüz kişiye dört tuvalet var. Asıl cephe o koridorda.', sec: [
S('sicak', 'Bu akşam seyyar tuvalet geliyor. Altı tane.', 'Altı! Komutanım, bu şehirde heykeliniz dikilir.', { halk: 5, para: -1500 }, { duygu: 'mutlu' }),
S('sakin', 'Öğretmen, muhtar, bir de sen. Sıraya siz bakın.', 'Otuz yıl nüfus müdürlüğünde çalıştım. Sıra benim işim, bırakın bana.', { halk: 1, destek: -1 }, { duygu: 'gururlu' }),
S('durust', 'Haklısın. Ama bu hafta bütün kamyonlar cephane taşıyor.', 'Peki. Bunu altı yüz kişiye siz söyleyin ama, ben söylemem.', { halk: -3, destek: 2, moral: 1 })] },
{ id: 'ha_horlama', kisi: 'esnaf k 44', yer: [SG], konu: 'gece', txt: 'Şikâyetim var. Üçüncü kolonun dibindeki bey horluyor. Bombaya alıştım, ona alışamadım. İşin kötüsü, sustuğunda da merak ediyorum.', sec: [
S('sicak', 'Nöbetçiler kulak tıkacı kullanıyor. Size de göndereyim.', 'Bir kutu yollayın. Herkes sırayla alır, kendisi hariç.', { halk: 3, para: -300 }, { duygu: 'mutlu' }),
S('sakin', 'Onu havalandırmanın yanına alın, sesler karışsın.', 'Oraya kim geçirecek? Eşi geçirir, o da şikâyetçi.', { halk: 1, destek: -1 }),
S('durust', 'Kim olduğunu biliyorum. Bizim levazım çavuşu.', 'Aa! O zaman uyandırmayalım, yazık. Yorgundur.', { moral: 2, halk: 1, istih: -1 })] },
{ id: 'ha_mama', kisi: 'anne k 28', yer: [SG, H], konu: 'bebek', duygu: 'yorgun', txt: 'Bebeğim yedi haftalık. Burada mama ısıtacak yer yok, biberonu koynumda tutuyorum. Kimseden bir şey istemeye alışkın değilim. Bir prize ihtiyacım var, o kadar.', sec: [
S('sicak', 'Size bir oda açtırıyorum. Priz, ocak, sessizlik.', 'Sessizlik mi? Onu ben getiremem, bebek getirir belki.', { halk: 4, para: -700 }, { duygu: 'mutlu' }),
S('sakin', 'Telsiz odasının ocağını kullanın, nöbetçiye söylerim.', 'Rahatsız etmem değil mi? Zaten siz de çay koyuyorsunuz oraya.', { halk: 2, istih: -2 })] },
{ id: 'ha_kapali', kisi: 'isci e 35', yer: [SG], konu: 'kapali', duygu: 'endiseli', txt: 'Ben maden işçisiydim. Göçükte iki gün kaldım. Herkes buraya inince rahatlıyor, benim nefesim kesiliyor. Karıma söylemedim. Size söylüyorum.', sec: [
S('sicak', 'Merdivenin başında kal, kapı görevlisi sen ol.', 'Kapıyı görürsem kalırım. Sağ olun. Karıma görev verdiler derim.', { halk: 3, destek: -1 }, { duygu: 'mutlu' }),
S('durust', 'Söylemesi zor bir şeyi söyledin. Karına da söyle.', 'Söylerim. Belki o da biliyordur zaten, iki gecedir elimi bırakmıyor.', { halk: 2, moral: 1, istih: -1 }),
S('sakin', 'Üst garaj da sağlam. Oraya in, havası açık.', 'Garaj mı? Olur. Arabalar da göçükten korkmaz.', { halk: 1, destek: 1, moral: -1 })] },
{ id: 'ha_kopek', kisi: 'ogrenci k 20', yer: [SG], tek: 1, konu: 'hayvan', txt: 'Görevli köpeğimi almıyor, kural varmış. İki gecedir üst katta, merdivende onunla oturuyorum. Adı Fındık. Isırmaz. Yalnız utangaç birini görünce o da utanıyor.', sec: [
S('sicak', 'Fındık insin. Son vagon hayvanların olsun.', 'Duydun mu Fındık? ... Utandı. Çok teşekkür ederiz.', { halk: 4, destek: -2 }, { bayrak: 'findik', duygu: 'mutlu' }),
S('sert', 'Kural kural. Ama sen de merdivende kalmayacaksın.', 'Onu bırakmam ki. O zaman ikimiz de garajdayız.', { halk: -2, destek: 3 }, { duygu: 'uzgun' }),
S('sakin', 'Önce komşulara sor. Çoğunluk ne derse o olsun.', 'Sordum bile. Yüz on iki evet, dört hayır, bir hapşırma.', { halk: 2, moral: -1 }, { bayrak: 'findik' })] },
{ id: 'ha_resim', kisi: 'cocuk e 7', yer: [SG, O, H], konu: 'resim', duygu: 'mutlu', txt: 'Seni çizdim. Bu sensin, bu da füze. Füze kaçıyor çünkü sen büyüksün. Ayakların yok, kâğıt bitti.', sec: [
S('sicak', 'Bunu karargâhın duvarına asacağım.', 'Haritanın yanına as. Haritadan daha güzel oldu çünkü.', { halk: 3, moral: 2, istih: -1 }, { bayrak: 'resim', duygu: 'gururlu' }),
S('sakin', 'Al sana bir defter. Bir dahakine ayak da çiz.', 'Defterin hepsi benim mi? Hepsi mi?', { halk: 2, para: -100 }, { duygu: 'mutlu' })] },
{ id: 'ha_duvar', kisi: 'isci k 40', yer: [SG], kos: D => cok(D), agir: 3, konu: 'duvar', duygu: 'endiseli', txt: '{Dun} tavandan toz döküldü. Ben inşaatta çalıştım, tozun hangisi iyi hangisi kötü bilirim. Bu iyi toz değildi. Kalabalığa söylemedim, size söylüyorum.', sec: [
S('durust', 'Mühendis yarın sabah burada. Sonucu herkese okuruz.', 'Okuyun. İnsan bilince korkusu küçülüyor, bilmeyince tavana bakıyor.', { halk: 3, para: -1200, destek: -1 }),
S('sakin', 'Direk koyalım. Kalabalığı telaşlandırmayalım.', 'Direği görünce anlarlar zaten. Ama susarım, söz.', { halk: -1, para: -600, moral: 1 }),
S('sert', 'Bu gece yarısını öteki istasyona taşıyoruz.', 'Taşınmayı kimse sevmez. Ama toz daha kötü, ben de yardım ederim.', { halk: -2 }, { kart: 'tahliye' })] },
{ id: 'ha_iskambil', kisi: 'yasli e 69', yer: [SG], konu: 'oyun', txt: 'Dört kişi günlerdir aynı oyunu oynuyoruz, siren çalınca kâğıtlar masada kalıyor. Dün biri kâğıda bakmış. Askerlik yapmış adamlarız, bunun cezası nedir?', sec: [
S('sert', 'Suçlu bu hafta çayları dağıtacak.', 'Karar okundu! Cemal, kalk, dört çay.', { halk: 3, destek: -1 }, { duygu: 'mutlu' }),
S('sakin', 'Kâğıtları nöbetçiye teslim edin, mühürlesin.', 'Mühürlü iskambil. Bizim zamanımızda böyle hizmet yoktu.', { halk: 3, moral: -1 }),
S('durust', 'Peki kim kazanıyor, onu söyleyin.', 'İşte orası karışık. Skoru tutan da bakan adam çıktı.', { halk: 2, moral: 1, istih: -1 })] },
{ id: 'ha_yabanci', kisi: 'ciftci k 47', yer: [SG, M], konu: 'misafir', duygu: 'yorgun', txt: 'Derekent’ten geldik, beş kişiyiz. Kapıda “bu sığınak bizim mahallenin” dediler. Haklılar, yer dar. Ama köye dönsem orada hiç sığınak yok.', sec: [
S('sert', 'Sığınağın mahallesi olmaz. Buyurun, girin.', 'Girelim ama kimseyi kaldırmayın. Çocuklar yerde de uyur.', { halk: 3, destek: -2 }),
S('sicak', 'Boş okula yirmi yatak açtırıyorum, orada kalın.', 'Yatak mı? ... Kusura bakmayın, bir dakika konuşamadım.', { halk: 4, para: -1800 }, { duygu: 'mutlu' }),
S('sakin', 'Kapıdakiyle seni tanıştırayım, sonra beraber yer açarız.', 'O da bize çay verdi demin. Kötü insan değil, yorgun.', { halk: 1, istih: -1 })] },
{ id: 'ha_eve', kisi: 'isci e 52', yer: [SG], kos: D => D.gun > 5, konu: 'bikkin', duygu: 'yorgun', txt: 'Ben bu gece evde yatacağım komutan. Kendi yatağımda. Belim gitti bu betonda. Olacaksa olsun, hiç değilse yastığım tanıdık.', sec: [
S('durust', 'Seni zorla indiremem. Ama yarın burada görmek isterim.', 'Böyle söyleyince de inesi geliyor insanın. Bir gece daha, sonra bakarız.', { halk: 2, destek: -1 }),
S('sicak', 'Yatağını buraya getirelim. Yastığınla beraber.', 'Yatağım ceviz, dört kişi taşır. Sadece yastık, tamam.', { halk: 3, moral: -1 }, { duygu: 'mutlu' }),
S('sert', 'Yatağın sabaha da orada olur. Sen de ol.', 'Hay sizin lafınıza... Peki. Yastığımı alıp geliyorum.', { halk: -1, moral: 1 })] },
{ id: 'ha_cayci', kisi: 'gonullu e 63', yer: [SG], konu: 'cay', txt: 'Günde dokuz yüz bardak çay veriyorum burada. Şekeri ikiye böldük, sonra dörde. Artık kaşığı gösterip geri çekiyorum. Bir çuval şeker bulabilir misiniz?', sec: [
S('sicak', 'İki çuval. Biri çaya, biri çocuklara.', 'Çocuklara olanı kilitlerim. Çocuklardan değil, bizim belediyecilerden.', { halk: 4, para: -500, moral: -1 }, { duygu: 'mutlu' }),
S('durust', 'Bizde de bitti. Karargâhta da şekersiz içiyoruz.', 'Siz de mi? Tezgâha yazıp asarım. Komutan da şekersiz içiyor diye.', { halk: 2, moral: -1 })] },
{ id: 'ha_radyo', kisi: 'yasli k 73', yer: [SG, M], konu: 'haber', txt: 'Burada herkes telefonuna bakıyor, herkes başka bir şey söylüyor. Biri şehir yandı diyor, biri hiçbir şey yok. Ben radyo isterim. Bir ses olsun, doğruyu söylesin, sussun.', sec: [
S('sicak', 'Her akşam yedide burada iki dakika ben konuşurum.', 'Yedide. İki dakika. Uzatırsan kapatırım, haberin olsun.', { halk: 4, istih: -2 }, { bayrak: 'radyo', duygu: 'mutlu' }),
S('sakin', 'Hoparlöre belediyenin yayınını bağlayalım.', 'Onlar da önce müzik çalıyor. Olsun, müzik de lazım.', { halk: 3, para: -500 }),
S('durust', 'Her şeyi söyleyemem. Söylediğim doğru olur.', 'Söyleyemediğini de söyle yeter. Ben ondan anlarım.', { halk: -1, istih: 2, destek: 1 })] },
{ id: 'ha_eldiven', kisi: 'itfaiyeci e 41', yer: [H], kos: D => delik(D), agir: 3, konu: 'itfaiye', txt: 'Bir şeyim yok, elim biraz yandı. {Dun} eldivenin teki kapıda kaldı, tek eldivenle girdim. Bizde altmış kişiye otuz beş çift eldiven var. Elim bahane, söylemek istediğim o.', sec: [
S('sicak', 'Altmış çift. Yarın sabah elinizde olacak.', 'Altmış bir olsun. Biri her zaman kapıda kalıyor.', { halk: 4, para: -1300 }, { duygu: 'mutlu' }),
S('sakin', 'Bizim yedek eldivenleri alın, biz idare ederiz.', 'Topçu eldiveni kalın olur ama sıcakta kalınlık ayıp değil.', { halk: 3, moral: -2 }),
S('durust', 'Depoda eldiven kalmadı. Listenin başına yazıyorum.', 'Liste. Anladım. Ben o zaman sağ elimle girerim, sol tutar.', { halk: -3, destek: 2 }, { duygu: 'yorgun' })] },
{ id: 'ha_kan', kisi: 'doktor e 46', yer: [H], konu: 'kan', txt: 'Kan bankası üç gün daha idare eder. Bağış çağrısı yaparsak herkes gelir, biliyorum. Ama herkes gelirse kapıda kuyruk olur, kuyruk da siren sevmez.', sec: [
S('sakin', 'Mahalle mahalle çağırın, her güne bir mahalle.', 'Muhtarlara söyleyin yarış yapmasınlar. Geçen sefer yaptılar, iki kişi bayıldı.', { halk: 2, destek: -1 }),
S('sicak', 'Önce ben veriyorum. Kolumu sıvadım bile.', 'Tansiyonunuza bakalım. ... Bu tansiyonla sizi ayakta tutan ne, kahve mi? Yarım torba, o kadar.', { halk: 4, moral: 1, istih: -2 }, { duygu: 'mutlu' }),
S('sert', 'Birliklerden sıraya sokayım, kalabalık olmasın.', 'Düzenli olur, orası kesin. Yalnız çocuklar gece halsiz kalırsa benden bilmeyin.', { halk: -1, moral: -2, destek: 2 })] },
{ id: 'ha_istifa', kisi: 'hemsire k 28', yer: [H], konu: 'yorgun', duygu: 'yorgun', txt: 'Dilekçem cebimde, üç gündür veremiyorum. Tam vereceğim, biri geliyor. Kaçmak istemiyorum, sadece bir gün kimsenin adımı seslenmediği bir yer istiyorum.', sec: [
S('sicak', 'Bir gün senin. Yerine askerî sıhhiyeden biri gelecek.', 'Bir gün. Yarın akşam buradayım. Dilekçeyi de kâğıt mendil yaptım bile.', { halk: 4, moral: -2 }, { duygu: 'mutlu' }),
S('durust', 'Gidersen kimse sana kızamaz. Ama yerine koyacak kimse yok.', 'Onu biliyorum. Bilmesem çoktan vermiştim.', { halk: 1, moral: -1, destek: 1 }, { duygu: 'uzgun' }),
S('sakin', 'Dilekçe bende dursun. Savaş bitince geri iste.', 'Alın. Cebim hafifledi. Garip şey.', { halk: 2, destek: -1 })] },
{ id: 'ha_camkesigi', kisi: 'esnaf e 53', yer: [H], kos: yara, agir: 3, konu: 'yarali', txt: 'Alnıma yedi dikiş attılar. Pencereye yaklaşma demiştiniz, yaklaştım. Kabahat bende. Yalnız bizim hanım soruyor, bantlasaydık olur muydu diye. Ben olmazdı dedim.', sec: [
S('durust', 'Olurdu. Bant camı tutar, bir şeritle bir göz kurtulur.', 'Hanıma söylemeyelim bunu. ... Söylerim söylerim, haklı çıkmayı sever.', { halk: 2, destek: 1, moral: -1 }),
S('sicak', 'Geçmiş olsun. Mahallenize bant dağıtayım.', 'Alt kattakilere de verin. Onlar da pencereye düşkün.', { halk: 4, para: -700 })] },
{ id: 'ha_alci', kisi: 'cocuk e 11', yer: [H], kos: yara, konu: 'yarali', duygu: 'mutlu', txt: 'Kolumu kırdım ama savaşta değil, sığınağın merdivenindeki korkuluktan kaydım. Kimseye söyleme. Alçıma imza atar mısın? Şuraya, doktorun yanına.', sec: [
S('sicak', 'Atarım. Yanına da bir kalkan çizeyim.', 'Vay! Bunu kestirmem ben. Kolum iyileşse de kestirmem.', { halk: 3, moral: 1, istih: -1 }, { duygu: 'mutlu' }),
S('sakin', 'İmza var, ama korkuluktan kaymak yok.', 'Tamam. Diğer kolumla da kaymam. Anlaştık.', { halk: 2, destek: 1, moral: -1 })] },
{ id: 'ha_bosservis', kisi: 'doktor k 39', yer: [H], kos: D => w(D) && D.yarali === 0, agir: 3, konu: 'gece', duygu: 'mutlu', txt: '{Dun} acile bir tek kişi geldi, o da çay dökmüş üstüne. Oturduk, birbirimize baktık. Ne yapacağımızı bilemedik. Sonra hepimiz aynı anda uyumuşuz.', sec: [
S('sicak', 'Bunu ekiplerime anlatacağım. Bundan iyi madalya olmaz.', 'Anlatın. Çay döken beyi de anlatın, çok utandı.', { moral: 5, halk: 1, destek: -1 }, { duygu: 'mutlu' }),
S('sakin', 'Boş yatakları sayın. {Bugece} başka türlü olabilir.', 'Sayıldı. Otuz yedi. Umarım yarın da bu sayıyı söylerim.', { istih: 1, halk: 1, moral: 1, destek: 1, gerilim: 1 })] },
{ id: 'ha_ambulans', kisi: 'sofor k 42', yer: [H], konu: 'yol', txt: 'Ambulans kullanıyorum. Geceleri farlar kapalı, yol karanlık, bir de sizin barikatlar. Dün yanlış sokağa girdim, dört dakika kaybettim. Dört dakika bizde çok uzun bir şey.', sec: [
S('sicak', 'Barikatları beyaza boyatıyorum, hemen bugün.', 'Beyaz boya. Bu kadar basit bir şey için kaç gece direksiyona küfrettim ben.', { halk: 4, para: -600 }, { duygu: 'mutlu' }),
S('sakin', 'Her ambulansa yolu bilen bir er vereyim.', 'Verin. Yanımda konuşan biri de olur, gece uzun.', { halk: 3, moral: -2 }),
S('sert', 'Barikat durmak zorunda. Farları kısık yakabilirsin.', 'Kısık far yeter. Şimdiye kadar yasaktı, biliyorsunuz değil mi?', { halk: -1, destek: -2 })] },
{ id: 'ha_hastayasli', kisi: 'yasli e 79', yer: [H], konu: 'yasli', txt: 'Beni bu yatakta tutuyorlar, dizim için. Kaldırsınlar, genç biri yatsın. Hemşireye söyledim, dinlemiyor. Siz söyleyin, sizden korkar.', sec: [
S('durust', 'Sibel Hemşire’den ben de korkuyorum. Yatın.', 'Aa, siz de mi? O zaman ikimiz de susalım, geliyor.', { halk: 3, moral: -1 }, { duygu: 'mutlu' }),
S('sicak', 'Torununun evinde yatak varsa araba vereyim, git.', 'Torunumda yatak var, sabır da var. Hazırlanayım ben.', { halk: 3, para: -300, destek: -1 }),
S('sakin', 'Yatak yeterli. Bu gece rahat uyuyun.', 'Yeterliymiş. Doktor da öyle diyor, sonra koridorda sedye itiyorlar.', { halk: -1, destek: 1 })] },
{ id: 'ha_iscirafineri', kisi: 'isci e 38', yer: [H], kos: ve(delik, Y('Körfez Rafinerisi', 'Ilıca Santrali', 'Liman')), agir: 4, konu: 'yarali', txt: 'Alarm çalınca vanayı kapatmadan çıkmadım. Usta, bırak gel diye bağırıyordu. Bıraksam bütün hat yanardı. Şimdi iki kaburgam çatlak, ustam da bana küs.', sec: [
S('sicak', 'Ustanla konuşurum. Sana da bir teşekkür borcum var.', 'Ustaya söyleyin, vana kapalı. O onu merak eder önce.', { halk: 3, moral: 2, para: -500 }, { duygu: 'gururlu' }),
S('sert', 'Bir daha yapma. Vana yenilenir, sen yenilenmezsin.', 'Ustam da aynısını söyledi. Biraz daha yüksek sesle.', { halk: 2, moral: -1 }),
S('durust', 'O hattı sen kurtardın. Raporda adın yazacak.', 'Adımı yazmayın, annem evde sanıyor beni. ... Yazın ama küçük yazın.', { moral: 3, destek: 2, halk: -1 })] },
{ id: 'ha_palyaco', kisi: 'gonullu e 31', yer: [H], tek: 1, konu: 'cocuk', txt: 'Belediye tiyatrosundayım. Sahne kapandı, ben de çocuk servisine geliyorum. Kırmızı burnum var. Dün doktor ameliyattan çıktı, burnu benden istedi, taktı, on dakika öyle oturdu.', sec: [
S('sicak', 'Mevzilere de gel. Orada da burna ihtiyaç var.', 'Askerler güler mi? Doktor güldü, asker haydi haydi güler.', { moral: 5, istih: -2 }, { bayrak: 'palyaco', duygu: 'mutlu' }),
S('sakin', 'Size yol parası ve bir kasa burun ayarlayayım.', 'Bir kasa burun! Siparişi verirken yüzünüzü görmek isterdim.', { halk: 3, para: -500 }, { bayrak: 'palyaco' })] },
{ id: 'ha_ciftciyatak', kisi: 'ciftci k 60', yer: [H, P], konu: 'koy', txt: 'Kocamı köyden traktörle getirdim, altı saat. Kalbi. Köyde doktor var diyorsunuz, doktor cepheye gitmiş. Haklıdır, oradakiler de evlat. Ama benimki de koca.', sec: [
S('sicak', 'Haftada iki gün köylere doktorlu araç çıkaracağım.', 'Çarşamba gelsin. Salı pazar var, kimse hasta olmaz.', { halk: 4, para: -1500 }, { duygu: 'mutlu' }),
S('durust', 'Doktoru geri veremem. Telsizle danışacağınız biri olsun.', 'Telsizden nabız bakılmaz ama ses de ilaçtır. Olur.', { halk: 2, istih: -1, moral: 1 }),
S('sakin', 'Kocan burada kalsın, sen de misafirhanede kal.', 'Tavuklar yalnız. Komşu bakar. Kalayım bari.', { halk: 1, para: -400 })] },
{ id: 'ha_korkarmi', kisi: 'cocuk k 7', yer: [O, SG], konu: 'soru', txt: 'Bir şey soracağım. Füzeler korkar mı?', sec: [
S('sicak', 'Bizimkileri görünce korkuyorlardır bence.', 'Ben de öyle düşünmüştüm. Öğretmen füzelerin duygusu yok dedi ama o hiç görmemiş.', { halk: 3, destek: -1 }, { duygu: 'mutlu' }),
S('durust', 'Korkmaz. Korkmak canlıların işi. Hepimiz korkarız.', 'Sen de mi? O zaman ben de söyleyebilirim. Ben de biraz.', { halk: 2, moral: -1, istih: 1 })] },
{ id: 'ha_resimler', kisi: 'ogretmen k 35', yer: [O], konu: 'cocuk', duygu: 'endiseli', txt: 'Resim dersinde serbest konu verdim. Yirmi altı kâğıdın yirmi ikisi savaş. İki tanesi çiçek, biri at. Biri de boş, onu çocuğa soramadım.', sec: [
S('durust', 'Sorun. Belki de en çok o anlatmak istiyordur.', 'Yarın sorarım. Yanına boş bir kâğıt da ben alıp otururum.', { halk: 3, destek: -1 }),
S('sicak', 'Resimleri bana verin, mevzideki askerlere asalım.', 'Savaş resimlerini mi? Çiçekleri verin bari. Atı da. At çok güzel.', { moral: 4, halk: 1, istih: -1 }),
S('sakin', 'Çocuklar için bir ruh doktoru göndereyim.', 'Lütfen. Bana da bir randevu yazsın, kenara.', { halk: 3, para: -1000 })] },
{ id: 'ha_mezun', kisi: 'ogrenci e 17', yer: [O, M], konu: 'sinav', txt: 'Üniversite sınavı haziranda. Gece siren, gündüz uyku. Kimya kitabını sığınakta el feneriyle okuyorum. Sınavı ertelerler mi, yoksa boşuna mı umut ediyorum?', sec: [
S('durust', 'Bilmiyorum. Ertelenmeyecekmiş gibi çalış.', 'Fener bitince de çalıştım. Karanlıkta formül tekrar ediliyor, denedim.', { halk: -1, moral: 2, destek: 1 }),
S('sicak', 'Karargâhın kütüphanesi gece açık. Işığı da var.', 'Haritaların yanında mı? İki arkadaşımı da getirebilir miyim? Üçümüz bir masa.', { halk: 4, istih: -3 }, { duygu: 'mutlu' }),
S('sakin', 'Bakanlığa yazarım, size ayrı bir sınav günü versinler.', 'Yazarsanız altına ben de imza atarım. Bütün sınıf atar.', { halk: 4, destek: -3 })] },
{ id: 'ha_yakinbatarya', kisi: 'anne k 42', yer: [O], agir: 2, konu: 'mevziyeri', duygu: 'endiseli', txt: 'Okulun iki sokak ötesine batarya koymuşsunuz. Koruyacak, biliyorum. Ama onu vurmak isteyen de buraya bakacak. Bunu hiç düşünen oldu mu?', sec: [
S('durust', 'Oldu, ben düşündüm. Yine de içim rahat değil. Kaldırıyorum.', 'Ben tartışmaya hazırlanmıştım. Teşekkür ederim. Ne diyeceğimi bilemedim.', { halk: 5, moral: -3, istih: -1 }, { duygu: 'mutlu' }),
S('sakin', 'Orası en iyi yer. Ders saatinde susacak, gece çalışacak.', 'Gündüz sussun, tamam. Gecesini de biz düşünelim o zaman.', { halk: -1, moral: 2, destek: 1 }),
S('sicak', 'Batarya kalsın, okulu bir ay üst mahalleye taşıyalım.', 'Üst mahallenin bahçesi yok ama. Olsun. Taşırız.', { halk: 2, para: -1500, moral: 2 })] },
{ id: 'ha_babasi', kisi: 'cocuk e 9', yer: [O, SG], konu: 'baba', txt: 'Babam sizde çalışıyor. Hangi batarya olduğunu söylemiyor, gizliymiş. Ben tahmin ettim ama ben de söylemiyorum. Gizli çünkü. İyi mi, onu söyleyebilir misin?', sec: [
S('sicak', 'Bu sabah bütün bataryalarla konuştum. Hepsi iyi.', 'Hepsi iyiyse o da iyi. Tamam. Bunu anneme de söyleyeceğim, o tahmin edemedi.', { halk: 4, istih: -1 }, { duygu: 'mutlu' }),
S('durust', 'Adını bilmiyorum. Ama sır tutan oğlu olduğunu söylerim.', 'Şifre olsun, “bisikletin zinciri takıldı” de. O anlar.', { moral: 3, halk: 2, istih: -1 }, { duygu: 'gururlu' })] },
{ id: 'ha_karsi', kisi: 'cocuk k 10', yer: [O, SG, H], konu: 'karsi', txt: 'Haritada baktım, karşıdaki şehirde de okul var. Oradaki çocuklar da merdivenden mi iniyor?', sec: [
S('durust', 'Evet. Onlar da iniyor.', 'Kaç basamakmış? Çok değildir umarım.', { halk: 1, gerilim: -4, destek: -1 }),
S('sicak', 'Belki. Bir gün onlara mektup yazarsınız.', 'Yazdım zaten. Adresi bilmiyorum, sadece “karşı okul” dedim.', { halk: 2, gerilim: -2, istih: -1 }),
S('sakin', 'Sen şimdi kendi merdivenini düşün.', 'Düşünüyorum. İkisini aynı anda düşünebiliyorum ben.', { moral: 1, destek: 2, halk: -1 })] },
{ id: 'ha_yalanci', kisi: 'ogrenci e 14', yer: [O], tek: 1, konu: 'siren', duygu: 'endiseli', txt: 'Söylersem kızmayacaksınız ama. Geçen gün matematik yazılısında çalan sirenin sesini ben çaldım. Telefondan. Bütün okul indi. Üç yüz kişi. Kaçıncı madde bu?', sec: [
S('sert', 'Yazılıya gireceksin. Bir hafta da siren nöbeti tutacaksın.', 'Siren nöbeti mi? O ceza mı ki? ... Yani, evet, çok ağır. Kabul.', { halk: -1, moral: 1, istih: 1 }),
S('durust', 'Bir gün gerçek siren çalar, kimse inanmaz. Bunu düşün.', 'Düşündüm. Üç gündür uyuyamıyorum. O yüzden geldim.', { halk: 2, destek: -1 }, { duygu: 'uzgun' }),
S('sakin', 'Üç yüz kişi kaç dakikada indi?', 'Bir dakika elli. Kenan Hoca tuttu. Rekormuş, o yüzden tam kızamadı.', { halk: 1, destek: -2, moral: 1 }, { duygu: 'mutlu' })] },
{ id: 'ha_top', kisi: 'cocuk e 12', yer: [O, M], tek: 1, konu: 'oyun', txt: 'Topumuz sizin askeriyenin teline kaçtı. Üç gün oldu. Nöbetçi abi, emir var, geçemezsin dedi. Emri kim veriyorsa onunla konuşmaya geldik. Altı kişiyiz, ben kaptanım.', sec: [
S('sicak', 'Emri ben veriyorum. Top bu akşam kapınızda.', 'Anlaşma tamam! Yanında iki top daha verseniz itiraz etmeyiz.', { halk: 4, para: -200 }, { duygu: 'mutlu' }),
S('sakin', 'Nöbetçiler de altı kişi. Bir maça ne dersiniz?', 'Bizi yenemezler. Hele botla hiç. Cumartesi dokuzda, erken yatsınlar.', { moral: 5, halk: 1, istih: -4 }, { duygu: 'gururlu', bayrak: 'mac' }),
S('sert', 'Nöbetçi haklı. O tel sizi korumak için orada.', 'Biliyoruz. Ama topu korumanıza gerek yok, o korkmuyor.', { halk: -1, moral: 1, destek: 1 })] },
{ id: 'ha_kitap', kisi: 'ogrenci k 16', yer: [O], konu: 'kitap', txt: 'Okul kütüphanesinden mevzilere kitap toplamak istiyoruz. Dört koli oldu. Müdür, polisiye göndermeyin, nöbette okurlar diyor. Ama en iyileri polisiye.', sec: [
S('sicak', 'Polisiyeleri gönderin. Son sayfayı okuyana ceza veririm.', 'Harika! İçlerine de not koyduk, katili yazan yok, söz.', { moral: 5, istih: -3 }, { duygu: 'mutlu' }),
S('sakin', 'Müdür haklı, şiir gönderin. Kısa kısa okurlar.', 'Şiir de var. İki koli. Kimse almıyordu, sevinirler.', { moral: 2, halk: 1, destek: -1 })] },
{ id: 'ha_hademe', kisi: 'isci e 59', yer: [O], konu: 'okul', txt: 'Okulun hademesiyim. Kazan dairesi otuz yıldır benim. Şimdi oraya battaniye, su, bisküvi yığdılar, sığınak oldu. İyi oldu da, kömürü nereye koyayım? Havalar da daha ısınmadı.', sec: [
S('sicak', 'Bahçeye bir ambar yaptırayım, yarın ustalar gelsin.', 'Yarın mı? Bizde dilekçe bile yarın gelmez. Sağ olun.', { halk: 3, para: -900 }, { duygu: 'mutlu' }),
S('sakin', 'Kömürü mevziye alalım, okulu ordu ısıtsın.', 'Ordunun kazanı bizimkinden iyi mi bakalım. Ayda bir gelir kontrol ederim.', { halk: 2, moral: -2 }),
S('durust', 'Önce çocuklar. Kömür biraz ıslansın.', 'Islak kömür tüter. Ama çocuk da öksürmesin. Naylon bulurum ben.', { halk: -1, destek: 1, moral: 1 })] },
{ id: 'ha_mazot', kisi: 'balikci e 43', yer: [P], konu: 'yakit', duygu: 'kizgin', txt: 'Mazotun hepsi orduya gidiyormuş. Gitsin. Ama tekne kürekle gitmiyor. Şehre ayda elli ton balık giriyor bu iskeleden, askerin tabağına da. Mazot yoksa balık da yok.', sec: [
S('sicak', 'Teknelere haftada iki depo mazot ayırıyorum.', 'İki depo yeter. Askerin payını ben kendim ayırırım, kılçıksız yerinden.', { halk: 4, moral: -2 }, { duygu: 'mutlu' }),
S('sakin', 'Mazot veririm, karşılığında balığın üçte biri kışlaya.', 'Dörtte bir. ... Üçte bir olsun, ama hamsi zamanı yeniden konuşuruz.', { moral: 4, halk: -1, istih: -1 }),
S('durust', 'Bu ay veremem. Uçaklar da yerde bekliyor.', 'Uçak yerde, tekne kıyıda. Güzel ülke olduk. Peki, ağ örelim bari.', { halk: -3, istih: 2, destek: 1 })] },
{ id: 'ha_parca', kisi: 'balikci e 36', yer: [P], tek: 1, kos: delik, agir: 2, konu: 'parca', txt: 'Ağa metal bir şey takıldı, kanadı var. Arkadaşlar hurdacıya verelim diyor, ben dokundurmadım. İskelede, brandanın altında. Kedi gelip üstüne oturdu, onu da kaldıramadım.', sec: [
S('sert', 'Kimse dokunmasın. Bizim uzmanlar on dakikada orada.', 'Kediyi de uzmanlar kaldırsın o zaman, bana tıslıyor.', { istih: 6, halk: -1 }),
S('sicak', 'Çok doğru yapmışsın. Ağının parasını da ben vereyim.', 'Ağ yırtık değil. ... Yani biraz yırtık. Tamam, yırtık.', { istih: 4, halk: 2, para: -900 }, { duygu: 'mutlu' }),
S('sakin', 'İskeleyi bir saat boşaltalım, tedbir olsun.', 'Bir saat balık sıcakta... Olur, olur. Can balıktan pahalı.', { istih: 3, halk: 1, destek: -1 })] },
{ id: 'ha_domates', kisi: 'ciftci e 50', yer: [P, M], konu: 'yol', txt: 'Harmanlı’daki seradan domates getiriyorum. Üç kontrol noktası, üçünde de kasaları indirttiler. Şehre geldiğimde domates değil, salça satıyordum.', sec: [
S('sicak', 'Bir kere bakılsın, mühür vurulsun, ötekiler geçirsin.', 'Mühürlü domates! Üstüne iki kat fiyat biçerim. Şaka, şaka.', { halk: 4, istih: -2 }, { duygu: 'mutlu' }),
S('sert', 'Kontroller sürecek. Geçen hafta bir kasadan telsiz çıktı.', 'Telsiz mi? Domatesin içinden mi? İyi, indirelim kasaları.', { istih: 4, halk: -2 }),
S('sakin', 'Salçayı da biz alalım. Kışlaya lazım.', 'Alın. Acısı da var, nöbette uyutmaz.', { halk: 1, moral: 1, para: -700 })] },
{ id: 'ha_supheli', kisi: 'esnaf k 58', yer: [P], tek: 1, konu: 'supheli', duygu: 'endiseli', txt: 'Bir adam iki gündür iskelede geziyor, elinde defter, gemilere bakıp yazıyor. Casus dedik. Yaklaşıp baktım, martı çiziyor. Ama ya martı bahaneyse?', sec: [
S('sakin', 'Biri gidip konuşsun, kibarca. Belki sadece martı seviyordur.', 'Ben giderim. Bir porsiyon midye götürürüm, yiyen konuşur.', { halk: 1, istih: 2, destek: -1 }, { duygu: 'mutlu' }),
S('sert', 'Bu akşam karargâha getirsinler, defterine bakayım.', 'Getirirler. Üzülürüm ama, iyi çiziyordu.', { istih: 5, halk: -3 }),
S('sicak', 'Gözün açık, sağ ol. Ama iskelede herkes bir şey yazar.', 'Doğru, ben de borç yazıyorum. Martıya haksızlık ettik galiba.', { halk: 3, istih: -1 })] },
{ id: 'ha_gemiler', kisi: 'balikci e 61', yer: [P], kos: SON('gemi'), agir: 4, konu: 'gemi', duygu: 'endiseli', txt: 'Ufukta gri gri duruyorlar. Balık bile yön değiştirdi, ağ boş geliyor. Tekneleri iskelede tutsam bombaya gider, koya çeksem mazot gider. Sen olsan ne yaparsın?', sec: [
S('sakin', 'Koya çekin. Mazotu benden.', 'Senden ha? O zaman bu akşam çekiyoruz, hepsini birbirine bağlayarak.', { halk: 3, para: -1500 }, { duygu: 'mutlu' }),
S('durust', 'İskelede bırakırsan söz veremem. Koya çek.', 'Söz verseydin inanmazdım zaten. Çekeriz.', { halk: 2, destek: -1 }),
S('sert', 'İki tekneyi iskelede bırak, limanı boş sanmasınlar.', 'Eskileri bırakırım. Biri zaten batsa sevineceğim, on yıldır tamir ediyorum.', { halk: -2, istih: 3, moral: 1 })] },
{ id: 'ha_liman', kisi: 'isci e 47', yer: [P, M], kos: Y('Liman'), agir: 5, konu: 'liman', txt: D => D.kazandi ? '{Dun} limanda vinçteydim. Siren çaldı, inene kadar yarısı bitmişti. Yukarıdan gördüm, denizin üstünde parlayıp sönüyorlardı. Vinç bugün yine çalışıyor, ben de.' : 'Vinçlerin ikisi yan yattı. Yirmi yıl o kabinde oturdum. Bugün aşağıdan baktım, ne kadar küçükmüş. Şimdi neyle boşaltacağız gemiyi?', sec: [
S('sicak', D => D.kazandi ? 'İnmek için ip merdiveni koyduruyorum kabine.' : 'İstihkâmın seyyar vinci yarın iskelede.', D => D.kazandi ? 'İp merdiven! Çocukken istemiştim, kısmet bugüneymiş.' : 'Küçüktür ama olsun. Ben kullanırım, kimseye vermeyin.', { halk: 4, para: -1100 }, { duygu: 'mutlu' }),
S('durust', '{Bugece} yine gelebilirler. Vardiyayı kısaltın.', 'Kısaltırız. Ama tahıl bekliyor, o da kısalmaz.', { halk: 2, destek: -2, istih: 1 }),
S('sert', 'Liman durursa cephe durur. İşi bırakmayın.', 'Bırakan yok. Bir bardak çay içelim dedik, o kadar.', { halk: -1, moral: 2, destek: 2 })] },
{ id: 'ha_midye', kisi: 'esnaf k 38', yer: [P], konu: 'pazar', duygu: 'mutlu', txt: 'Buyur komutan, midye taze, sabah çıktı. Para almam. Alırım aslında, ama senden alırsam öbür tezgâhlar bana bir hafta laf eder.', sec: [
S('sicak', 'Al parasını. Yirmi tane de nöbetçilere sar.', 'Yirmiyi sarıyorum. Limonu ayrı koydum, ıslanmasın.', { moral: 4, halk: 2, para: -300 }, { duygu: 'mutlu' }),
S('durust', 'Bir tane yerim. Tezgâha da herkes gibi sıraya girerim.', 'Sıra yok ki. Bak şimdi oldu, senin arkana dizildiler.', { halk: 3, istih: -1 })] },
{ id: 'ha_marti', kisi: 'yasli e 77', yer: [P], konu: 'marti', txt: 'Altmış yıldır buradayım. Martılar siren çalmadan kalkıyor, sonra hepsi mendireğe iniyor. Hepsinin yönü aynı. Bunu yazan yok bir yere. Ölürsem kaybolur diye söylüyorum.', sec: [
S('sicak', 'Yazıyorum. Adını da yanına koyuyorum.', 'Adımı koyma, martılarınkini koy. Onların adı yok ama bul bir şey.', { halk: 3, istih: 1, destek: -1 }, { duygu: 'gururlu' }),
S('sakin', 'Bizim telsizciye anlat, sesi oradan duyuyor belki.', 'Gelsin, çay da içeriz. Kulağı iyi olsun, martı fısıldar gibi kalkar.', { istih: 3, halk: -1, moral: -1 })] },
{ id: 'ha_buz', kisi: 'balikci k 45', yer: [P], konu: 'buz', txt: 'Buzhane geceleri susuyor, elektrik kesintisi. Sabaha balık gözünü kapatmış oluyor. Kokan balık satmam, satana da selam vermem. Buz bul bana komutan.', sec: [
S('sicak', 'Kışlanın buzhanesinden her sabah sana kasa yollarım.', 'Etin yanında durmasın yeter, balık koku alır. Bak nasıl güldüm, dişim göründü.', { halk: 4, moral: -2 }, { duygu: 'mutlu' }),
S('sakin', 'Buzhaneye geceleri iki saat elektrik verelim.', 'İki saat yeter, yeter ki kimse kapağı açmasın. Başında ben yatarım.', { halk: 2, istih: -2 }),
S('sert', 'Elektrik radarın. Balığı akşamdan satın.', 'Akşamdan satılan balığın hevesi kaçar. Olur, yarı fiyatına.', { halk: -2, istih: 2, moral: 1 })] },
{ id: 'ha_yumurta', kisi: 'ciftci k 63', yer: [P, H], konu: 'koy', txt: 'Bizim köyün üstünden her gece geçiyorlar. Tavuklar yumurtlamayı kesti. Bir tek horoz memnun, sirene cevap veriyor. Kimin sesi uzun, yarışıyorlar.', sec: [
S('sicak', 'Kümesi dere boyuna taşıyalım, iki er yardım etsin.', 'Tavuk taşımak füze taşımaktan zordur, uyarın çocukları.', { halk: 4, moral: -1 }, { duygu: 'mutlu' }),
S('sakin', 'Sireni köye daha uzak bir direğe alırım.', 'Horoz küser ama tavuklar sevinir. Tavuk daha çok.', { halk: 1, para: -500 }),
S('durust', 'Tavuğa çare bilmem. Zararını yaz, öderim.', 'Yazdım zaten, günü gününe. En alta horozu da yazdım, sus payı diye.', { halk: 2, para: -700, destek: 1 })] },
{ id: 'ha_sahil', kisi: 'ogretmen e 57', yer: [P, M], kos: D => D.gerilim < 38, agir: 2, konu: 'baris', txt: 'Karşı kıyının radyosunu dinlerim, eskiden dil öğretirdim. İki gündür marş çalmıyorlar, şarkı çalıyorlar. Eski bir şarkı, bizde de sözleri var. Belki de bir şey değildir.', sec: [
S('sicak', 'Belki de bir şeydir. Dinlemeye devam et, bana da anlat.', 'Bu akşam da dinlerim. Şarkıyı yazayım mı size? Kısadır.', { istih: 3, gerilim: -3, destek: -2 }, { duygu: 'mutlu' }),
S('durust', 'Şarkıya güvenip nöbeti gevşetemem.', 'Gevşetmeyin. Ben de kapıyı kilitliyorum hâlâ. Ama camı araladım.', { moral: 2, istih: 1, gerilim: 1 }),
S('sert', 'Düşmanın radyosu dinlenmez.', 'Ben düşmanı değil, dilini dinliyorum. Ama peki, kısarım.', { destek: 3, halk: -2 })] },
{ id: 'ha_satis', kisi: 'esnaf e 45', yer: [M, P], konu: 'firsat', txt: 'Bizim çocuk miğfer satmaya başladı. Plastik, oyuncakçıdan alıp yeşile boyuyor. Kapış kapış. Ben bunun yanlış olduğunu biliyorum da, evde tek kazanan o.', sec: [
S('sert', 'Bu akşam toplasın hepsini. Biri ona güvenip yaralanır.', 'Haklısınız. Ben de geceleri bunu düşünüyordum. Söylerim.', { halk: -1, destek: 2, para: -200 }),
S('sicak', 'Oğlan bize gelsin. Boyayı iyi sürüyorsa iş var.', 'Süper sürer! Yani... evet. Yarın sabah kapınızda.', { halk: 3, para: -600, moral: 1 }, { duygu: 'mutlu' }),
S('sakin', 'Üstüne oyuncak yazsın, çocuklara satsın.', 'Yazarız. Büyükler almaz o zaman ama vicdan rahat eder.', { halk: 1, moral: -1 })] },
{ id: 'ha_son', kisi: 'yasli k 78', yer: [M, SG, P, O, H], kos: D => D.bitti > 10 && savas(D), agir: 3, tek: 1, konu: 'son', txt: 'Bir savaşın sonuna benziyor bu. Çocukluğumda da böyle olmuştu, önce insanlar kapı boyamaya başladı. Dün üç kapı gördüm, yeşil, mavi, sarı. Siz de bir şey boyayın komutan.', sec: [
S('sicak', 'Karargâhın kapısı gri. Ne renk olsun?', 'Sarı. Gelen yüzünü asamasın.', { halk: 4, para: -100, moral: 1, istih: -1 }, { bayrak: 'sariKapi', duygu: 'mutlu' }),
S('durust', 'Daha bitmedi. Boyayı hazır tutun ama.', 'Kapağı kapalı dursun, kurumaz. Beklemeyi bilirim ben.', { halk: -1, istih: 2, moral: 1 })] }
);
OLAY.basin.push(
{ id: 'ba_canli1', kisi: 'g_cem', tek: 1, agir: 2, konu: 'yayin', konuAd: 'Canlı yayın', txt: 'Komutanım, bataryanızın ateşini canlı verdik. İzlenme rekoru kırıldı, telefonlar kilitlendi. {Bugece} aynı noktadan yine yayındayız. Bir itirazınız var mı?', sec: [
S('sert', 'Var. O görüntüden yerimizi çıkarırlar. Yayın yok.', 'En iyi kareyi çöpe atıyorum o zaman. Peki. Ama yayında kimin istemediğini söylerim.', { halk: -3, istih: 5 }, { sonra: 'ba_canli2a', gun: 2, duygu: 'kizgin' }),
S('sakin', 'Yarım saat gecikmeli verin, arka planı da karartın.', 'Yarım saat televizyonda bir ömür. Ama yaparım, sözüm söz.', { halk: 1, istih: 1, destek: -1 }, { bayrak: 'gecikmeli', sonra: 'ba_canli2a', gun: 2 }),
S('sicak', 'Verin. Halk kimin nöbet tuttuğunu görsün.', 'İşte bu! Işığı da ayarlarım, kahraman gibi çıkarsınız.', { halk: 5, moral: 2, istih: -5, gerilim: 1 }, { sonra: 'ba_canli2b', gun: 2, duygu: 'mutlu' })] },
{ id: 'ba_canli2a', kisi: 'g_cem', zincir: 1, konu: 'yayin', konuAd: 'Canlı yayın', txt: 'Dediğinize uyduk, rakip kanal uymadı. İki gündür izlenme onlarda, patron da kapımda. Karşılığında bir şey istiyorum. Mürettebatla on dakika, yüzleri görünmeden.', sec: [
S('sicak', 'Hak ettiniz. On dakika, sorular da serbest.', 'On dakikaya bir gece sığar. Söz, kimsenin sesini bile titretmem.', { halk: 3, moral: 3, istih: -3 }, { bayrak: 'rop', duygu: 'mutlu' }),
S('sakin', 'Mürettebat olmaz. Benimle on dakika olur.', 'Sizi herkes gördü zaten. ... Peki, ama ceketi çıkarın, insan gibi konuşalım.', { halk: 2, destek: -2 }),
S('durust', 'Olmaz. Kurala uymak pazarlık konusu değil.', 'Doğru. Bunu patrona siz söyleseniz keşke.', { halk: -2, istih: 2, moral: 1 }, { duygu: 'yorgun' })] },
{ id: 'ba_canli2b', kisi: 'g_cem', zincir: 1, konu: 'yayin', konuAd: 'Canlı yayın', duygu: 'endiseli', txt: 'Karşı tarafın kanalı bizim görüntüyü yayınladı. Bataryayı ok işaretiyle göstermişler. Bunu kendi kanalımda ben söyleyeceğim bu akşam. Önce sizin yüzünüze söylemek istedim.', sec: [
S('durust', 'İzni ben verdim. Hata ikimizin, birlikte söyleyelim.', 'Beklemiyordum doğrusu. Yan yana duralım o zaman, tek kamera.', { halk: 4, destek: -4, istih: 1 }),
S('sakin', 'Batarya çoktan yer değiştirdi. Ama bu son olsun.', 'Oh... Son olsun. Kamerayı bundan sonra göğe çeviririm, yere değil.', { istih: 2, moral: -3, halk: -1 }),
S('sert', 'Bu sizin sorumluluğunuz. Yayın iznini kaldırıyorum.', 'İzni siz verdiniz ama. Neyse, bugün tartışacak yüzüm yok.', { halk: -3, istih: 5 }, { duygu: 'uzgun' })] },
{ id: 'ba_hesap1', kisi: 'g_suna', tek: 1, agir: 2, konu: 'para', konuAd: 'Savunmanın hesabı', txt: 'Bir önleyici füzenin fiyatı bir mahallenin yıllık ekmek parası. Bunu yanlış bulmuyorum. Ama kimin neyi, kaça aldığını görmek istiyorum. Hesapları açar mısınız?', sec: [
S('durust', 'Açarım. Yer ve sayı hariç, bütün faturalar.', 'Yarın sabah dokuzda hesap makinemle geliyorum. Kahve ben getiririm.', { halk: 4, destek: -4 }, { bayrak: 'hesapAcik', sonra: 'ba_hesap2a', gun: 2, duygu: 'mutlu' }),
S('sakin', 'Savaş bitince hepsi açılacak. Şimdi vakit yok.', 'Savaş bitince faturalar da kaybolur, bunu gördüm. Not aldım.', { halk: -3, destek: 4 }, { sonra: 'ba_hesap2b', gun: 3 }),
S('sert', 'Kaç füzemiz kaldığını düşmana mı yazacaksınız?', 'Kaç tane olduğunu sormadım. Kaç para olduğunu sordum. İkisi farklı cümle.', { halk: -3, istih: 3, moral: 1 }, { sonra: 'ba_hesap2b', gun: 3, duygu: 'kizgin' })] },
{ id: 'ba_hesap2a', kisi: 'g_suna', zincir: 1, konu: 'para', konuAd: 'Aynı fatura', txt: 'İki gün faturalarınıza baktım. Çoğu düzgün, iki yerde kahkaha attım. Ama vinç yedek parçası iki kere ödenmiş. Aynı numara, aynı gün. Yazmadan önce size soruyorum.', sec: [
S('durust', 'Yazın. Parayı da bugün geri istiyorum.', 'Yarınki başlık, karargâh hatasını buldu olur. Siz mi buldunuz, ben mi, orasını karıştırmam.', { halk: 3, para: 3000, destek: -3 }, { bayrak: 'faturaCozuldu', duygu: 'mutlu' }),
S('sakin', 'İki gün verin. Yanlışlıksa düzelir, hırsızlıksa yakalanır.', 'İki gün. Üçüncü gün yazıyorum, bulsanız da bulmasanız da.', { para: 3000, halk: -1, istih: 1, moral: -1 }, { bayrak: 'faturaCozuldu' }),
S('sert', 'Yazmayın. Askerin morali bozulur.', 'Askerin morali çalınan vinçle bozulur, yazılan vinçle değil.', { halk: -5, destek: 4, moral: 1 }, { duygu: 'kizgin' })] },
{ id: 'ba_hesap2b', kisi: 'g_suna', zincir: 1, konu: 'para', konuAd: 'Aynı fatura', txt: 'Bana hesap yok demiştiniz. Ben de firmaya gittim. Vinç yedek parçası size iki kere satılmış, belgesi burada. Haberi yazdım, yarın çıkıyor. Bir cümle söylemek ister misiniz?', sec: [
S('durust', 'Evet. Suna Hanım haklıydı, ben yanıldım.', 'Başlığa koyarsam kimse inanmaz. Metnin içine koyarım.', { halk: 3, para: 2000, destek: -4 }, { bayrak: 'faturaCozuldu', duygu: 'mutlu' }),
S('sakin', 'Firmadan paranın tamamını geri alıyoruz.', 'Rakamı da söyleyin. ... Tamam, küsuratıyla yazdım.', { para: 3000, halk: -1, destek: -2 }, { bayrak: 'faturaCozuldu' }),
S('sert', 'Belgeyi nereden aldınız?', 'Kaynağımı söylemem. Siz de rampalarınızın yerini söylemiyorsunuz.', { istih: 3, halk: -4 }, { duygu: 'kizgin' })] },
{ id: 'ba_macide1', kisi: 'g_macide', tek: 1, agir: 2, konu: 'mevzi', konuAd: 'Bataryada bir gece', txt: 'Bir isteğim var. Kırk yıldır savaşı masadan yazıyorum. Bir geceyi bataryada geçireyim. Fotoğraf yok, isim yok. Yaşım altmış iki, taşınacak bir çantam var, onu da ben taşırım.', sec: [
S('sicak', 'Bu akşam sizi aldırıyorum. Kalın giyinin.', 'Kalın giyinirim. Oğluma söylemeyin, gece bulmaca çözüyorum sanıyor.', { halk: 3, moral: 2, istih: -3 }, { bayrak: 'macideGece', sonra: 'ba_macide2', gun: 2, duygu: 'mutlu' }),
S('sakin', 'Gündüz gelin, gece olmaz. Çayı biz koyarız.', 'Gündüz herkes cesurdur komutan. Çayınızı içerim o hâlde.', { halk: -1, moral: 1, destek: 1 }),
S('sert', 'Sivilin mevzide işi yok. Sizi koruyamam.', 'Beni korumanızı istemedim. Görmek istedim. Farkını siz de bilirsiniz.', { halk: -2, istih: 3, destek: 1 }, { duygu: 'uzgun' })] },
{ id: 'ba_macide2', kisi: 'g_macide', zincir: 1, konu: 'mevzi', konuAd: 'Bataryada bir gece', txt: 'Yazıyı bitirdim. İçinde bir cümle var, onu size okuyacağım. “En genci on dokuz yaşındaydı, ateş emrinden sonra elini cebine sakladı, titriyordu.” Bunu basayım mı?', sec: [
S('durust', 'Basın. Eli titreyenin yerinde durduğunu da yazın.', 'Son cümlem oydu zaten. Demek ikimiz de aynı yere bakmışız.', { halk: 4, moral: 2, destek: -3 }, { bayrak: 'macideYazi', duygu: 'gururlu' }),
S('sakin', 'Önce çocuğa sorun. O tamam derse basın.', 'Sordum. Yazın ama annem okumasın, dedi. Kırk yıldır aynı cevap.', { moral: 4, halk: 1, destek: -1, istih: -1 }, { bayrak: 'macideYazi' }),
S('sert', 'Çıkarın onu. Karşı taraf da okuyor.', 'Çıkarırım. Yazı yarım kalır ama siz de yarım uyursunuz artık.', { halk: -3, istih: 2, moral: 2 })] },
{ id: 'ba_foto1', kisi: 'g_nazli', tek: 1, agir: 2, konu: 'foto', konuAd: 'Bir fotoğraf', txt: 'Sığınakta bir fotoğraf çektim. Yaşlı bir kadın yeşil koltukta uyuyor, iki er nöbet tutar gibi yanında duruyor. Kadının ağzı açık. Çok güzel. Basayım mı?', sec: [
S('sicak', 'Basın. Bu şehri bundan iyi kimse anlatamaz.', 'Tamam.', { halk: 4, moral: 1, istih: -1 }, { bayrak: 'foto', sonra: 'ha_foto2', gun: 1, duygu: 'mutlu' }),
S('sakin', 'Önce kadına sorun. Ağzı açık olanı kimse istemez.', 'Sordum. “Dişlerim takılıysa olur” dedi. Takılıymış.', { halk: 2, destek: -1 }, { bayrak: 'foto', sonra: 'ha_foto2', gun: 1 }),
S('sert', 'Erlerin yüzü görünüyorsa olmaz.', 'Görünmüyor. Yalnız elleri var, koltuğun kenarında. Anladım, basmam.', { istih: 3, halk: -2, moral: 1 }, { duygu: 'uzgun' })] },
{ id: 'ba_ines1', kisi: 'g_ines', tek: 1, agir: 2, kos: D => oldu(D) && D.gun > 2, konu: 'karsi', konuAd: 'Karşıdan bir mektup', txt: 'Sınırın öte yanındaki bir öğretmenden mektup aldım. Orada da pencereleri bantlıyorlarmış. Size bir soru göndermiş. Bizden korkuyor musunuz, diye soruyor. Ne yazayım?', sec: [
S('durust', 'Yazın. Füzelerinden evet, kendisinden hayır.', 'Olduğu gibi çevireceğim. Kısa cümleyi çevirirken insanın eli titremiyor.', { gerilim: -4, halk: 2, destek: -3 }, { bayrak: 'karsiMektup', sonra: 'ba_ines2', gun: 3, duygu: 'mutlu' }),
S('sicak', 'Okulumuzdan bir çocuk cevap versin. En doğrusu o olur.', 'Öğretmene söylerim, o da kendi sınıfına okur. İki sınıf aynı yaşta.', { gerilim: -3, halk: 3, istih: -2, destek: -1 }, { bayrak: 'karsiMektup', sonra: 'ba_ines2', gun: 3, duygu: 'mutlu' }),
S('sert', 'Kendi ordusuna sorsun. Bu savaşı biz başlatmadık.', 'Yazarım. Kırılır belki ama anlar. Onun da evinde bir oğlu var.', { destek: 3, moral: 2, gerilim: 3 })] },
{ id: 'ba_ines2', kisi: 'g_ines', zincir: 1, konu: 'karsi', konuAd: 'Karşıdan bir mektup', txt: 'Cevabınız karşı tarafta bir gazetede çıktı, küçük, iç sayfada. Ertesi gün o öğretmenin okuluna yüz mektup gelmiş. Hükûmetleri rahatsız olmuş. Sizinki de olmuş galiba?', sec: [
S('durust', 'Oldu, telefon da geldi. Yine olsa yine cevap verirdim.', 'İki tarafta da yayımlatacağım. Bakalım hangisi önce kesecek.', { gerilim: -6, destek: -5, halk: 2 }, { bayrak: 'yuzMektup' }),
S('sakin', 'Mektup insanların işi. Ben işimi yapıyorum.', 'Peki. Mektupları ben taşırım o zaman, çantam boş zaten.', { gerilim: -4, halk: -1, destek: -1 }, { bayrak: 'yuzMektup' }),
S('sert', 'Yüz mektup iyi. Bir de yüz füze eksilsin, sonra konuşalım.', 'Haklı bir şart. Ama orada yarın başlık olur bu.', { moral: 2, destek: 3, gerilim: 2 })] },
{ id: 'ba_sifir', kisi: 'g_cem', kos: temiz, agir: 3, konu: 'gece', txt: 'Komutanım, {dun} sıfır isabet! Bütün ekranlarda bu var. Şimdi herkes bunu her gece bekleyecek. Bu sözü verir misiniz, canlı yayındayız?', sec: [
S('durust', 'Veremem. Her gece sıfır olmaz. Herkes yine insin sığınağa.', 'Seyirci başka cevap bekliyordu. Neyse, en azından sığınağa inerler.', { halk: 2, moral: 1, destek: -1 }),
S('sicak', 'Sözü ben değil, o ekipler verdi. Dün de tuttular.', 'Güzel cümle. Akşam bir daha döndürürüz.', { moral: 5, halk: 1, istih: -1, destek: -1 }, { duygu: 'mutlu' }),
S('sert', 'Evet. {Bugece} de geçemeyecekler.', 'Kayıtta! Yarın bu saatte aynı kareyi açarız yanına.', { halk: 2, moral: 2, gerilim: 3, destek: 1 }, { duygu: 'mutlu' })] },
{ id: 'ba_gecenler', kisi: 'g_macide', kos: D => w(D) && D.gecen > 0, agir: 3, konu: 'gece', txt: 'Bildirinizin ilk satırında düşürülen {vur} hedef var, büyük harfle. Geçenlerin sayısı en altta, küçük harfle. {gecen}. Neden en altta?', sec: [
S('durust', 'Haklısınız. Yarın ilk satırda yan yana olacaklar.', 'Yarın bakarım. Bunu diyen üçüncü kişisiniz.', { halk: 4, destek: -4 }),
S('sakin', 'Küçük harf, ama orada. Saklamadık.', 'Saklamadınız. Göstermediniz de. İkisinin arası benim mesleğim.', { halk: -1, destek: 2 }),
S('sicak', 'Her birinin düştüğü yeri ezberledim. Size okuyayım mı?', 'Okuyun. ... Yeter. Sayıyı yukarı ben alırım.', { halk: 3, moral: -2, destek: -1 })] },
{ id: 'ba_delindi', kisi: 'g_rauf', kos: cok, agir: 3, konu: 'taktik', txt: 'Ben de o masada oturdum komutan. {Dun} {gecen} isabet aldınız. Bizim zamanımızda bunun adı başarısızlıktı. Bataryaları az mı koydunuz, yoksa yanlış yere mi?', sec: [
S('durust', 'İkisi de biraz. {Bugece} yerleri değişiyor.', 'Böyle diyen subay iyi subaydır. Demeyenler emekli olup hatırat yazdı.', { halk: 2, moral: -2, destek: 1, istih: 1 }, { duygu: 'gururlu' }),
S('sert', 'Sizin zamanınızda bir gecede bu kadarı gelmiyordu.', 'Gelmiyordu, doğru. Yine de oturup saydık her birini.', { moral: 3, halk: -2 }, { duygu: 'kizgin' }),
S('sicak', 'Bu akşam karargâha gelin, haritaya birlikte bakalım.', 'Ben mi? Kravat takarım. Saat kaçta?', { istih: 3, halk: 1, destek: -2 }, { bayrak: 'raufMasa', duygu: 'mutlu' })] },
{ id: 'ba_kayip', kisi: 'g_ilgin', kos: kayb, agir: 5, konu: 'yenilgi', txt: 'Sokakta tek soru var, lafı dolandırmayacağım. {Yer} niye tutulamadı ve {bugece} de aynısı olursa kim gidecek, siz mi, biz mi?', duygu: 'kizgin', sec: [
S('durust', 'Yetişemedik. Hesabı benden sorun, gerekirse ben giderim.', 'Tamam. Kime soracağımızı bilmek de bir şey. Teşekkür ederim, ciddiyim.', { halk: 4, destek: -4, moral: 1 }),
S('sakin', 'Üç şey ters gitti. Üçünü de bugün düzeltiyoruz.', 'Üçünü sayar mısınız? ... Tamam, ikisini yazarım, üçüncüsü gizli galiba.', { halk: 1, istih: -2, moral: 2 }),
S('sert', 'Kimse gitmiyor. Ne siz, ne biz.', 'Güzel laf. Yarın duvarda görürüz. Yine de soru orada duruyor.', { moral: 4, halk: -1, gerilim: 1 })] },
{ id: 'ba_kayip2', kisi: 'g_macide', kos: kayb, agir: 4, konu: 'gece', duygu: 'uzgun', txt: 'Bu sabah {yerden} geliyorum. Bir işçi enkazın önünde sandalyeye oturmuş, anahtarlığına bakıyordu. Anahtar var, kapı yok. Ona ne diyeceksiniz komutan?', sec: [
S('sicak', 'Bir şey demem. Yanına oturur, sonra kapıyı yaparız.', 'Yerini tarif edeyim. Sandalyeyi iki tane isteyin.', { halk: 5, para: -1200, destek: -1 }),
S('durust', 'Özür dilerim derim. Başka sözüm yok bugün.', 'Bugünlük yeter o. Yarın başka bir şey de isterler.', { halk: 3, moral: -2 }),
S('sakin', 'Anahtarı saklasın. Yeni kapıya aynı kilidi takacağız.', 'Aynı kilit. Söylerim. Hoşuna gider belki.', { halk: 2, para: -800, destek: 1, moral: -1 })] },
{ id: 'ba_yarali', kisi: 'g_ilgin', kos: D => D.yarali > 5, agir: 3, konu: 'yarali', txt: '{yarali} yaralı var, çoğu sığınağa geç kalmış. Bize yazan bir kadın, siren çaldığını sabah komşudan öğrendim diyor. Siren mi az, halk mı umursamıyor?', sec: [
S('durust', 'Siren az. Kabahat halkta değil bizde.', 'Büyük yazıyorum bunu. Yarın da kaç siren takıldı diye soracağım.', { halk: 4, destek: -3, para: -800 }),
S('sakin', 'İkisi de. Muhtarlarla her sokağı tek tek geziyoruz.', 'Muhtarımız altıncı katta oturuyor, asansör yok. Kolay gelsin.', { halk: 1, moral: -1, destek: 1 }),
S('sert', 'Siren çalınca inilir. Bunu her gün söyleyeceğim.', 'Söyleyin. Uyuyan kadın yine duymayacak.', { halk: -3, destek: 3, moral: 1 })] },
{ id: 'ba_ilk', kisi: 'g_macide', kos: D => D.bitti === 1 && w(D), agir: 6, tek: 1, konu: 'tanisma', txt: 'Hoş geldiniz komutan. Bu kürsüde sizden önce üç kişi durdu. Biri çok konuştu, biri hiç konuşmadı, biri de yalan söyledi. Siz hangisi olacaksınız, baştan bilelim.', sec: [
S('durust', 'Az konuşacağım. Söylediğim doğru olacak.', 'Tarih atıp çerçeveletiyorum bu cümleyi. Lazım olursa çıkarırım.', { halk: 3, destek: -1 }),
S('sicak', 'Bilmediğimi de söyleyeceğim. Bugün çok şey bilmiyorum.', 'Dördüncü çeşit. Bunu daha önce görmemiştim.', { halk: 5, destek: -3 }),
S('sakin', 'Önce gece rahat uyuyun, sonra karar verirsiniz.', 'Uykumla ilgilenen ilk komutan da siz oldunuz. Peki, bakalım.', { halk: -1, moral: 2 })] },
{ id: 'ba_yorgun', kisi: 'g_nazli', kos: D => D.moral < 48, agir: 3, konu: 'ekip', txt: 'Mevzide bir fotoğraf çektim, göstermeyeceğim. Çocuk ayakta uyuyordu, eli çay bardağında. Çay buz tutmuş. Sorum yok bugün. Görün istedim.', sec: [
S('sicak', 'Bugün o ekip dinleniyor. Kendim gidip söyleyeceğim.', 'Sol baştaki. Kahverengi atkılı.', { moral: 6, istih: -3 }),
S('durust', 'Biliyorum. Yerlerine koyacak adamım yok.', '... Fotoğrafı size bırakayım. Bende durmasın.', { moral: -1, halk: 2, destek: 2 }, { duygu: 'uzgun' }),
S('sakin', 'Çayı sıcak götürecek birini bulalım en azından.', 'Ben götürürüm. Termosum var.', { moral: 4, para: -300 })] },
{ id: 'ba_arac', kisi: 'g_rauf', kos: D => D.kayip > 0, agir: 3, konu: 'arac', txt: 'Bir araç kaybetmişsiniz. Bildiride yalnız “hasar” yazıyor. Kaybın adı kayıptır, biz böyle öğrendik. Yerine ne koyacaksınız, onu da soruyorum.', sec: [
S('durust', 'Doğrusu kayıp. Mürettebat sağ, araç gitti.', 'Mürettebat sağsa gerisi demirdir. Bir dahaki sefere önce onu yazın.', { halk: 3, moral: 1, destek: -3 }),
S('sakin', 'Yerine ne koyduğumuzu {bugece} karşı taraf görecek.', 'Hah! Beğendim. Tırnak içinde yazıyorum.', { moral: 3, gerilim: 2, halk: -1 }, { duygu: 'gururlu' }),
S('sert', 'Kelimeye değil göğe bakın Rauf Bey.', 'Ben ikisine de bakarım. Boynum yüzbaşılıktan beri bundan tutuk.', { moral: 2, halk: -2 }, { duygu: 'kizgin' })] },
{ id: 'ba_neden', kisi: 'g_cem', kos: D => oldu(D) && D.karsilik === 0 && D.gun > 3, agir: 2, konu: 'karsilik', txt: 'Üç kanalda aynı alt yazı, “Neden susuyoruz?” {Dun} de karşılık yok. Rampalar dolu, biliyoruz. Komutanım, neyi bekliyorsunuz?', sec: [
S('sakin', 'Doğru yeri. Boş araziye atılan füze sadece gürültüdür.', 'Alt yazıyı değiştiririm, “Doğru yeri bekliyoruz.” Sığar.', { halk: -1, destek: 2, gerilim: 1 }),
S('sert', 'Çok beklemeyeceksiniz.', 'Üç kelime. Bütün gün döndürürüz, farkındasınız değil mi?', { halk: 1, moral: 2, gerilim: 5 }, { duygu: 'mutlu' }),
S('durust', 'Susmuyoruz. Her gece göğü tutuyoruz, işimiz bu.', 'Seyirci patlama ister ama. Siz bilirsiniz, sizi olduğu gibi veriyorum.', { halk: -1, gerilim: -4, moral: 1 })] },
{ id: 'ba_neyivurdunuz', kisi: 'g_ines', kos: D => D.karsilik > 0 && D.sivil === 0, agir: 3, konu: 'karsilik', txt: 'Karşı taraf, vurduğunuz yerin yakınında köyler olduğunu söylüyor. Siz askerî hedef diyorsunuz. İkisi de doğru olabilir. O köylerden haberiniz var mı?', sec: [
S('durust', 'Var. Haritada işaretli, füzeyi ona göre attık.', 'O haritayı görmek isterdim. Göstermeyeceksiniz, biliyorum. Yazdım.', { halk: 1, gerilim: -3, istih: -2, destek: 1 }),
S('sert', 'Füze rampasını köyün dibine biz koymadık.', 'Doğru. Köylüler de koymadı. İkisini yan yana yazarım.', { moral: 2, destek: 3, gerilim: 3 }),
S('sakin', 'Bir evin camı kırıldıysa bilmek isterim. Yazın bana.', 'Yazarım. Bu cümleyi karşı tarafta da okuyacaklar.', { gerilim: -4, halk: -1, destek: -3 })] },
{ id: 'ba_sivil', kisi: 'g_ines', kos: D => D.sivil > 0, agir: 8, konu: 'sivil', duygu: 'uzgun', txt: 'Bir füzeniz evlerin arasına düştü. Elimde bir sokağın fotoğrafı var, çamaşırlar hâlâ ipte. Soru sormayacağım. Konuşmanızı bekleyeceğim.', sec: [
S('durust', 'Bizim füzemizdi. Emri ben verdim. Özür dilerim.', 'Teşekkür ederim. Bunu tek kelime değiştirmeden çevireceğim.', { gerilim: -8, halk: 2, destek: -6, moral: -2 }, { bayrak: 'ozur' }),
S('sakin', 'Araştırma başladı. Sonucu burada, bu kürsüde okuyacağım.', 'O gün en önde oturacağım. Fotoğraf da yanımda olacak.', { gerilim: -2, halk: -2, destek: 1 }),
S('sert', 'Savaşta hata olur. Onlar bunu her gece bilerek yapıyor.', 'Bu cümlenin ikinci yarısı doğru. Birincisi kimseye yetmeyecek.', { halk: -4, moral: 3, destek: 2, gerilim: 5 })] },
{ id: 'ba_iha', kisi: 'g_suna', kos: T('iha'), agir: 2, konu: 'para', txt: 'Gelen uçak bir motosiklet fiyatına. Onu düşüren füze bir apartman fiyatına. Karşı taraf sizi yenmeye mi çalışıyor, yoksa batırmaya mı?', sec: [
S('durust', 'İkisini de. O yüzden önce topla vuruyoruz.', 'Topun mermisi kaç para? ... Bu iyiymiş. Tabloma koyarım.', { halk: 3, istih: -2, destek: 1 }),
S('sicak', 'Gittiği yerde bir apartman vardı. Hesap ortada.', 'Bu hesapta ben de susarım. Yine de fişleri saklayın.', { halk: 3, destek: -2 }),
S('sakin', 'Lazer de deniyoruz. Elektrik mermiden ucuz.', 'Elektrik ucuz mu? Siz son zamanda fatura görmediniz galiba.', { halk: 1, istih: -1, moral: 1, para: -300 }, { duygu: 'mutlu' })] },
{ id: 'ba_seyir', kisi: 'g_tahir', kos: T('seyir'), agir: 2, konu: 'saldiri', txt: 'Bizim vadiden geçti füze, komutan. Ahırın üstünden. Dinleyicim aradı, plakasını okuyacaktım dedi. Bunca radar varken onu niye önce bir çoban görüyor?', sec: [
S('durust', 'Radar dağın arkasını görmez. Çoban görür.', 'Yayında aynen böyle söylerim. Çobanların havası bir ay sönmez.', { halk: 3, istih: -1, destek: -1 }, { duygu: 'mutlu' }),
S('sicak', 'Dinleyicine bir numara vereyim. Bir dahakine bizi arasın.', 'Arar. Yalnız önce hâl hatır sorar, hatta tarlayı da anlatır.', { istih: 4, halk: 2, gerilim: 1, para: -300 }),
S('sakin', 'O vadiye bugün küçük bir batarya kuruyoruz.', 'Ahırdan uzak kursunlar. Hayvan sütten kesiliyor.', { halk: 2, moral: -2 })] },
{ id: 'ba_balistik', kisi: 'g_rauf', kos: T('balistik'), agir: 2, konu: 'saldiri', txt: 'Balistikte karar otuz saniyede verilir. {Dun} o düğmenin başında kim vardı? İsim istemiyorum. Yaşını söyleyin, yeter.', sec: [
S('durust', 'Yirmi üç. Nefesini tuttuğunu telsizden duydum.', 'Yirmi üç. ... Ben otuz birdim, ben de tutmuştum.', { halk: 3, moral: 2, istih: -2 }),
S('sicak', 'Yaşı küçük, eli sağlam. Adını savaş bitince söyleyeceğim.', 'O gün ilk soruyu ben soracağım. Sizden söz aldım.', { moral: 4, halk: 1, destek: -1 }, { duygu: 'gururlu' }),
S('sakin', 'Karar tek kişinin değil. Üç kişi bakıyor, biri basıyor.', 'Doğrusu budur. Ama basan eve yalnız gider, onu da bilin.', { halk: -1, moral: 2, destek: 1, istih: -1 })] },
{ id: 'ba_hava', kisi: 'g_cem', kos: T('hava'), agir: 2, konu: 'saldiri', txt: '{Dun} tepemizde uçaklar vardı, bütün şehir kafasını kaldırıp baktı. Çekim müthiş. Bizimkiler niye havalanmadı, seyirci bunu soruyor.', sec: [
S('sakin', 'Aynı gökte iki tarafın uçağı olunca füze kararsız kalır.', 'Ha, bizimkini vurmamak için! Animasyonla anlatırız, çocuklar da anlar.', { halk: 2, istih: -2 }),
S('sert', 'Seyirci kafasını kaldırmasın, aşağı insin.', 'Yayında tam bunu söyledim, on bin kişi bana kızdı. Şimdi size kızarlar.', { halk: -2, destek: 2, moral: 1 }),
S('durust', 'Pilotlarımızı gerçekten lazım olacağı güne saklıyorum.', 'O gün önceden haber verir misiniz? ... Sormam lazımdı.', { halk: 1, moral: 1, gerilim: 1, istih: 1 })] },
{ id: 'ba_gurultu', kisi: 'g_ilgin', kos: T('hava', 'arh'), konu: 'telefon', txt: '{Dun} yirmi dakika boyunca kimsenin telefonu çekmedi. Biri siz kapattınız diyor, biri düşman. İki teori de çok paylaşılıyor. Hangisini sileyim?', sec: [
S('durust', 'Düşman karıştırdı. Biz de o arada biraz körleştik.', 'Körleştik mi? Off, yazınca kötü duruyor. Yanına “düzeldi” koyuyorum.', { halk: 3, istih: -3 }),
S('sakin', 'Birini silin. Hangisi olduğunu savaştan sonra söylerim.', 'Yani ikisini de tutuyorum. Tıklanma için teşekkürler.', { halk: -1, istih: 3 }, { duygu: 'mutlu' })] },
{ id: 'ba_gemi', kisi: 'g_tahir', kos: T('gemi'), agir: 2, konu: 'saldiri', txt: 'Sarnıç’ta sahile inen yok artık. Ufka bakıyorlar, bir gölge görseler telefona sarılıyorlar. Yarısı bulut çıkıyor. İnsanlara bulutla gemiyi nasıl anlatayım?', sec: [
S('sicak', 'Arasınlar. Yüz bulut için kızmam, bir gemi yeter.', 'O zaman santrale bir sandalye daha koyun. Bizimkiler bulutu sever.', { halk: 3, istih: 2, para: -700 }, { duygu: 'mutlu' }),
S('sakin', 'Bulut yavaş gider, dağılır. Gemi dağılmaz.', 'Bu akşam okurum. Şiir gibi oldu, altına müzik koyarım.', { halk: 1, istih: 1, destek: -1 }),
S('durust', 'Geminin füzesi geminin göründüğü yerden gelmez zaten.', 'Yok, bunu okumayayım. Bir gece de uyusunlar.', { istih: 2, halk: -2, moral: 1 })] },
{ id: 'ba_doygun', kisi: 'g_macide', kos: T('doygun'), agir: 3, konu: 'saldiri', txt: '{Dun} sayamadım komutan. Pencerede oturup saymaya karar vermiştim, yirmide bıraktım. Her yönden geliyordu. Hangisine ateş edeceğinize nasıl karar veriyorsunuz?', sec: [
S('durust', 'En az vakti kalana. Ötekine bazen yetişemiyoruz.', 'Hastanede de böyle seçerler. O kapıda da beklemiştim bir kere.', { halk: 3, moral: -1, destek: 1 }),
S('sert', 'Siren çalarken pencerede oturmayın Macide Hanım.', 'Biri sayacak. Siz atıyorsunuz, ben sayıyorum. İkimiz de pencereden bakıyoruz.', { halk: -1, moral: 1 }),
S('sicak', 'Ben de yirmide bırakırım. Kalanını ekip sayıyor.', 'İyi ki varlar o zaman. İkimizin yirmisi yetmezdi.', { moral: 4, destek: -2, halk: 1 })] },
{ id: 'ba_santral', kisi: 'g_ilgin', kos: Y('Ilıca Santrali'), agir: 3, konu: 'yer', txt: 'Günlerdir elektrik üç saat var, beş saat yok. Asansörde kalan bir dede bize oradan yazdı. Kim ne zaman karanlıkta kalacak, bir liste yayınlar mısınız?', sec: [
S('sicak', 'Bu akşam her mahallenin saati ilan edilecek.', 'Dedeye de söylerim. Çıktı bu arada, turşu almaya gidiyormuş.', { halk: 4, istih: -3 }, { duygu: 'mutlu' }),
S('sert', 'Olmaz. O liste düşmana da saat söyler.', 'Doğru, bunu düşünmemiştim. Dede de düşünmemişti.', { istih: 3, halk: -2, destek: 1 }),
S('durust', 'Liste tutmaz. Santralin ne zaman duracağını biz de bilmiyoruz.', 'O zaman “asansöre binmeyin” yazıyorum. En doğru haber bu.', { halk: 2, destek: -1 })] },
{ id: 'ba_rafineri', kisi: 'g_suna', kos: Y('Körfez Rafinerisi'), agir: 3, konu: 'yer', txt: 'Rafinerinin deposunda kaç günlük yakıt var? Sayıyı bilmezsem ben tahmin yazarım. Benim tahminlerim genelde tutar ve kimse sevinmez.', sec: [
S('durust', 'On bir gün. Yazın, ama karne geleceğini de yazın.', 'On bir. Ben dokuz diyecektim. Sizden kötümsermişim, onu da öğrendik.', { halk: 3, destek: -2, istih: -2 }),
S('sakin', 'Yeterince. Kuyruğa giren herkes o yeteri azaltır.', 'Yeterince bir sayı değil komutan. Ama cümlenin sonu fena değil.', { halk: -1, destek: 2 }),
S('sert', 'O sayıyı yazarsanız yarın kuyruk ikiye katlanır.', 'Yazmazsam da üçe katlanır. Bir gün bekletirim, iki gün değil.', { istih: 3, halk: -2 })] },
{ id: 'ba_baraj', kisi: 'g_tahir', kos: Y('Karasu Barajı'), agir: 3, konu: 'yer', txt: 'Barajın altında yedi köy var. Yedisi de radyoyu açık bırakıp yatıyor. Bu gece onlara mikrofondan siz seslenseniz, ne derdiniz? Kayıttayız.', sec: [
S('sicak', 'Gövde sağlam. Bir şey olursa ilk siz duyacaksınız, benden.', 'Saat başı çalarım. Sesiniz de iyiymiş, radyocu olurmuş sizden.', { halk: 5, destek: -2 }, { bayrak: 'barajSes', duygu: 'mutlu' }),
S('durust', 'Gece tepeye çıkın derdim. Ben de öyle yapardım.', 'Peki. Zor cümle ama doğru cümle. Yavaş yavaş söylerim.', { halk: 2, istih: 1, moral: -1 }),
S('sakin', 'Radyoyu kapatıp uyuyun. Uyanık kalan biziz.', 'Kapatırlarsa beni kim dinleyecek? Neyse, bu gecelik olur.', { halk: 2, moral: 1, istih: -1 })] },
{ id: 'ba_merkez', kisi: 'g_rauf', kos: Y('Kalkan', 'Şahinkaya'), agir: 3, konu: 'yer', txt: '{Dun} {yeri} hedef aldılar. Yani gözünüzü ve yumruğunuzu. Bizim kitapta bundan sonrası büyük taarruzdur. Halka bunu söylediniz mi, yoksa ben mi söyleyeyim?', sec: [
S('durust', 'Söylüyorum. Önümüzdeki geceler daha ağır olabilir.', 'Güzel. Kötü haberi ordudan duyan halk, söylentiden duymaz.', { halk: 3, gerilim: 1, destek: -1, istih: 1 }),
S('sakin', 'Kitap eski. Bu sefer kuvvetleri azaldığı için geldiler.', 'Bakın bunu düşünmemiştim. Umarım siz de düşünmekle kalmamışsınızdır.', { moral: 3, halk: -1, istih: -1 }),
S('sert', 'Siz söylemeyin. Bu, köşe yazısı konusu değil.', 'Emredersiniz diyecektim az kalsın. Alışkanlık.', { halk: -2, destek: 3 })] },
{ id: 'ba_karartma', kisi: 'g_ilgin', konu: 'karartma', txt: 'Karartma başlayınca herkes ışığı söndürüyor, vali konağı hariç. Fotoğrafı var, beş yüz bin kişi baktı. Komutanım, o ampul kimin?', sec: [
S('sert', 'Kimin olduğu fark etmez. Bu gece sönecek.', 'Bu gece biri nöbet tutacak konağın önünde. Ben de tutarım.', { halk: 2, destek: -4 }, { duygu: 'mutlu' }),
S('sakin', 'Konakla konuşurum. Merdiven lambası unutulmuştur.', 'Unutulmuş lamba üç gece yanmaz ama. Bir gece daha bekleriz, dediğiniz gibi olsun.', { halk: -1, destek: 2 }),
S('durust', 'Bizim koridorda da bir tane unuttuk. Önce onu söndürdüm.', 'Yok artık! Bunu yazabilir miyim? Yazıyorum.', { halk: 3, moral: -1, destek: -1 }, { duygu: 'mutlu' })] },
{ id: 'ba_uyku', kisi: 'g_ilgin', konu: 'komutan', txt: 'Okur sorusu, birebir okuyorum. “Komutan geceleri ne yiyor, uyuyor mu, evde kedisi var mı?” Üç soru, üç cevap, sokak merak ediyor.', sec: [
S('sicak', 'Tost, az, yok. Ama bir kedi tanıyorum.', 'Hangi kedi? Devamı var mı bunun? Lütfen devamı olsun.', { halk: 3, destek: -1 }, { duygu: 'mutlu' }),
S('durust', 'Ne bulursam. Uyuyamıyorum. Evin yolunu unuttum.', 'Ha. Ben gülecek bir şey bekliyordum. Olsun. Böyle de yazarım.', { halk: 3, moral: -1 }),
S('sakin', 'Sorular bitince söylerim. Başka soru?', 'Bu bir hayırdı. Sokağa hayır diyen bir komutan, tamam, bu da haber.', { halk: -1, istih: 1, destek: 1 })] },
{ id: 'ba_rutbe', kisi: 'g_rauf', konu: 'komutan', txt: '{rutbe} rütbesiyle bu kadar bataryaya komuta ediyorsunuz. Bizim zamanımızda bunun için ak saç gerekirdi. Yukarıda size güvenmeyenler var, bunu biliyor musunuz?', sec: [
S('sakin', 'Biliyorum. Her sabah onlara {dunu} gönderiyorum.', 'En iyi cevap rapordur. Kısa yazın, uzun okumazlar.', { destek: 3, halk: -1, moral: -1 }),
S('sicak', 'Ak saç yolda, bu gidişle yaza yetişir.', 'Ha! Benimki bir kışta oldu. Kıymetini bilin.', { halk: 3, moral: 1, destek: -2 }, { duygu: 'mutlu' }),
S('sert', 'Güvenmeyen gelsin, bir gece yanımda otursun.', 'Gelmezler. Orada kahve kötü olur.', { moral: 3, destek: -3, halk: -1 }, { duygu: 'gururlu' })] },
{ id: 'ba_fuze', kisi: 'g_cem', konu: 'stok', txt: 'Karşı tarafın televizyonuna göre füzeleriniz üç gün içinde bitiyor. Rakam da vermişler, grafik de. Doğru mu, komutanım?', sec: [
S('sicak', 'Üç gün önce de öyle demişlerdi. Buradayız.', 'Arşivden bulup yan yana koyarız. Televizyonun en sevdiği şey.', { halk: 3, moral: 1, gerilim: 2 }, { duygu: 'mutlu' }),
S('durust', 'Bol değil. O yüzden her birini düşünerek atıyoruz.', 'Kesmeden vereyim mi? Peki, kesmeden.', { halk: 2, destek: 3, moral: -1, istih: -2 }),
S('sakin', 'Sayı vermem. Onların rakamı bizi eğlendiriyor.', 'Eğlendiriyor. Güzel kelime. Alt yazıya uygun.', { moral: 2, istih: 2, halk: -1 })] },
{ id: 'ba_soylenti', kisi: 'g_ilgin', konu: 'soylenti', txt: 'Bu sabahın listesi. Su zehirli, köprü kapalı, siz görevden alınmışsınız, bir de hayvanat bahçesinden zürafa kaçmış. Hangileri yalan, hızlıca geçelim mi?', sec: [
S('sakin', 'Su temiz, köprü açık, ben buradayım. Zürafayı bilmiyorum.', 'Zürafa doğruymuş, az önce parkta görülmüş. Teşekkürler!', { halk: 2, destek: -1 }, { duygu: 'mutlu' }),
S('sert', 'Bunu yayan karşı taraftır. Paylaşan da yardım ediyor.', 'Yani teyzem casus. Ona bunu ben söyleyemem, siz söyleyin.', { istih: 3, halk: -1 }),
S('sicak', 'Bana her sabah listeyi gönderin, tek tek cevaplarım.', 'Teklif geri alınmaz. Yarın sabah altıda sizde. Uzun olacak.', { halk: 4, istih: -1, moral: -1 }, { bayrak: 'soylentiMasa' })] },
{ id: 'ba_koyler', kisi: 'g_tahir', konu: 'koy', txt: 'Dinleyicilerim soruyor. Şehrin çevresi batarya dolu, bizim ovada bir tane bile yok. Buğday da bu ülkenin malı değil mi komutan?', sec: [
S('durust', 'Haklılar. Hepsine yetecek batarya yok. Seçmek zorundayım.', 'Kızarlar ama anlarlar. Çiftçi seçmeyi bilir, kuraklıkta hangi tarlayı sulayacağını da.', { halk: -1, destek: 2 }),
S('sicak', 'Ovaya gezici bir ekip çıkarıyorum. Yarından itibaren.', 'Köprünün oradan geçerse el sallarlar. Şoföre söyleyin, korna çalsın.', { halk: 4, moral: -3 }, { duygu: 'mutlu' }),
S('sakin', 'Füze ovaya bakmıyor. Yolu oradan, durağı burada.', 'Yolu üstünde durduğumuzu bilmek de bir şey. Aktarırım.', { halk: -1, istih: -1, destek: 2, moral: 1 })] },
{ id: 'ba_cocuk', kisi: 'g_nazli', konu: 'cocuk', txt: 'Dün bir çocuk bana sordu. Fotoğrafta güleyim mi, gülmeyeyim mi? Savaş var ya, dedi. Bilemedim. Siz ne derdiniz?', sec: [
S('sicak', 'Gülsün. Biz o gülsün diye uyumuyoruz.', 'Gülmüştü zaten. Dişi yok önden.', { halk: 4, moral: 1, istih: -1 }, { duygu: 'mutlu' }),
S('durust', 'Nasıl istiyorsa öyle dursun. Bunu ona biz söyleyemeyiz.', 'Ben de öyle dedim. Dil çıkardı.', { halk: 3, destek: -1 }, { duygu: 'mutlu' })] },
{ id: 'ba_baskent', kisi: 'g_suna', kos: D => D.destek < 48 && D.bayrak.isteN > 1, agir: 2, konu: 'baskent', txt: 'Başkentte cephelerin istek listeleri konuşuluyor. Sizinki kalınmış. İki ayrı kaynaktan duydum, biri sizi savunuyordu. Listeyi kısaltın deseler hangi satırı silersiniz?', sec: [
S('durust', 'Hiçbirini. Sildiğim satırın altında bir mahalle var.', 'Hangisi diye sormayacağım. Sormam gerekirdi. Sormayacağım.', { destek: 4, halk: -3, moral: -1 }),
S('sakin', 'Karargâhın kendi masrafını. Kahveden başlarım.', 'Doğru yerden. Faturalarınızı gördüm, kahve ciddi bir kalem.', { destek: 3, moral: -2, halk: 1 }),
S('sert', 'Uzun bulan bir gece burada yatsın, sonra konuşalım.', 'Bunu yazarsam telefonunuz susmaz. ... Yazıyorum.', { halk: 1, moral: 2, destek: -5 }, { duygu: 'gururlu' })] },
{ id: 'ba_gerilim', kisi: 'g_ines', kos: D => D.gerilim > 58, agir: 3, konu: 'tirmanma', duygu: 'endiseli', txt: 'Savaştan önce sınırda iki asker nehrin üstünden birbirine elma atıyordu. Bugün iki taraf da daha büyük füzelerden söz ediyor. Bu merdivenin inişi var mı komutan?', sec: [
S('durust', 'Var. İlk basamağı ben inerim, ikincisini onlar insin.', 'Karşı tarafa da okuyacağım. Yüzlerine bakar, size anlatırım.', { gerilim: -6, destek: -4, halk: 1 }),
S('sakin', 'Telefon hattı açık. Arayan olursa ben buradayım.', 'Numarayı biliyorlar, değil mi? Bazen kimse sormuyor bunu.', { gerilim: -3, istih: -1, destek: -1 }),
S('sert', 'Merdiveni onlar kurdu, önce onlar insin.', 'Karşıdaki de tam bu cümleyi kurdu. Kelimesi kelimesine.', { moral: 3, destek: 3, gerilim: 4 })] },
{ id: 'ba_ateskes', kisi: 'g_ines', kos: D => D.gerilim < 38, agir: 3, konu: 'baris', txt: 'Karşı tarafta “ara” kelimesini ilk defa bir bakan kullandı. Ateşkes demedi, ara dedi. Çevirirken sözlüğe baktım, emin olayım diye. Siz bu kelimeyi duydunuz mu?', sec: [
S('sicak', 'Duydum. Kelime küçük ama ben beğendim.', 'Küçük kelimelerden başlar zaten. Yazıyorum, abartmadan.', { gerilim: -5, halk: 3, destek: -4 }, { duygu: 'mutlu' }),
S('sakin', 'Bu gece göğe bakarım. Ara varsa orada görünür.', 'Ben de bakarım. Umarım yarın bir boşluğu haber yaparım.', { gerilim: -2, istih: 2, moral: 1, destek: -1 }),
S('sert', 'Ara, füze doldurmak için de verilir.', 'Verilir. Sizin de dolduracak füzeniz vardır herhâlde.', { destek: 3, istih: 2, gerilim: 3 })] },
{ id: 'ba_ordu', kisi: 'g_macide', kos: D => D.gun > 6, konu: 'savas', txt: 'Bugün günlerden ne komutan? Bakmadan söyleyin. Ben de bilemedim sabah. Şehirde kimse bilmiyor. Bu savaş takvimi de aldı elimizden.', sec: [
S('durust', 'Bilmiyorum. Benim takvimim geceden geceye.', D => 'Benimki de baskıdan baskıya. ' + GUNU(D) + ' bu arada, matbaaya sordum.', { halk: 3, moral: -1 }, { duygu: 'mutlu' }),
S('sicak', 'Pazar olsun. Herkes bir çay daha içsin.', 'Olsun. Gazetenin tepesine pazar yazdırırım, kim itiraz edecek?', { halk: 3, destek: -1 }, { duygu: 'mutlu' }),
S('sakin', 'Gün saymıyoruz. İş sayıyoruz.', 'İyi asker cevabı. Sıkıcı ama iyi.', { moral: 2, destek: 1, halk: -1 })] },
{ id: 'ba_hatira', kisi: 'g_rauf', kos: D => !!D.bayrak.raufMasa && D.gun - D.bayrak.raufMasa > 2, tek: 1, agir: 4, konu: 'taktik', duygu: 'mutlu', txt: 'Karargâhınızda üç gece oturdum. Haritaya eskisi gibi kalemle bakan bir ben varım, sizinkiler ekrana dokunuyor. Teşekkür etmeye kalktım, bir soruyla bitireceğim. Bana iş var mı?', sec: [
S('sicak', 'Simülatör odası sizin. Gençlere otuz saniyeyi anlatın.', 'Otuz saniye anlatılmaz ama yanlarında susulabilir. Yarın başlıyorum.', { moral: 4, halk: 1, para: -800 }, { bayrak: 'raufHoca', duygu: 'gururlu' }),
S('durust', 'Sizin yeriniz bu sıra. Bize dışarıdan bakan göz lazım.', 'Kırıldım biraz. Ama doğru söylediniz. Öndeki sandalye benim o zaman.', { halk: 2, destek: 2, moral: -1 })] },
{ id: 'ba_muttefik', kisi: 'g_ines', kos: D => D.bitti >= 5, konu: 'muttefik', txt: 'Müttefik bataryaları ülkenizde. Mecliste “yarın gitmezlerse?” diye soranlar var. Mahallede ise aşçılarının iyi olduğu konuşuluyor. Siz hangisini konuşalım istersiniz?', sec: [
S('sicak', 'Aşçıyı. Yarın gelin, birlikte yiyelim.', 'Geliyorum. Ama birinci soruyu da çantama koyuyorum.', { halk: 3, gerilim: -1, destek: -2 }, { duygu: 'mutlu' }),
S('durust', 'İkisini de. Anlaşma yazılı, bitiş tarihi üstünde.', 'Tarihi söylemediniz ama var olduğunu söylediniz. Bu bile haber.', { halk: 2, istih: -1, destek: 1 }),
S('sert', 'Dost ağırlanır, kapı saati sorulmaz.', 'Güzel söz. Mecliste işe yaramayacak ama güzel söz.', { destek: 1, moral: 1, halk: -1 })] },
{ id: 'ba_oyuncak', kisi: 'g_tahir', konu: 'halk', txt: 'Bir dinleyicim var, seksen yaşında, her baskından sonra beni arayıp “geçti mi” diye soruyor. Radyodan “geçti” deyince uyuyor. Bir sabah bunu sizin sesinizden duysa?', sec: [
S('sicak', 'Kaydedelim. Adı ne?', 'Adviye Hanım. Adını radyoda duyarsa o gece hiç uyumaz, ama sevinçten.', { halk: 3, istih: -1 }, { bayrak: 'gecti', duygu: 'mutlu' }),
S('sakin', 'Her baskından sonra radyoda ben okuyayım, herkes duysun.', 'O zaman ovada bütün lambalar aynı anda söner. Güzel olur.', { halk: 5, moral: -2, istih: -1 }, { bayrak: 'gecti' }),
S('durust', 'Siz söyleyin. Sizin sesinize alışmış, bozmayalım.', 'Güzel söylediniz. Kendi programımda okuyamam ama, şımardım sanırlar.', { halk: 1, destek: 1, moral: -1 })] },
{ id: 'ba_gazeteciyelek', kisi: 'g_nazli', konu: 'basin', txt: 'Biz siren çalınca dışarı çıkanlardanız. Sekiz kişiyiz, üç yeleğimiz var. Sıra yapıyoruz. Dün yelek bende değildi.', sec: [
S('sicak', 'Sekiz yelek, bu akşam. Sırası olmaz bunun.', 'Mavi olsun, yeşil olmasın. Karıştırırlar.', { halk: 3, para: -1100 }),
S('sert', 'Siren çalınca siz de sığınakta olacaksınız.', 'O zaman yarın gazetenizde boş bir sütun olur.', { halk: -2, destek: 2, istih: 2 }),
S('sakin', 'Beş yelek bulurum, yanınıza da bir er veririm.', 'Er konuşkan olmasın. Ben susarak çalışıyorum.', { halk: 2, moral: -2 })] },
{ id: 'ba_mizah', kisi: 'g_ilgin', konu: 'mizah', txt: 'Sizin haritaya bakarken çekilmiş fotoğrafınız var ya, kaşlar çatık. Halk altına yazı yazıyor. En çok beğenilen, “Kumandayı kim aldı?” Kızdınız mı?', sec: [
S('sicak', 'Kızmadım. Evde de aynı yüzle arıyorum onu.', 'İnternet sizi evlat edindi komutanım, geçmiş olsun.', { halk: 4, destek: -2 }, { bayrak: 'kumanda', duygu: 'mutlu' }),
S('sakin', 'Gülen insan uyuyabiliyor demektir. Yazsınlar.', 'Bu cümlenin altına da yazarlar şimdi. Ama tatlı tatlı.', { halk: 2, moral: 1, destek: -1 }),
S('sert', 'O masada {dun} kimse nefes almadı.', 'Ah. Özür dilerim. Onu da yazacağım, altına şaka yazılmayan yere.', { halk: -1, moral: 1, destek: 1 }, { duygu: 'uzgun' })] },
{ id: 'ba_hatauc', kisi: 'g_macide', kos: D => D.gun > 4, konu: 'hata', txt: 'Bu göreve geldiğinizden beri en büyük hatanız neydi? Yok demeyin, yok diyenlerin listesi bende.', sec: [
S('durust', 'İlk hafta herkese yetişirim sandım. Yetişemedim.', 'İyi hata. O haritaya ilk bakan herkes yapmıştır.', { halk: 3, destek: -2 }),
S('sicak', 'Ekiplere yeterince uyku vermedim. Şimdi onu düzeltiyorum.', 'Ekipler o sayıyı saklar. Ben size on tane fazla ayırırım, dağıtırsınız.', { moral: 4, halk: 1, istih: -2 }),
S('sakin', 'En büyüğünü daha yapmadım. Yapmamaya çalışıyorum.', 'Hah. Hazır cevap. Ama içinde bir korku var, onu da duydum.', { halk: 1, destek: 1, moral: -1 }, { duygu: 'mutlu' })] },
{ id: 'ba_kahraman', kisi: 'g_cem', kos: w, konu: 'ekip', txt: 'Seyirci bir yüz istiyor komutanım. Bir kahraman. Tek bir isim verin, yanında bir gülümseme, akşama bütün ülke tanısın.', sec: [
S('sert', 'Tek kişi yok. Vinci kullanan olmasa füze yerde kalırdı.', 'Vinççi! Tamam, vinççiyi çekeriz. Gülümsüyor mu bari?', { moral: 4, halk: -1 }),
S('sicak', 'Bir isim veririm ama önce annesine haber verelim.', 'Annesini de çekeriz! Tamam, tamam, önce haber.', { halk: 4, moral: 1, istih: -4 }, { duygu: 'mutlu' }),
S('sakin', 'Ellerini çekin, yüzlerini değil. Elleri çok şey söyler.', 'Eller... Nazlı da hep böyle konuşuyor. Deneyelim.', { halk: 2, moral: 2, istih: -2 })] },
{ id: 'ba_hayvan', kisi: 'g_tahir', tek: 1, konu: 'halk', txt: 'Harmanlı’da bir köpek siren çalınca bütün sürüyü ağıla topluyor. Kimse öğretmemiş. Dinleyiciler ona madalya istiyor. Resmî bir soru bu, dilekçesi de var.', sec: [
S('sicak', 'Madalya yok ama bir kemik ve resmî bir yazı çıkar.', 'Yazıyı yayında okurum, kemiği o okur. Dinleyici ağlayacak.', { halk: 4, para: -100, destek: -1 }, { bayrak: 'koyunKopek', duygu: 'mutlu' }),
S('sakin', 'Çobana sorun, bize iki yavru ayırır mı?', 'Yavru var! Beş tane. İkisini ben ayırtırım, sirene şimdiden kulak dikiyorlar.', { moral: 4, halk: -1, para: -200 })] },
{ id: 'ba_vatandas', kisi: 'g_ilgin', kos: D => D.halk < 42, agir: 3, konu: 'guven', duygu: 'kizgin', txt: 'Anket yaptık, on bin kişi. Soru şuydu, “Komutana güveniyor musun?” Sonucu biliyorsunuzdur. Bilmiyorsanız ben söylemek istemiyorum.', sec: [
S('durust', 'Söyleyin. Yarın aynı saatte nedenlerini de konuşalım.', 'Yarın aynı saatte. Nedenleri okuyunca biraz oturmanız gerekebilir.', { halk: 4, destek: -2 }),
S('sakin', 'Anketle batarya yönetilmez. Ama sebebini merak ederim.', 'Sebep hep aynı. “Bize bir şey söylemiyor” yazmışlar.', { halk: -1, moral: 1, destek: 1 }),
S('sicak', 'Yarın telefon hattı açıyorum. Bir saat, süzmeden.', 'Süzmeden mi? Cesaretiniz var. Ben de ararım o zaman.', { halk: 5, para: -400, istih: -1, destek: -1 })] },
{ id: 'ba_alti', kisi: 'g_macide', kos: D => D.bitti >= 11 && savas(D), agir: 3, konu: 'son', txt: 'Bir cümle duydum bu sabah, fırın kuyruğunda. “Savaştan sonra” diye başladı biri, herkes dönüp ona baktı. Siz o cümlenin devamını kurabiliyor musunuz?', sec: [
S('sicak', 'Savaştan sonra bir hafta uyuyup balık tutacağım.', 'Balık. Kaptan Hayri duysun, tekneyi boyar.', { halk: 3, moral: 1, istih: -2 }, { bayrak: 'balikSozu', duygu: 'mutlu' }),
S('durust', 'Daha değil. Kurarsam gözüm ekrandan kayar.', 'Peki. O zaman ben kurarım, siz sonra okursunuz.', { istih: 2, halk: 1, moral: 1, destek: -1 }),
S('sert', 'Önce {bugece}. Sonrası sonra.', 'Bir nefeste bütün savaş. Başlık olur bundan.', { moral: 2, destek: 2, halk: -1 })] },
{ id: 'ba_sigorta', kisi: 'g_suna', kos: cok, konu: 'hasar', txt: 'Hasar gören evlerin parasını kim ödeyecek? Sigorta savaşı kapsamıyor, devlet “savunma işi” diyor, siz “sivil iş” diyorsunuz. Top günlerdir havada, kimse tutmuyor.', sec: [
S('sicak', 'Bugün tutuyorum. Çatılar benim bütçemden yapılacak.', 'Bütçenizde çatı kalemi yok. Gerçi ben de olsam yanlış yere yazardım.', { halk: 5, para: -4000, destek: -1 }, { duygu: 'mutlu' }),
S('durust', 'Bilmiyorum. Bu akşam sorup yarın burada cevap vereceğim.', 'Yarın ilk soruyu bana verin. Unutmam ben.', { halk: 2, destek: -1 }),
S('sakin', 'Vali ile ortak bir masa kuruyoruz.', 'Masa. Güzel. Kaç bacağı var, onu da takip ederim.', { halk: -1, destek: 3 })] },
{ id: 'ba_hava2', kisi: 'g_tahir', kos: HV('firtina', 'yagmur', 'sis', 'kar', 'kapali'), konu: 'hava', txt: 'Bizim ovada hava bozunca çoban da asker de aynı yere bakar. {Bugece} bulut alçak. Kötü hava bize mi yarar, onlara mı? Dinleyici bunu soruyor.', sec: [
S('durust', 'İkimize de yaramaz. Ama radar buluta takılmaz.', 'O zaman bizimki biraz daha iyi görüyor. Bugünlük bu yeter.', { halk: 3, istih: -1 }),
S('sakin', 'Üşüyen nöbetçiye yaramaz. Gerisini hallederiz.', 'Çorba koyarız biz de. Hangi mevzi yakın ovaya?', { moral: 4, halk: -1, istih: -1, destek: -1 }, { duygu: 'mutlu' })] },
{ id: 'ba_ayakkabi', kisi: 'g_nazli', kos: D => yara(D) && D.gun > 3, tek: 1, konu: 'basin', duygu: 'uzgun', txt: 'Dün çekmedim. Makinem elimdeydi, çekmedim. Bir adam kapının önünde ayakkabı topluyordu, çift çift diziyordu. İlk defa çekmedim. İşimi yapmamış mı oldum?', sec: [
S('sicak', 'Bize anlattınız. O da olur.', 'Evet. Olur.', { halk: 3, destek: -1 }),
S('durust', 'Belki. Ben de bazen emri bir saniye geç veriyorum.', 'O bir saniyede ne oluyor? ... Bende de o oldu.', { halk: 3, moral: -1, istih: 1 }),
S('sakin', 'Bugün izin yapın. Yarın göz yeniden görür.', 'Göz görüyor. Sorun o. Ama yapayım, bir gün.', { halk: 1, moral: 1, destek: -1 })] },
{ id: 'ba_sonsoru', kisi: 'g_macide', konu: 'soz', txt: 'Benimki soru değil. Dün sığınakta bir kadın sizin için “sesi düzgün” dedi. Ne dediğinizi hatırlamıyordu, sesinizi hatırlıyordu. Bunun ağır bir şey olduğunu biliyorsunuzdur.', sec: [
S('durust', 'Biliyorum. Bu yüzden sesim çatallanınca susuyorum.', 'Susmanız da duyuluyor komutan. Az önce duyduk.', { halk: 3, moral: 1, destek: -1 }),
S('sicak', 'O kadına selam söyleyin. Bu akşam da konuşacağım.', 'Söylerim. Pembe hırkalı, dördüncü sırada. Hep aynı yerde oturur.', { halk: 4, istih: -2 }, { duygu: 'mutlu' }),
S('sakin', 'Sese değil sirene kulak versin. O daha düzgün.', 'Siren kimseye iyi geceler demiyor ama.', { halk: -1, destek: 1 })] }
);
OLAY.basin.push(
{ id: 'ba_konser', kisi: 'g_cem', tek: 1, konu: 'ekip', txt: 'Ülkenin en sevilen şarkıcısı bataryalardan birinde konser vermek istiyor. İki şarkı, bir gitar, bir de bizim kamera. Kendisi dışarıda bekliyor, çok heyecanlı. Alalım mı içeri?', sec: [
S('sicak', 'Gelsin. Şarkıları da mürettebat seçsin.', 'Seçsinler ama ninni istemesinler, yayın saat dokuzda.', { moral: 5, istih: -4 }, { bayrak: 'konser', duygu: 'mutlu' }),
S('sakin', 'Mevzi olmaz. Metroda söylesin, ekipler radyodan dinler.', 'Metronun yankısı güzeldir. Şarkıcı da daha az korkar, aramızda kalsın.', { halk: 4, para: -500, moral: 1 }, { bayrak: 'konser' }),
S('sert', 'Şimdi değil. Orada tek ses telsiz olacak.', 'Peki. Gidip bunu ona nasıl söyleyeceğimi düşünüyorum. Ağlayabilir.', { istih: 2, moral: -1, destek: 1 })] },
{ id: 'ba_sansur', kisi: 'g_macide', kos: D => D.gun > 3, tek: 1, konu: 'basin', txt: 'Dünkü yazımın üç satırı karalanmış geldi. Kim karaladıysa itinalı davranmış, cetvel kullanmış. O üç satırda sığınağın çorbasını anlatmıştım. Çorba mı sır, cetvel mi?', sec: [
S('durust', 'İkisi de değil. Yarın kendi satırlarınızla basın.', 'Teşekkür ederim. Mercimek çorbasıydı, artık söyleyebilirim.', { halk: 4, istih: -1, destek: -2 }, { duygu: 'mutlu' }),
S('sakin', 'Sığınağın yerini yazmışsınız. Çorba kalsın, sokak çıksın.', 'Sokağı ben yazmıştım, evet. Bunu kabul etmek zor ama kabul.', { istih: 2, halk: 1, destek: 1, moral: -1 }),
S('sert', 'Karalayan emri benden aldı.', 'O zaman bundan sonra size çorbasız yazı göndereceğim.', { istih: 3, halk: -3, destek: 2 }, { duygu: 'kizgin' })] },
{ id: 'ba_portre', kisi: 'g_nazli', tek: 1, konu: 'komutan', txt: 'Sizi çekeceğim. Haritaya bakmayın, bana bakmayın. {Dunu} düşünün. Tamam, çektim. Bunu birinci sayfaya koymak istiyorlar.', sec: [
S('durust', 'O yüz bir şey saklamıyor, koysunlar.', 'Evet. O yüzden güzel.', { halk: 4, destek: -2 }),
S('sakin', 'Benim yerime vardiyadan çıkan ekibi koyun.', 'Onları da çektim. Altısı da gözünü kapatmış, uykudan.', { moral: 4, halk: 1, istih: -2 }),
S('sicak', 'Koymayın, anneme gönderin. Gülmemişim, merak eder.', 'Gönderirim. Bir tane daha çekelim, o zaman. Gülün. Oldu.', { halk: 2, moral: 1, destek: -1 }, { duygu: 'mutlu' })] },
{ id: 'ba_kadin', kisi: 'g_ilgin', konu: 'ekip', txt: 'Bize bir lise öğrencisi yazmış. Radarcı olmak istiyormuş, babası “O iş kız işi değil” demiş. Bataryalarınızda kaç kadın var, babaya tek cümlede ne diyelim?', sec: [
S('sicak', '{Dun} ilk hedefi gören radarcı bir kadındı.', 'Bitti. Tek cümle bu. Babaya kızı okuyacak.', { halk: 3, moral: 2, istih: -1 }, { duygu: 'mutlu' }),
S('durust', 'Üçte biri kadın. Sayıyı ben de geçen hafta sordum.', 'Geçen hafta mı? Demek sormuşsunuz. O kısmı da yazarım.', { halk: 2, destek: 1, moral: -1 }),
S('sakin', 'Radara kimin baktığı sorulmaz. Ne gördüğü sorulur.', 'Güzel ama uzun. Babalar ikinci cümleyi dinlemez.', { moral: 3, halk: 1, destek: -1 })] },
{ id: 'ba_pilotsoru', kisi: 'g_ilgin', kos: once('pilot', 5), tek: 1, agir: 5, konu: 'pilot', txt: 'Esir pilot bizim hastanede, bizim ilacımızla yatıyor. Sayfamda iki yorum en üstte. Biri “Utanıyorum”, öteki “Gurur duyuyorum”. İkisi de aynı haberin altında. Siz hangisisiniz?', sec: [
S('durust', 'İkincisi. Birinciyi de anlıyorum.', 'İki yorumu yan yana, altına sizi koyuyorum. Bakalım kavga çıkacak mı.', { gerilim: -4, halk: 1, destek: -2 }),
S('sicak', 'Bizim çocuklardan biri düşse, orada bir hemşire olsun isterim.', '... Bunun altına kimse yorum yazamaz. Belki bir iki kişi.', { halk: 4, gerilim: -2, moral: -1 }),
S('sert', 'O artık asker değil, hasta. Konu kapandı.', 'Kapandı mı? İnternette hiçbir konu kapanmaz komutanım.', { halk: -1, moral: 2, destek: 1 })] },
{ id: 'ba_mumcu', kisi: 'g_suna', kos: D => D.gun > 2, konu: 'para', txt: 'Savaşta kazananların listesini yapıyorum. Mumcu, camcı, konserveci, bant satan kırtasiyeci. Bir de bidoncu, onu kimse beklemiyordu. Ordu da bunlardan alıyor. Fiyatlarına bakan var mı?', sec: [
S('sert', 'Var. Fiyatı iki katına çıkaranla vali konuşur.', 'Bantçı çıkarmış, bidoncu çıkarmamış. Listeyi size bırakıyorum.', { destek: 3, halk: 2, moral: -2 }),
S('sicak', 'Ordu etikette ne yazıyorsa onu öder, pazarlık etmez.', 'Etikette ne yazıyorsa. Bantçı bu akşam etiketi değiştirir, sabah ben bakarım.', { para: -1800, halk: 5 }),
S('sakin', 'Esnaf ayakta kalsın yeter. Hesabı sonra görürüz.', '“Sonra” sütunum epey uzadı komutan.', { halk: 2, destek: -1 })] },
{ id: 'ba_televizyon', kisi: 'g_rauf', kos: kayb, agir: 3, konu: 'taktik', duygu: 'uzgun', txt: '{Dun} üç kanalda üç emekli sizi yerden yere vurdu. İkisini tanırım, biri tatbikatta çadırını ters kurmuştu. Ben çıkmadım. Çıkarsam ne söyleyeyim, siz söyleyin.', sec: [
S('durust', 'Gördüğünüzü söyleyin. Hatamız varsa hatamızı.', 'Var. İki tane. Ama önce size kapalı kapıda söylerim, sonra kameraya.', { istih: 3, moral: -2, halk: 1 }),
S('sicak', 'Çadır hikâyesini anlatın, yeter.', 'Ha! Fotoğrafı da var bende. Yarın akşam kravatımı takıyorum.', { halk: 3, moral: 2, destek: -2 }, { duygu: 'mutlu' }),
S('sakin', 'Çıkmayın. Bu gece buraya gelin, göz lazım.', 'Televizyona değil masaya. Tamam, bu bana yeter.', { istih: 3, destek: -1 }, { bayrak: 'raufMasa', duygu: 'gururlu' })] },
{ id: 'ba_okulyayini', kisi: 'g_tahir', kos: D => D.gun > 2, konu: 'koy', txt: 'Bizim üç köyde okul yok artık, öğretmen askerde. Radyodan ders yapıyorum. Matematik kolay da, resim dersini anlatamadım. Karargâhtan haftada bir misafir hoca çıkar mı mikrofona?', sec: [
S('sicak', 'Çıkar. İlk hafta coğrafyayı ben anlatırım.', 'Öğrenciler sizi bekler o zaman. Yalnız Derekent’in yerini yanlış söylemeyin, kızarlar.', { halk: 4, istih: -2 }, { bayrak: 'radyoDers', duygu: 'mutlu' }),
S('sakin', 'Rauf Bey’e sorun. Hem anlatmayı sever hem susmayı bilmez.', 'Radyoda susan adamı ben ne yapayım? Hemen soruyorum.', { halk: 3, destek: -1 }, { duygu: 'mutlu' }),
S('durust', 'Adam veremem ama öğretmeni iki günlüğüne yollarım.', 'İki gün! Ders yapmazlar, öğretmenin boynuna sarılırlar. Olsun, o da ders.', { halk: 4, moral: -2 })] },
{ id: 'ba_yemin', kisi: 'g_cem', kos: D => D.bitti >= 12 && savas(D), tek: 1, agir: 6, konu: 'son', txt: 'Uzmanlar karşı tarafın son kozunu oynayacağını söylüyor. Yani bu iş ya biter ya biter. Bütün ülke ekran başında olacak. Bir cümle, komutanım. Tarihe kalacak bir cümle.', sec: [
S('durust', 'Ekran başında olmasınlar. Sığınakta olsunlar.', 'Tarihe bu kalacak yani. Aslında fena değil.', { halk: 2, destek: 1, moral: -1 }, { kart: 'tahliye' }),
S('sicak', 'Yarın sabah ekmek alırken görüşürüz.', 'Bütün gün bunu döndüreceğim. Yarın da fırının önünde kameram hazır olacak.', { halk: 5, moral: 2, istih: -1, gerilim: 1 }, { duygu: 'mutlu' }),
S('sert', 'Ne kozu varsa oynasın. Hazırız.', 'İşte tarih! Müziği de hazır bunun.', { moral: 5, halk: 1, gerilim: 4 }, { duygu: 'mutlu' })] },
{ id: 'ba_kisasoru', kisi: 'g_nazli', kos: temiz, konu: 'gece', agir: 2, txt: 'Bugün gösterecek fotoğrafım yok. {Dunden} bir gökyüzü var, bir de sabahtan süpürgesine dayanmış duran bir adam. Süpürecek bir şey bulamamış. Hangisi?', sec: [
S('sicak', 'Adam. Süpürgesiyle beraber.', 'Ben de onu seçtim.', { halk: 4, istih: -1 }, { duygu: 'mutlu' }),
S('sakin', 'Gökyüzü. Altına saati yazın.', 'Saati yazarım. Yanına başka bir şey yazmam.', { moral: 3, halk: 1, destek: -1 })] },
{ id: 'ba_eskiyazi', kisi: 'g_macide', kos: D => D.halk > 70, konu: 'guven', txt: 'Sizi seviyorlar komutan. Dikkat edin. Ben bu şehrin üç kişiyi daha sevdiğini gördüm, sonra üçüne de aynı şey oldu. Kimse onlara “hayır” diyemez oldu. Size hâlâ hayır diyen var mı?', sec: [
S('durust', 'Kurmay başkanım. Günde dört beş kere.', 'Güzel. Onu iyi tutun. Adını yazmayacağım, şımarmasın.', { halk: 1, moral: 2, destek: -1 }, { duygu: 'mutlu' }),
S('sicak', 'Siz varsınız ya.', 'Ben varım. Bakın, bu hoşuma gitti ve tam da bundan söz ediyordum.', { halk: 2, destek: 1, istih: -1 }, { duygu: 'mutlu' }),
S('sert', 'Benim hayır duymaya vaktim yok.', 'İşte üçü de tam bunu söylemişti. Kelimeleri aynıydı.', { halk: -3, moral: 1, destek: 3 }, { duygu: 'endiseli' })] },
{ id: 'ba_sonrakigece', kisi: 'g_rauf', kos: SON('balistik', 'gemi', 'hava', 'arh'), konu: 'taktik', txt: 'Ben {bugece} ne geleceğini tahmin ettim, zarfa koydum, kapattım. Siz de biliyorsunuzdur. Halka söyleyelim mi, yoksa sirenle birlikte mi öğrensinler?', sec: [
S('durust', 'Söyleyelim. Hazırlıklı insan daha hızlı iner.', 'Doğru. Zarfı açmama da gerek kalmadı. ... Açayım yine de. Bakın, tutmuş.', { halk: 3, istih: -2 }, { duygu: 'gururlu' }),
S('sakin', 'Yalnız “erken inin” diyelim, o yeter.', 'Azı yeter, evet. Çoğu gece uyutmaz.', { halk: 1, istih: 1, moral: -1 }),
S('sert', 'Zarfı bana verin. Dışarıda durmasın.', 'Buyurun. Emekli oldum ama sır saklamayı bilirim, yine de alın.', { istih: 3, halk: -1 })] }
);
OLAY.halk.push(
{ id: 'ha_foto2', kisi: 'h_melek', zincir: 1, konu: 'melek', konuAd: 'Gazetedeki fotoğraf', txt: 'Gazetede horlarken çıkmışım evladım! Ağzım açık, yanımda iki aslan gibi asker. Kız kardeşim aradı, sen orada kraliçe misin dedi. Şimdi bana doğruyu söyle, bu işin arkasında sen mi varsın?', sec: [
S('durust', 'Evet, izni ben verdim. Kızdıysanız bana kızın.', 'Kızdım tabii. Yirmi tane kestirip dağıttım. Bir de büyüğünü istiyorum, çerçeveli.', { halk: 4, para: -100, destek: -1 }, { bayrak: 'fotoMelek', duygu: 'mutlu' }),
S('sicak', 'O erler anlatıyor, bütün gece sizi uyandırmamışlar.', 'Uzun boylusunun adı Umut’muş. Atkısını bu akşam bitiriyorum.', { moral: 4, halk: 2, istih: -1 }, { bayrak: 'fotoMelek', duygu: 'gururlu' })] }
);
OLAY.GAZETE = { ad: 'Aydınkale Güncesi', alt: 'Her sabah kapınızda, gece nasıl geçerse geçsin' };
const isteN = D => +D.bayrak.isteN || 0, ist = (k, n = 1) => D => !!D.bayrak['ist_' + k] && D.gun - D.bayrak['ist_' + k] <= n, gec = (a, b = 13) => D => D.bitti >= a && D.bitti <= b, kayipGece = D => Math.max(0, D.gun - 1 - D.bitti), GRV = (...a) => D => savas(D) && a.includes(D.gorev);
OLAY.halk.push(
{ id: 'ha_kol', kisi: 'cocuk k 8', yer: [M, P], tek: 1, agir: 5, konu: 'baskent', kos: D => ist('muhimmat')(D) || ist('batarya')(D), txt: 'Sabah meydandan kamyonlar geçti. Saydım, on yedi. Hepsinin üstü örtülüydü. Birinin şoförü bana el salladı. Örtünün altında ne var? Söylemezsen ben tahmin ediyorum, kilim.', sec: [
S('sicak', 'Kilim. Çok büyük, çok ağır kilimler.', 'Biliyordum. Anneme de söyledim. Annem “inşallah serilmezler” dedi.', { halk: 4, moral: 1, istih: -2 }, { duygu: 'mutlu' }),
S('durust', 'Şehri koruyan şeyler var. Sayısını kimseye söyleme.', 'On yediyi mi? Söylemem. Sana söyledim ama. Sen sayılmazsın değil mi?', { halk: 3, destek: 1, istih: -1 }),
S('sakin', 'Yarın da geçecek. Yarın saymak yok, okul var.', 'Okul öğleden sonra. Sabah sayarım, sonra unuturum. Unutmayı biliyorum ben.', { halk: 2, istih: 1, moral: -1 })] },
{ id: 'ha_istihkam', kisi: 'isci k 46', yer: [M, SG, P], tek: 1, agir: 5, konu: 'onarim', kos: ist('onarim'), txt: 'Sizin istihkâmcılar dün duvarımızı ördü, sağ olsunlar. Yalnız ölçüyü askerî yapmışlar. Bahçe duvarı bir metreydi, şimdi iki buçuk. Üstünde de mazgal var. Komşu kahve içmeye merdivenle geliyor.', sec: [
S('sicak', 'Bir kapı da açtırayım, merdiven yaşlıya zor.', 'Kapı olur. Ama mazgal kalsın, oğlan oradan postacıyı gözlüyor.', { halk: 5, para: -600, destek: -1 }, { duygu: 'mutlu' }),
S('sakin', 'Savaş bitince yarısını yıkarız. Şimdi kalsın.', 'Kalsın. Dün gece arka odada uyuduk. Çocuk duvara iyi geceler dedi, duvar da hak etti.', { halk: 3, moral: 1, destek: -1 }),
S('durust', 'Emirde “sağlam yapın” yazıyordu. Fazla iyi anlamışlar.', 'Fazlası göz çıkarmaz da, güneş kesildi. Güller duvarın dibinde küs.', { halk: 1, destek: 1, istih: -1 })] },
{ id: 'ha_manti', kisi: 'halime', yer: [P, M], tek: 1, agir: 6, konu: 'kusluca', kos: D => !!D.bayrak.kusluca && D.gun - D.bayrak.kusluca >= 2, txt: 'Halime ben, Kuşluca’dan. Bu tencere sizin. Muhtar yolladı dedi, yalan, ben kendim getirdim. Köprüyü gördüm, üstünden üç kere geçtim. Üçüncüsünde ağladım, ihtiyarlık. Kaşığınız var mı?', sec: [
S('sicak', 'Var. Sizinki de var. Oturun, birlikte yiyelim.', 'Ben yemem, bakarım. ... Bir tane yerim. Askerlere de ayırın, ama altını siz yiyin, altı kıymalı.', { halk: 5, moral: 1, istih: -2 }, { bayrak: 'halime', duygu: 'mutlu' }),
S('sakin', 'Tencereyi bataryaya yolluyorum. Köprüyü onlar yaptı.', 'Yolla evladım. Kapağına çocukların adını yazmıştım zaten, onlar bana yazdırmıştı.', { moral: 5, halk: 1, istih: -1 }, { bayrak: 'halime', duygu: 'mutlu' }),
S('durust', 'Köprünün sağlam olduğunu üç kere siz denetlemişsiniz.', 'Ha! Resmî oldum bu yaşta. Dördüncüsünü dönüşte yaparım, koltuğumda tencereyle.', { halk: 4, destek: 1, istih: -1 }, { bayrak: 'halime', duygu: 'mutlu' })] },
{ id: 'ha_canta', kisi: 'anne k 34', yer: [SG], tek: 1, agir: 4, konu: 'son', kos: gec(9), txt: 'Acil çantamız günlerdir kapıda duruyordu. Dün oğlan üşüdü, açtım. İçinde yazlık sandalet, bir de deniz topu çıktı. Ben onu ilk gece hangi akılla hazırlamışım, bilmiyorum. Kapattım, güldüm, sonra gülmedim.', sec: [
S('sicak', 'Topu çıkarmayın. Deniz mevsimi geliyor.', 'Çıkarmadım zaten. Demek ilk gece de biliyormuşum. İnsan kendine sonradan inanıyor.', { halk: 5, destek: -1 }, { duygu: 'mutlu' }),
S('sakin', 'Yanına bir battaniye koyun, sandaletin yanına.', 'Koydum. Şimdi çantada hem kış var hem yaz. Fermuarı kapanmıyor.', { halk: 3, istih: -1 }),
S('durust', 'İlk gece hepimiz yanlış şeyi hazırladık.', 'Siz ne hazırlamıştınız? Yok, sormayayım. Sizin çantanız büyük.', { halk: 2, moral: 1, destek: -1 })] },
{ id: 'ha_nezle', kisi: 'doktor k 38', yer: [H], tek: 1, agir: 4, konu: 'son', kos: gec(8), txt: 'Bugün kapıdan bir hasta girdi. Nesi var dedim, nezle olmuş. Yalnız nezle! Başka hiçbir şey. Bütün servis toplandı, adamın ateşine baktı, boğazına baktı. Adamcağız korktu, ölüyorum sandı.', sec: [
S('sicak', 'Ona benden bir ıhlamur. Bu şehrin en iyi haberi o.', 'Verdim. “Nezle bu kadar mühim miydi” diye soruyor. Bugün mühim dedim.', { halk: 5, para: -100, istih: -1 }, { duygu: 'mutlu' }),
S('sakin', 'Yatakları yine boş tutun. Geceler bitmedi.', 'Boş. Nezleliyi de koridora oturttuk, keyfi yerinde, herkes hatırını soruyor.', { istih: 2, halk: 1, moral: -1 }),
S('durust', 'Adamın adını bana da söyleyin, onu merak edeceğim.', 'Remzi Bey. Yarın da gelecek, tansiyon için. Kapıya çiçek koyuyoruz.', { halk: 4, destek: -1 }, { duygu: 'mutlu' })] },
{ id: 'ha_karpuz', kisi: 'ciftci e 58', yer: [P], tek: 1, agir: 4, konu: 'son', kos: gec(8), txt: 'Bir akıl soracağım. Karpuz tohumu elimde. Eksem üç ay ister. Üç ay sonra bu tarla benim tarlam mı olur, sizin mevzi mi? Buğday sormaz bunu, karpuz sorar. Yuvarlanan şeydir, düz yer ister.', sec: [
S('sicak', 'Ek. İlk karpuzu bizim çocuklar kesecek.', 'Kesin de, bıçağı düz tutsunlar. Tamam, bugün ekiyorum. Söz uçar, tohum kalır.', { halk: 5, istih: -1, destek: -1 }, { bayrak: 'karpuz', duygu: 'mutlu' }),
S('sakin', 'Yarısını ek. Öbür yarısında bizim araçlar döner.', 'Yarım tarla, tam karpuz. Sizinkiler dönerken fideye bassa ben anlarım, haberiniz olsun.', { halk: 3, moral: 1, istih: -1 }, { bayrak: 'karpuz' }),
S('durust', 'Üç ay sonrasını ben de bilmiyorum.', 'O zaman ikimiz de ekeriz. Ben karpuz, siz ne ekiyorsanız.', { halk: 2, moral: 2, destek: -1 }, { bayrak: 'karpuz' })] },
{ id: 'ha_mezun2', kisi: 'ogretmen k 44', yer: [O], tek: 1, agir: 4, konu: 'okul', kos: gec(8, 12), txt: 'Son sınıfım on iki kişi. Mezuniyetleri haftaya. Salonun camı yok, piyanonun da üç tuşu eksik. Çocuklar “büyük geceden önce olsun” diyor. Neden dediklerini sormadım. Siz de sormayın, yalnız cevap verin.', sec: [
S('sicak', 'Yarın öğlen olsun. Bandoyu ben gönderirim.', 'Yarın! Kepleri kartondan keseriz. Bando gelsin ama yavaş çalsın, on iki kişi çabuk biter.', { halk: 5, moral: -2, istih: -1 }, { bayrak: 'mezun', duygu: 'mutlu' }),
S('sakin', 'Sığınakta yapın. Akustiği bütün salonlardan iyi.', 'Haklısınız, orada üç tuş eksik de duyulmaz. Kırk sekiz basamağı kepleriyle inecekler.', { halk: 3, destek: 1, moral: -1 }, { bayrak: 'mezun' }),
S('durust', 'Haftaya yapın. Haftaya da burada olacaklar.', 'Bunu onlara aynen söyleyeceğim. Aynen. Sesinizi de taklit ederim gerekirse.', { halk: 4, moral: 1, istih: -1 }, { bayrak: 'mezun' })] },
{ id: 'ha_ampul', kisi: 'esnaf e 47', yer: [M, P], tek: 1, agir: 4, konu: 'isik', kos: gec(10), txt: 'Elektrikçiyim. On gündür tek ampul satmadım, dün kırk iki tane sattım. Kimse takmıyor, dolaba koyuyor. “Karartma kalkınca” diyorlar. Bana sipariş soruyorlar, ben size soruyorum. Kaç koli isteyeyim?', sec: [
S('sicak', 'Bütün şehre yetecek kadar. Hesabını yanlış yapma.', 'O zaman kamyonla isterim. Geri kalırsa sizin karargâhı süslerim, haberiniz olsun.', { halk: 5, istih: -1, gerilim: 1 }, { bayrak: 'ampul', duygu: 'mutlu' }),
S('sakin', 'İki koli iste. Bir de perde satıcısıyla konuş.', 'İki koli, bir perdeci. İhtiyatlısınız. Benim kayınpeder de öyledir, hiç batmadı.', { halk: 2, istih: 2, moral: -1 }, { bayrak: 'ampul' }),
S('durust', 'Tarih veremem. Ama dolaba koyanlar yanılmıyor.', 'Bunu dükkâna yazabilir miyim? Kâğıda? Ampulün yanına asarım.', { halk: 4, destek: -1 }, { bayrak: 'ampul', duygu: 'mutlu' })] },
{ id: 'ha_karli', kisi: 'yasli k 77', yer: [SG, M], tek: 1, agir: 6, konu: 'beyaz', kos: D => GRV('karistir')(D) || G('karistir')(D), txt: 'Televizyon karlanınca eskiden rahmetli yumruk atardı, düzelirdi. Sizin ekranlar da karlanıyormuş. Kime yumruk atıyorsunuz evladım? Atacak kimse yoksa ben gelirim, rahmetliden öğrendim.', sec: [
S('sicak', 'Teyze, bizde mühendis var, dolapla konuşuyor.', 'Konuşmak da olur. Ama önce bir vursun. Aletler nazdan anlamaz.', { halk: 5, istih: -1 }, { duygu: 'mutlu' }),
S('sakin', 'Karın içinden de görüyoruz. Gözümüz alıştı.', 'Alışır. Benim de gözümde perde var, torunumu yine de kalabalıkta bulurum.', { halk: 2, istih: 1, destek: -1 }),
S('durust', 'O yumruğu ekranlara kar yağdırana saklıyoruz.', 'Ha şöyle! Benim yerime de bir tane. Küçük olsun, ben kin tutmam.', { halk: 2, moral: 3, gerilim: 2 }, { duygu: 'mutlu' })] },
{ id: 'ha_ari', kisi: 'cocuk e 9', yer: [O, SG], tek: 1, agir: 6, konu: 'suru', kos: D => GRV('suru')(D) || G('suru')(D), txt: 'Öğretmen “bin tane geliyorlar” dedi. Ben bine kadar saydım, on altı dakika sürdü, dilim yoruldu. Siz bini nasıl sayıyorsunuz? Bir tane atlarsanız ne oluyor?', sec: [
S('durust', 'Atlamamak için yirmi kişi birlikte sayıyoruz.', 'Yirmi kişi... O zaman herkese elli düşüyor. Elli kolay. Ben elliyi gözüm kapalı sayarım.', { halk: 4, istih: 1, destek: -1 }, { duygu: 'mutlu' }),
S('sicak', 'Sen de aşağıdakileri say. Kimse eksik kalmasın.', 'Yüz doksan kişi. Dün saydım. Biri horluyordu, onu iki kişi saydım, çok yer kaplıyor.', { halk: 5, moral: -1 }, { duygu: 'mutlu' }),
S('sakin', 'Bin değil, birer birer geliyorlar. Birer birer bitiyorlar.', 'Bir, bir, bir... Aa, öyle sayınca hiç zor değilmiş.', { halk: 3, moral: 2, istih: -1 })] },
{ id: 'ha_firtina2', kisi: 'balikci k 49', yer: [M, SG, P], tek: 1, agir: 6, konu: 'firtina', kos: D => GRV('uzun')(D) || G('uzun')(D), txt: 'Fırtınada denizci bir şey bilir komutanım, dalga yedili gelir. Yedincisi büyüktür, sonra su biraz susar. Sizin dalgalar kaçlı geliyor? Dört diyorlar. O zaman dördüncüden sonrasını düşünün, ben hep yedinciden sonrasını düşünürüm.', sec: [
S('sicak', 'Dördüncüden sonra ne yaparsınız siz?', 'Ağı toplarım, ellerime üflerim, etrafa bakarım. Herkes orada mı diye. Önce ona bakılır.', { halk: 4, moral: 1, istih: -1 }),
S('sakin', 'Her dalganın arasında rampayı dolduruyoruz.', 'İyi. Biz de suyu boşaltırız arada. Kova elden düşmez, düşerse tekne gider.', { moral: 3, halk: 1, istih: -1 }),
S('durust', 'Dördüncüyü bekliyorum. Sonrası aklıma gelmiyor.', 'Gelsin. Aklına kıyı gelmeyen kıyıya varamaz. Bunu bana anam söylemişti, kıyıda.', { halk: 3, destek: 1, moral: -1 })] },
{ id: 'ha_radyo2', kisi: 'yasli e 74', yer: [SG], tek: 1, agir: 9, konu: 'son', kos: GRV('son'), txt: 'Bu gece radyoyu ben taşıyorum, pilleri de yeni. Herkes “son gece” diyor. Ben iki kere son gece gördüm, ikisinde de sabah oldu. Sabah olunca ilk ben duyarım, çünkü radyo bende. Size de söyleyeyim mi?', sec: [
S('sicak', 'Söyle. Ama önce yanındakilere, sonra bana.', 'Yanımda dört yüz kişi var. Size sıra öğlene gelir. Olsun, öğlen de sabahtır.', { halk: 5, moral: 1, istih: -1 }, { duygu: 'mutlu' }),
S('durust', 'Ben de o sabahı ilk senden duymak isterim.', 'O zaman hattınızı boş tutun. Radyocu olmak kolay iş değilmiş, elim terledi.', { halk: 3, moral: 2, destek: -1 }),
S('sakin', 'Pilleri idareli kullan, gece uzun.', 'İki takım yedeğim var. Biri çorabımda. Bu işin acemisi değilim komutanım.', { istih: 2, halk: 2, moral: -1 })] },
{ id: 'ha_donelim', kisi: 'ciftci k 36', yer: [M, O], tek: 1, agir: 4, konu: 'koy', kos: gec(9, 12), txt: 'Köyden geleli on gün oldu, okulun spor salonunda yatıyoruz. Dün gece babam eşyaları bağladı. “Dönelim, tavuklar bizi unutur” diyor. Ben dönmek istiyorum, korkuyorum da. Hangisi doğru, siz söyleyin.', sec: [
S('durust', 'Bu gece değil. Dönülecek günü ben size söylerim.', 'Tamam. Eşyalar bağlı kalsın ama, babam çözerse bir daha bağlayamaz.', { halk: 3, istih: 1, moral: -1 }),
S('sicak', 'Tavuklara biri bakıyor. Oradaki nöbetçi köylü çocuğu.', 'Yumurtaları yiyor mudur? Yesin. Yalnız kırmızısı ısırır, ona söyleyin.', { halk: 5, moral: -1, istih: -1 }, { duygu: 'mutlu' }),
S('sakin', 'Baban bir gün önden gitsin, baksın, gelsin.', 'Gidip bakmaz o, gidip kalır. İkisini de yapar. Peki, bir gün.', { halk: 2, destek: 1, istih: -1 })] },
{ id: 'ha_ses', kisi: 'esnaf e 62', yer: [M, P], agir: 3, konu: 'gece', kos: D => temiz(D) && ['gece', 'safak'].includes(D.son.tod), txt: '{Dun} uyandım, bir şey eksikti. Dinledim, dinledim, sessizlik. Sirenden sonra bir patlama bekler insan, gelmedi. Hanımı uyandırdım “bir şey olmadı” diye. Kadın bana kızdı, bunun için uyandırılır mı dedi.', sec: [
S('sicak', 'Uyandırılır. Bundan iyi haber mi var?', 'Ben de öyle dedim! Sonra ikimiz de uyuyamadık, çay koyduk. Sebepsiz çayın tadı başkaymış.', { halk: 5, destek: -1 }, { duygu: 'mutlu' }),
S('durust', 'O sessizlik için yetmiş kişi ayaktaydı.', 'Yetmiş... O zaman bu çay da onlara. Şu paketi alın, kırma, tavşan kanı.', { moral: 5, halk: 1, istih: -1 }, { duygu: 'mutlu' }),
S('sakin', 'Bu akşam yine erken inin. Her gece böyle olmaz.', 'İneriz. Bu sefer hanımı bırakırım uyusun, sabah söylerim.', { halk: 1, istih: 2, moral: -1 })] },
{ id: 'ha_cam', kisi: 'yasli k 66', yer: [M, P], agir: 4, konu: 'hasar', duygu: 'yorgun', kos: kayb, txt: '{Dun} bizim sokağın bütün camları indi. Sabah hepimiz süpürdük, kimse konuşmadı. Yalnız bir ses vardı, cam sesi, bütün sokak boyunca. Size kızmaya geldim. Yüzünüzü görünce unuttum. Siz de mi uyumadınız?', sec: [
S('durust', 'Uyumadım. Kızabilirsiniz, yeri burası.', 'Kızdım o zaman. Geçti. Üç gün sonra bir daha kızarım, o zamana kadar cam takılsın.', { halk: 4, moral: -1, destek: -1 }),
S('sicak', 'Süpürgelerin yanına ben de geleyim.', 'Gelin. Köşedeki boş, sahibi hastanede. Hafif yarası var, süpürgesini merak ediyor.', { halk: 6, istih: -2, moral: -1 }),
S('sakin', 'Camcılar öğlene sizin sokakta olacak.', 'Numaralarımız belli, dokuzdan kırk bire. Kırk birdeki yalnız yaşıyor, ondan başlasınlar.', { halk: 4, para: -2200 })] }
);
OLAY.basin.push(
{ id: 'ba_odenek', kisi: 'g_suna', tek: 1, agir: 6, konu: 'para', kos: ist('odenek', 2), txt: 'Ordunun ödeneği her sabah yatıyor, onu biliyoruz. Siz üstüne bir de ek istemişsiniz, gelmiş. Miktarını sormuyorum, söylemezsiniz. Şunu soruyorum, akşam yemeğinden önce neye dönüşecek o para?', sec: [
S('durust', 'Bir bataryaya, bir de siperin betonuna. Fişini görürsünüz.', 'Beton fişi mi? Komutan, siz benim gazetecilik anlayışımı biliyorsunuz.', { halk: 3, destek: 1, istih: -2 }, { duygu: 'mutlu' }),
S('sakin', 'Harcanınca söylerim. Harcanmadan söylenen para uçar.', 'Uçan paraları yazdığım bir dosya var, kalın. Sizin adınızı kapağına yazdım, boş.', { destek: 3, halk: -1 }),
S('sicak', 'Bir kısmı da mürettebatın yemeğine. Ek ödenek dediğin et demek.', 'Et. Bunu başlığa koyarım. Okurun yarısı kızar, yarısı acıkır.', { moral: 4, halk: 1, destek: -2 })] },
{ id: 'ba_takviye', kisi: 'g_cem', tek: 1, agir: 6, konu: 'baskent', kos: ist('batarya', 1), txt: 'Şehre yeni bir batarya gelmiş, herkes gördü, kimse görmemiş gibi yapıyor. Ekranda ne diyeyim? “Hiçbir şey gelmedi” dersem gülerler. “Geldi” dersem siz kızarsınız.', sec: [
S('sicak', '“Misafirimiz var, çayları bizden” deyin.', 'Harika! Arka planda çaydanlık çekerim. Karşı taraf çaydanlığı incelesin dursun.', { halk: 4, istih: -1, destek: -1 }, { duygu: 'mutlu' }),
S('sert', 'Hiçbir şey demeyin. Görmeyenler de görmesin.', 'Peki. O zaman hava durumunu uzatırım. Hava durumunda herkes bana bir şey ima ediyorum sanıyor.', { istih: 3, halk: -2 }),
S('durust', 'Geldi deyin. Yerini sormayın, sayısını yazmayın.', 'Geldi, nokta. Meslek hayatımın en kısa haberi. Yavaş yavaş okurum, süre dolsun.', { halk: 3, moral: 1, istih: -2 })] },
{ id: 'ba_turna', kisi: 'g_ilgin', tek: 1, agir: 5, konu: 'kagit', kos: once('turna', 4), txt: 'Elime bir kılavuzun fotokopisi geçti. “Füze, sazlıktan kalkan turna gibi yuvasını terk eder.” Şiir sayfamıza koyalım dedik. Gizli belge mi bu, edebiyat mı? Editörüm ikisinden de korkuyor.', sec: [
S('sicak', 'Edebiyat. Yalnız arkasında durmayın.', 'Bu cümleyi de aldım, altına koyuyorum. Şairi de bulduk, sizin kantinde tost yiyormuş.', { halk: 5, istih: -2 }, { duygu: 'mutlu' }),
S('sert', 'Gizli. Ama ilk mısrayı yayımlayabilirsiniz.', 'Bir mısra. Tamam. Zaten iyi şiir bir mısrada anlaşılır, gerisi teknik bilgi.', { istih: 2, halk: 2, moral: -1 }),
S('sakin', 'Savaştan sonra bastırırız, ciltli olur.', 'Ön siparişi şimdiden açıyorum. Mahallede on yedi kişi istedi, biri topçuymuş.', { halk: 3, destek: 1, istih: -1 }, { duygu: 'mutlu' })] },
{ id: 'ba_karsi', kisi: 'g_ines', tek: 1, agir: 4, konu: 'karsi', kos: gec(9), txt: 'Karşı tarafın gazetesini getirdim. On gün önce birinci sayfa zaferdi. Dün birinci sayfa patates fiyatıydı. İkinci sayfada bir öğretmen ilanı, “sınıfta dokuz çocuk kaldı, gelen olursa sevinirim.” Ne okuyorsunuz burada?', sec: [
S('durust', 'Yorulmuş bir ülke. Bizimkine benziyor.', 'Bunu iki dilde yazacağım. Aynı cümle, iki gazetede. Bakalım hangisi önce kızar.', { halk: 2, gerilim: -5, destek: -3 }),
S('sakin', 'Dokuz çocuğu okudum. Orada durdum.', 'Ben de orada durmuştum. İlanı kestim, cüzdanımda.', { gerilim: -4, halk: 1, moral: -1 }),
S('sert', 'Patates yazan gazete, füzeyi saklıyordur.', 'Belki. Patatesin arka sayfasında tren tarifesi değişmiş. Onu da size bırakıyorum.', { istih: 4, gerilim: 2, halk: -1 })] },
{ id: 'ba_bosoda', kisi: 'g_macide', tek: 1, agir: 4, konu: 'son', kos: gec(10), txt: 'Bu odaya savaşın ilk gününden beri her sabah geliyoruz. Aynı sandalyeler, aynı çatlak bardak. Dün düşündüm, savaş bitince buraya kim gelecek? Kimse gelmesin isterim. Ama bardağı özleyeceğim. Siz neyi özleyeceksiniz, komutan?', sec: [
S('durust', 'Hiçbirini. Belki sizin ilk soruyu.', 'İlk soruyu ben hep yolda uydururum. Bunu yazmayacağım, kendime saklıyorum.', { halk: 3, moral: 1, istih: -1 }),
S('sicak', 'Herkesin aynı anda sustuğu o saniyeyi.', 'O saniye bir tek burada var, haklısınız. Hiçbir düğünde bulamadım.', { moral: 3, halk: 2, destek: -1 }),
S('sakin', 'Önce bitsin. Özlemesi kolay iş.', 'Kolay sanıyorsunuz. Kırk yılda üç savaş yazdım, üçünün de bardağı duruyor bende.', { destek: 2, istih: 1, halk: -1 })] },
{ id: 'ba_ustuste', kisi: 'g_ilgin', agir: 6, konu: 'gece', duygu: 'endiseli', kos: D => kayb(D) && kayipGece(D) > 1, txt: D => `Sokaktan soru topladım, yüz kırk mesaj geldi. Hepsi aynı soru, başka başka kelimelerle. En kısasını okuyorum. “${kayipGece(D)} kötü gece oldu. Kaldı mı?” Altında ad yok, yalnız bir kapı numarası.`, sec: [
S('durust', 'Kaldı. {Bugece} bir tanesini geri almaya çalışacağız.', 'Aynen yazıyorum. Kapı numarasına da ayrıca yollarım, on dokuz numara.', { halk: 5, moral: -1, destek: -1 }),
S('sakin', 'Hatayı bulduk. Yerini söyleyemem, bulduk.', 'Bulunan hata saklanır mı komutan? Tamam. “Bulmuşlar” yazarım, altına da soru işareti koymam.', { halk: 2, destek: 2, moral: -1 }),
S('sicak', 'O kapıya bu akşam ben uğrarım.', 'Ciddi misiniz? Ciddisiniz. Kamera almıyorum yanıma. Bunu bir daha hiç kimseye yapmam, bilin.', { halk: 6, istih: -2, destek: -2 })] },
{ id: 'ba_iyiseri', kisi: 'g_rauf', tek: 1, agir: 5, konu: 'gece', kos: D => w(D) && kayipGece(D) === 0 && D.bitti >= 4, txt: D => `Köşemde yirmi yıldır komutan eleştiririm. ${D.bitti} gecedir yazacak kusur bulamıyorum, okurlar gazeteye telefon ediyor, hasta mıyım diye. Bana bir hata verin. Küçük olsun, yeter ki sizin olsun.`, sec: [
S('durust', 'İkinci dalgada bir bataryayı geç yükledim. Yazın.', 'Dakikası da var mı? Üç dakika. Oh. Yazım geri geldi, sağ olun.', { halk: 3, moral: 1, destek: -2 }, { duygu: 'mutlu' }),
S('sicak', 'Çayı soğuk içiyorum. Bundan büyüğü yok.', 'Çay! Üç yüz kelime çıkar bundan. Bizim zamanımızda termos emirle taşınırdı.', { halk: 4, istih: -1 }, { duygu: 'mutlu' }),
S('sert', 'Kusuru arayan bulur. Ben size yardım etmem.', 'İşte bu. Kibir. Buldum! Teşekkür ederim, yarın okursunuz.', { moral: 2, destek: 1, halk: -2 }, { duygu: 'mutlu' })] }
);
const manset = (id, agir, kos, m, s, resim) => OLAY.manset.push({ id: 'ma_' + id, agir, kos, m, s, resim });
const st = n => D => w(D) && D.son.yildiz === n, /* won and hardly anything came through */ SAG = (...f) => ve(w, D => D.gecen < 3 && D.can > .85, ...f), KAZ = (...f) => ve(w, ...f), KAY = (...f) => ve(kayb, ...f);
manset('sifir1', 4, temiz, '{DUN} KİMSE GEÇEMEDİ', '{vur} hedef havada kaldı, {yere} bir parça bile düşmedi. Sığınaktan çıkanlar önce göğe, sonra birbirine baktı.', 'gece');
manset('sifir2', 4, temiz, 'SIFIR', 'Bu sabah manşete koyacak başka bir sayı bulamadık. {Yerde} kırılan tek şey bir çay bardağı.', 'batarya');
manset('sifir3', 3, temiz, 'KAPI KAPALIYDI', '{vur} kez çalındı, bir kez bile açılmadı. Mürettebat sabah kahvaltısını ayakta yaptı, sonra ayakta uyudu.', 'batarya');
manset('sifir4', 3, temiz, 'EKMEK VAKTİNDE ÇIKTI', '{Dun} {yerde} ne cam kırıldı ne çatı uçtu. Sabahın en büyük haberi, fırının vaktinde açılması.', 'halk');
manset('sifir5', 3, ve(temiz, D => D.vur > 12), '{vur} GELDİ, SIFIR GEÇTİ', 'Hesabı üç kere yaptık, sonuç değişmedi. {Yer} ayakta, sayaç sıfırda.', 'gece');
manset('uc1', 2, st(3), '{YER} RAHAT BİR NEFES ALDI', '{vur} hedef düşürüldü. Hasar yok denecek kadar az, uyku her zamankinden biraz fazla.', 'halk');
manset('uc2', 2, st(3), 'HAT SAĞLAM', 'Savunma {yeri} bırakmadı. Karargâhtan gelen bildiri iki satır, ikisi de iyi haber.', 'batarya');
manset('uc3', 2, st(3), 'SİREN SUSTU, ŞEHİR UYANDI', '{Dunku} baskından geriye bu sabah yalnız süpürge sesleri kaldı. {Yerde} iş kaldığı yerden sürüyor.', 'halk');
manset('uc4', 2, st(3), 'IŞIKLAR GÖKTE KALDI', 'Balkondan bakmak yasaktı, herkes gördü. {vur} parlama, ardından uzun bir sessizlik.', 'gece');
manset('iki1', 2, st(2), 'TUTTUK', '{Yer} birkaç yerinden sıyrık aldı ama ayakta. {vur} hedef düştü, {gecen} tanesi yolunu buldu.', 'batarya');
manset('iki2', 2, st(2), '{YER} YORGUN AMA AYAKTA', 'Sabah ilk iş kırık camlar süpürüldü. İkinci iş çay demlendi.', 'halk');
manset('iki3', 2, st(2), 'ZOR AMA OLDU', 'Savunma {dun} terledi. {gecen} isabet var, yıkılan yer az, konuşulacak şey çok.', 'mudahale');
manset('iki4', 2, st(2), 'YARISI ŞANS, YARISI UYKUSUZLUK', 'Bir subay {dunu} böyle anlattı. Adını vermedi, sorunca da biraz düşündü.', 'karargah');
manset('bir1', 2, st(1), 'DİŞİMİZLE TUTTUK', '{Yer} düşmedi ama çok yara aldı. {gecen} isabetin izini silmek günler alacak.', 'duman');
manset('bir2', 2, st(1), 'KIL PAYI', 'Bir dakika geç kalınsaydı bu gazetenin manşeti başka olurdu. {Yerde} onarım sabah başladı.', 'mudahale');
manset('bir3', 2, st(1), '{YER} ÇOK YARALI, AMA BİZİM', 'Hat tutuldu, bedeli ağır. İtfaiye son yangını güneş doğarken söndürdü.', 'duman');
manset('gen1', 1, w, 'BİR BASKIN DAHA GEÇTİ', 'Bugün de çöpler toplandı, postalar dağıtıldı, çocuklar geç kaldı. {Yer} yerinde duruyor.', 'halk');
manset('gen2', 1, ve(w, D => D.vur > 3), '{vur} HEDEF GÖKTE KALDI', '{Yer} üstündeki savunma uzun sürdü, ekipler şimdi rampaları dolduruyor. Kahvaltı ayakta.', 'batarya');
manset('gen3', 1, w, 'NÖBET SÜRÜYOR', '{Dun} gözünü gökten ayırmayanlar vardı. Bugün uyku sırası onlarda, uyandırmayın.', 'gece');
manset('gen4', 1, w, 'BU SABAH DA AÇIĞIZ', 'Bakkal, berber, okul kantini, gazetemiz. {Dun} gelenler gitti, biz buradayız.', 'halk');
manset('elle', 4, ve(w, D => D.son.elle > 2), 'KOMUTAN ATIŞA KENDİ GEÇTİ', D => `Karargâh doğruladı, ${D.son.elle || 0} hedefi bizzat komutan vurmuş. Ekip “Eli iyi ama her atışta masaya vuruyor” dedi.`, 'karargah');
manset('siginak', 3, ve(w, D => D.son.siginak > .8), 'ŞEHİR ÜÇ DAKİKADA YERİN ALTINDA', 'Siren çalınca neredeyse herkes sığınağa indi. Oyalananları komşuları indirdi.', 'halk');
manset('siginakbos', 3, ve(oldu, D => D.son.siginak < .45 && D.gecen > 0), 'SİREN ÇALDI, BALKONLAR DOLDU', 'Yetkililer yalvarıyor, seyretmeyin, inin. {Dun} her iki kişiden biri yukarıda kaldı.', 'gece');
manset('iha1', 3, KAZ(T('iha')), 'MOTOSİKLET SESLERİ SUSTU', 'Küçük uçaklar kalabalık geldi. {vur} tanesinin parçaları tarlalardan toplanıyor, köylü hurdasını istiyor.', 'gece');
manset('iha2', 3, SAG(T('iha')), 'SÜRÜ YOLUNU BULAMADI', '{Yere} gelen insansız uçaklar top ateşine takıldı. En pahalı şey, uykusuz geçen saatler oldu.', 'batarya');
manset('iha3', 3, KAY(T('iha')), 'KÜÇÜKTÜLER, ÇOKTULAR', 'Biri düştü, ikisi geçti. {Yerde} savunma ucuz uçakların kalabalığına yetişemedi.', 'duman');
manset('seyir1', 3, SAG(T('seyir')), 'VADİDEN GELDİLER, VADİDE KALDILAR', 'Alçaktan süzülen füzeleri önce çobanlar gördü, sonra bataryalar. {vur} hedef düştü.', 'mudahale');
manset('seyir2', 3, SAG(T('seyir')), 'ALÇAKTAN UÇAN YAKALANDI', 'Ağaç boyunda gelen füzeler {yere} ulaşamadı. Üç köyde çatı kiremidi uçtu, sahipleri kızgın.', 'batarya');
manset('seyir3', 3, KAY(T('seyir')), 'TEPENİN ARKASINDAN GELDİLER', 'Radar geç gördü, bataryalar geç kaldı. {Yer} sabaha dumanla uyandı.', 'duman');
manset('bal1', 3, KAZ(T('balistik'), D => D.vur > 1), 'OTUZ SANİYEDE BİTTİ', 'Füze yukarıdan geldi, karar aşağıda verildi. {Yer} üstünde {vur} parlama sayıldı.', 'gece');
manset('bal2', 3, SAG(T('balistik')), 'YILDIZ KAYDI SANDIK', 'Dilek tutanlar oldu. {vur} füze {yere} varmadan söndü, dilekler tutmuş sayılır.', 'gece');
manset('bal3', 3, KAY(T('balistik')), 'SİRENLE PATLAMA ARASI ELLİ SANİYE', 'İnebilen indi. {Yerde} arama ve onarım sürüyor, komutanlık yeni önleyici istedi.', 'duman');
manset('hava1', 3, SAG(T('hava')), 'GÖK BİZDE KALDI', 'Savaş uçakları {yere} yaklaşamadan döndü. Dönemeyenler de oldu, paraşütler sayıldı.', 'gece');
manset('hava2', 3, KAY(T('hava')), 'EKRANLAR BEYAZA DÖNDÜ', 'Karıştırıcı uçaklar radarı körletti, ardından bombalar geldi. {Yerde} hasar büyük.', 'duman');
manset('arh1', 3, KAZ(T('arh')), 'RADAR SUSTU, FÜZE ŞAŞIRDI', 'Ekipler yayını tam vaktinde kesti. Radar avcısı füzeler boş tarlaya düştü, tarla sahibi tazminat istiyor.', 'batarya');
manset('arh2', 3, KAY(T('arh')), 'GÖZÜMÜZE NİŞAN ALDILAR', 'Radar yayınının üstüne gelen füzeler {yerde} geceyi kör geçirtti. Yedek radar yolda.', 'karargah');
manset('gemi1', 3, SAG(T('gemi')), 'DENİZDEN GELEN DENİZDE KALDI', 'Gemisavar füzeler kıyıya varamadı. Balıkçılar sabah denize çıktı, ilk ağdan metal parçası geldi.', 'liman');
manset('gemi2', 3, KAZ(T('gemi')), 'UFUK BU SABAH BOŞ', 'Gri gölgeler gece çekildi. {Yerde} vinçler çalışıyor, martılar geri döndü.', 'liman');
manset('gemi3', 3, KAY(T('gemi')), 'SUYU YALAYARAK GELDİLER', 'Geç göründüler, geç vuruldular. {Yerde} iki iskele kullanılamıyor.', 'liman');
manset('karma1', 3, KAZ(T('karma')), 'HER BOYDAN GELDİLER', 'Küçüğü topla, büyüğü füzeyle karşılandı. {Yerde} gece uzun, liste kabarık, sonuç iyi.', 'batarya');
manset('karma2', 3, KAY(T('karma')), 'ÜÇ YÖNDEN BİRDEN', 'Uçak, seyir füzesi, balistik. Savunma ikisini tuttu, üçüncüsü {yeri} buldu.', 'duman');
manset('doy1', 3, KAZ(T('doygun')), 'GÖKTE YER KALMADI', '{Dun} her yönden, aynı anda. {vur} hedef düştü. Sayan memurun kalemi bitti, yenisi verildi.', 'gece');
manset('doy2', 3, KAY(T('doygun')), 'HEPSİNE YETİŞEMEDİK', 'Bu cümle karargâhın kendi bildirisinden. {gecen} isabet var, {yerde} herkes sokakta.', 'duman');
manset('ay1', 3, SAG(Y('Aydınkale')), 'KÖPRÜ YERİNDE, ŞEHİR YERİNDE', 'Aydınkale iki yakasıyla birden ayakta. Sabah köprüden ilk geçen, süt kamyonu oldu.', 'halk');
manset('ay2', 3, KAY(Y('Aydınkale')), 'KÖPRÜNÜN İKİ YAKASI DA YARALI', 'Camlar sokakta, insanlar kapıda. Belediye bandoya değil, süpürgeye çağırıyor.', 'duman');
manset('li1', 3, SAG(Y('Liman')), 'TAHIL GEMİSİ YANAŞTI', 'Bütün gece açıkta bekledi, sabah iskeleye bağlandı. Kaptanı “Işığınızı gördük, güzel attınız” dedi.', 'liman');
manset('li2', 3, KAY(Y('Liman')), 'LİMANDA VİNÇLER SUSTU', 'İki iskele kapalı, gemiler açıkta. Ekmek var, ama un hesabı bugünden yapılıyor.', 'liman');
manset('sa1', 3, SAG(Y('Şahinkaya')), 'ŞAHİNLER YUVADA, YUVA SAĞLAM', 'Ana üs geceyi atlattı. Pist sabah adım adım yürünüp bakıldı, ilk uçak yedide kalktı.', 'batarya');
manset('sa2', 3, KAY(Y('Şahinkaya')), 'PİSTTE ÇUKUR VAR', 'Şahinkaya ağır hasar aldı. İstihkâm “akşama düzeltiriz” dedi, akşam da saatle ölçülüyor.', 'duman');
manset('il1', 3, SAG(Y('Ilıca Santrali')), 'IŞIKLAR BU AKŞAM DA YANACAK', 'Ilıca Santrali yara almadan çıktı. Aydınkale’de asansörler çalışıyor, onuncu kattakiler rahat.', 'gece');
manset('il2', 3, KAY(Y('Ilıca Santrali')), 'ŞEHİR MUM IŞIĞINDA', 'Santral durdu. Kesinti listesi üçüncü sayfada, mum fiyatları için bakkalınızla konuşun.', 'gece');
manset('ra1', 3, SAG(Y('Körfez Rafinerisi')), 'ALEV YALNIZ BACADA', 'Rafineri çalışıyor. İşçiler vardiyayı bırakmadı, yemekhanede bu öğlen kuru fasulye var.', 'batarya');
manset('ra2', 3, KAY(Y('Körfez Rafinerisi')), 'RAFİNERİ YANIYOR', 'İtfaiye dokuz saattir başında. Yakıt karneye bağlanabilir, bisikletlerin lastiğini şişirin.', 'mudahale');
manset('ka1', 3, SAG(Y('Karasu Barajı')), 'GÖVDEDE ÇATLAK YOK', 'Karasu Barajı tutuldu. Ovadaki yedi köy bu sabah hayvanını tepeden indirdi.', 'halk');
manset('ka2', 3, KAY(Y('Karasu Barajı')), 'OVA TEPELERE ÇEKİLDİ', 'Barajda hasar var, kapaklar kontrollü açıldı. Yedi köy güvende, tarlalar su altında.', 'duman');
manset('kl1', 3, SAG(Y('Kalkan')), 'KALKANI VURMAYA GELDİLER', 'Harekât merkezinin kapısına dayandılar, kapıdan döndüler. İçeride çay yarım kalmış, sonra tamamlanmış.', 'karargah');
manset('kl2', 3, KAY(Y('Kalkan')), 'KARARGÂH KARANLIKTA ÇALIŞIYOR', 'Harekât merkezi ağır hasarlı. Komuta yedek odaya taşındı, harita elle çiziliyor.', 'karargah');
manset('g_ilk', 5, KAZ(G('ilk')), 'İLK SİREN', 'Şehir dün ilk defa işini bırakıp göğe baktı. Savunma sınavı geçti, kimse sınavın bittiğini sanmasın.', 'halk');
manset('g_deniz', 4, SAG(G('deniz')), 'KIYI ÖĞLEN VAKTİ KARARDI', 'Batıdaki donanmanın füzeleri deniz üstünde söndü. Sahilde oynayan çocuklar bir saat sonra geri döndü.', 'liman');
manset('g_muttefik', 4, KAZ(G('muttefik')), 'İKİ BAYRAK, BİR RAMPA', 'Müttefik ekiplerle ilk ortak gece. Telsizde iki dil konuşuldu, çayda anlaşıldı.', 'batarya');
manset('g_kor', 4, SAG(G('kor')), 'SİSİN İÇİNDE EL YORDAMIYLA', 'Kimse kimseyi görmedi, radar gördü. Karasu’da şafak sessiz söktü. Sis kalkınca baraj yerindeydi.', 'gece');
manset('g_kuzey', 4, KAZ(G('kuzey')), 'YAĞMUR ALTINDA NÖBET', 'Yeni gelen bataryalar Aydınkale’de ilk sınavını verdi. Islanmayan tek şey barut diyorlar, o da şüpheli.', 'batarya');
manset('g_dogu', 4, SAG(G('dogu')), 'UZAK HAT YAKIN KORUDU', 'Uzun menzilli bataryalar uçakları santralden çok önce karşıladı. Aydınkale yalnız uzak bir gürültü duydu.', 'gece');
manset('g_suru', 5, KAZ(G('suru')), 'ARI KOVANI BOŞ DÖNDÜ', 'Binden az, yüzden çok. Sayı tartışmalı, sonuç değil. Rafineri sabah vardiyasına zamanında başladı.', 'batarya');
manset('g_uzun', 5, KAZ(G('uzun')), 'EN UZUN GECE BİTTİ', 'Fırtına, dört dalga, tek liman. Sabah altıda rüzgâr da ateş de aynı dakikada durdu.', 'mudahale');
manset('g_son1', 30, ve(KAZ(G('son')), D => D.gerilim < 40), 'SESSİZLİK', 'Son hat tutuldu. Karşı taraf bu sabah telefona kendisi sarıldı. Yazacak çok şey var, bugün yazmayacağız.', 'halk');
manset('g_son2', 28, ve(KAZ(G('son')), temiz), 'BİTTİ', 'Son geceden tek füze geçmedi. Siren direğinin altında çocuklar ip atlıyor.', 'halk');
manset('g_son3', 25, KAZ(G('son')), 'SON HAT TUTULDU', 'Karargâhlarında ne varsa gönderdiler. {vur} tanesi havada kaldı, şehir yerinde. Bugün herkes sokakta.', 'halk');
manset('g_sonk', 12, KAY(G('son')), 'SON SÖZ SÖYLENMEDİ', 'Aydınkale ağır yaralı, ama pes eden yok. {Bugece} yeniden denenecek.', 'mudahale');
manset('yari', 3, KAZ(D => D.bitti === 7), 'YOLUN YARISI', 'Yedi büyük baskın, yedi sabah. Uzun yolun ortasında durup geriye bakmak istedik, siren çaldı.', 'karargah');
manset('ucuncu', 2, KAZ(D => D.bitti >= 9), 'ALIŞTIK DEMEYE DİLİMİZ VARMIYOR', 'Ama çantalar kapının yanında, ayakkabılar bağlı. {Yer} bir geceyi daha geride bıraktı.', 'halk');
manset('yen1', 2, kayb, '{YER} YARALI', 'Hat yarıldı. {gecen} isabet var. Karargâh hatanın nerede olduğunu biliyor, {bugece} yeniden kurulacak.', 'duman');
manset('yen2', 2, kayb, 'DÜŞTÜK, KALKIYORUZ', 'Bunu yazmak kolay değil. {Yeri} {dun} tutamadık. Bu sabah ilk kamyon enkaza değil, onarıma gitti.', 'mudahale');
manset('yen3', 2, kayb, 'BİR SÜPÜRGE, BİR KÜREK', '{Yer} çevresinde herkes elinde bir şeyle geldi. Kimse çağırmamıştı.', 'mudahale');
manset('yen4', 2, kayb, 'UZUN SÜRDÜ', 'Ve kötü bitti. Komutanlık istifa sorularına tek cümleyle cevap verdi, “Önce şehir.”', 'karargah');
manset('yen5', 2, kayb, 'KAYBETTİK, YAZIYORUZ', 'Bu gazete kötü haberi de büyük harfle yazar. {Yer} vuruldu, insanlarımız sığınakta, yeniden başlıyoruz.', 'duman');
manset('yen6', 2, ve(kayb, D => D.yarali > 8), 'HASTANE ÇARŞAF İSTİYOR', '{yarali} hafif yaralı var. Listede battaniye de yazıyor, bir de kalın harflerle “sabır”.', 'mudahale');
manset('yen7', 2, ve(kayb, D => D.halk < 45), 'HALK SORUYOR', '“Neredeydiniz?” Meydandaki pankartta yalnız bu yazıyordu. Karargâh bugün cevap verecek.', 'halk');
manset('kar1', 3, KAZ(D => D.karsilik === 1), 'KARŞI TARAFTA BİR ALAN SUSTU', 'Vurulan yerden bir süre füze kalkamayacak. Karargâh “bir gece kazandık” diyor, sevinç göstermiyor.', 'karargah');
manset('kar2', 3, KAZ(D => D.karsilik > 1), 'KARŞILIK VERİLDİ', '{karsilik} askerî hedef vuruldu. Bundan sonrasının daha sakin mi, daha sert mi olacağını kimse bilmiyor.', 'karargah');
manset('kar3', 3, ve(oldu, D => D.karsilik > 0 && D.gerilim > 60), 'ONLAR DA CEVAP VERECEK', 'Vurduk, sınırın öte yanında yeni katarlar yola çıktı. Uzmanlar {bugece} sığınağa erken inin diyor.', 'gece');
manset('kar4', 3, ve(w, D => D.karsilik === 0 && D.gerilim < 45), 'ATMADIK, TUTTUK', 'Karargâh yalnız savundu, sınırın ötesine tek füze gitmedi. Meydanda kızan da var, rahat uyuyan da.', 'batarya');
manset('siv1', 9, ve(oldu, D => D.sivil > 0), 'O SOKAK', 'Bizim bir füzemiz sınırın öte yanında evlerin arasına düştü. Bugün bu sayfada sevinç yok.', 'duman');
manset('siv2', 8, ve(oldu, D => D.sivil > 0), 'BU BİZİM AYIBIMIZ', 'Karargâh hatayı kabul etti. Savaşta da susulacak yer vardır, bugün orada duruyoruz.', 'karargah');
manset('kay1', 2, KAZ(D => D.kayip > 1), 'DEMİR GİTTİ, İNSAN KALDI', '{kayip} araç kaybedildi, mürettebat sağ. Bir çavuş yanan aracın kapı kolunu cebine koymuş.', 'mudahale');
manset('kay2', 2, KAZ(D => D.kayip === 1), 'BİR ARAÇ EKSİK, KADRO TAM', 'Vurulan bataryanın ekibi sabah yoklamasında sıradaydı. Yoklama iki kere yapıldı, sırf duymak için.', 'batarya');
manset('yar1', 3, KAZ(D => D.yarali > 8), 'YARALILAR İYİYE GİDİYOR', '{yarali} kişi hafif yaralı. Başhemşire “Koridorda gürültü yapmayın, en ağır hastam uykusuzluk” dedi.', 'mudahale');
manset('yar2', 3, KAZ(D => D.yarali === 0 && D.gecen > 0), 'CAM KIRILDI, KİMSE ÇİZİLMEDİ', '{gecen} isabete rağmen acil servis boş geçti. Sebebi tek cümle, herkes aşağıdaydı.', 'halk');
manset('hal1', 2, KAZ(D => D.halk > 74), 'KAPILARA ÇİÇEK BIRAKIYORLAR', 'Bataryaların tel örgüsü dün çiçekle doldu. Nöbetçiler vazo arıyor, miğfer kullanıyor.', 'halk');
manset('hal2', 2, ve(oldu, D => D.halk < 40), 'SABIR DA BİR STOKTUR', 'Ve azalıyor. Dün üç mahallede tencere çalındı. Karargâhın bir cevabı olmalı.', 'halk');
manset('mor1', 2, KAZ(D => D.moral > 78), 'TELSİZDE TÜRKÜ VAR', 'Bataryalar birbirine nöbet değişiminde türkü söylüyor. Detone olan da var, susturan yok.', 'batarya');
manset('mor2', 2, ve(oldu, D => D.moral < 40), 'ONLAR DA İNSAN', 'Mevzilerde uyku iki saate indi. Hekimler uyarıyor, yorgun göz yanlış görür.', 'karargah');
manset('des1', 2, ve(oldu, D => D.destek < 35), 'BAŞKENTTE SOĞUK RÜZGÂR', 'Karargâh ne isterse yarısı geliyor. Komutan “yarısıyla da tutarız” dedi, sonra öteki yarıyı bir daha istedi.', 'karargah');
manset('des2', 2, KAZ(D => D.destek > 75), 'BAŞKENT ARKASINDA', 'Karargâhın bütün istekleri üst sınırdan onaylandı. Maliye bakanı “kuruşu kuruşuna soracağım” diye ekledi.', 'karargah');
manset('ger1', 3, KAZ(D => D.gerilim < 30), 'SINIRDA İLK SESSİZ ÖĞLEN', 'Karşı taraftan ateş gelmedi, bizden de gitmedi. Askerler sessizliği dinledi, garip buldu.', 'gece');
manset('ger2', 3, ve(oldu, D => D.gerilim > 66), 'İP GERİLDİ', 'Her iki taraf da yeni birlik kaydırıyor. Büyükelçiler valiz topluyor, manavda konserve bitti.', 'karargah');
manset('ger3', 2, KAZ(D => D.gerilim < 40 && D.bitti > 7), 'TELEFON HATTI YENİDEN AÇILDI', 'İki taraf arasında on dakikalık bir görüşme yapıldı. Kimse ne konuşulduğunu söylemiyor, bu bile iyi haber.', 'karargah');
manset('i_mektup', 5, ve(w, once('yuzMektup', 3)), 'YÜZ MEKTUP SINIRI GEÇTİ', 'Bir öğretmenin sorusuna verilen cevap, karşı tarafta yüz zarf oldu. Zarfların yarısı açık geldi.', 'halk');
manset('i_pilot', 5, ve(w, once('pilotMektup', 3)), '“YAŞIYORUM, YEMEK FENA DEĞİL”', 'Hastanedeki esir pilotun iki satırı annesine ulaştı. Hastane aşçısı yorum yapmadı, ağladı.', 'mudahale');
manset('i_macide', 4, ve(w, once('macideYazi', 2)), 'BATARYADA BİR GECE', 'Macide Ergun, bir geceyi ateş emrinin yanında geçirdi. “En genci on dokuz yaşındaydı.”', 'batarya');
manset('i_tekne', 4, ve(w, once('tekneNobet', 3)), 'ON DÖRT TEKNE, ON DÖRT GÖZ', 'Balıkçılar gece nöbetinde. Alçaktan geçeni önce onlar görüyor, sonra balık tutuyorlar.', 'liman');
manset('n_gemi', 2, KAZ(SON('gemi')), 'UFUKTA GRİ GÖLGELER', '{Yer} tutuldu, gözler şimdi denizde. Balıkçı barınağında tekneler koya çekiliyor.', 'liman');
manset('n_bal', 2, KAZ(SON('balistik')), '{BUGECE} ERKEN İNİN', 'Karargâh balistik füze bekliyor. Sirenden sonra vakit az, terlikler şimdiden kapının önüne konsun.', 'gece');
manset('n_doy', 3, KAZ(SON('doygun')), 'FIRTINADAN ÖNCE', '{Yer} dayandı. Asıl dalganın şimdi geleceği söyleniyor. Şehir su dolduruyor, kimse bağırmıyor.', 'karargah');
const haber = (id, kos, b, t, agir) => OLAY.haber.push({ id: 'hb_' + id, kos, b, t, agir });
haber('ekmek', once('ekmek', 3), 'Köşe Fırını gece de çalışıyor', 'Nermin Usta’nın bacasına askerî bir kapak takıldı. Dışarıdan ışık görünmüyor, koku her yerden alınıyor. Bekçi kokuya bir çare bulamadı.', 5);
haber('un', once('un', 3), 'Un kamyonuna yol açıldı', 'Değirmenle fırın arası üç saatten bir saate indi. Şoför artan zamanda ne yapacağını bilemediğini söyledi, uyuması önerildi.', 5);
haber('tekne', once('tekne', 3), 'Balıkçılara telsiz verildi', 'İlk gece kanalda en çok konuşulan konu füze değil, kimin sırasının geldiği oldu. Karargâh kısa cümle rica etti.', 5);
haber('tekneN', once('tekneMadalya', 3), 'Kürekle dönen denizciye madalya', 'On dokuz yaşındaki tayfa madalyasını aldı. Annesi önce kulağını çekti, sonra madalyayı düzeltti.', 6);
haber('kediev', once('kediEv', 3), 'Kayıp kedi askerlikten döndü', 'Bir kulağı beyaz kara kedi, iki geceyi bir bataryada geçirip evine getirildi. Kilo almış. Ailesi, konserve isteyen haliyle baş etmeye çalışıyor.', 6);
haber('kedinob', once('kediNobet', 3), 'Bataryanın yeni onbaşısı dört ayaklı', 'Zeytin adlı kedi sirenden yarım dakika önce sipere giriyor. Ekip saatleri ona göre ayarlıyor, komutanlık bunu bilmiyor sayılıyor.', 6);
haber('okulalt', once('okulAlt', 3), 'Metroda ilk ders matematik', 'Sıralar perona dizildi. Öğrenciler problem çözerken yanlış istasyonda inen bir yolcu dersin sonuna kadar oturdu.', 5);
haber('okulacik', once('okulAcik', 3), 'Okul zili yeniden çaldı', 'İlk gün devamsızlık geçen yıldan az. Öğretmenler siren provasında kronometre tutuyor, rekor bir dakika elli iki saniye.', 5);
haber('karne', once('karne', 3), 'Karneler komutandan', 'Üç yüz yirmi öğrenci karnesini aldı. Kırık notu olanların velileri itiraz edemediklerini söyledi.', 6);
haber('jen', once('jenerator', 3), 'Hastanede ışık kesilmeyecek', 'Yeni jeneratör gece devreye girdi. Hemşireler ona bir isim verdi, ismi basına açıklamıyorlar.', 5);
haber('isikbebek', once('bebekIsik', 3), 'Işık bebek üç kilo iki yüz gram', 'Karanlık gecede doğan kız çocuğuna Işık adı verildi. Annesi de bebek de iyi, jeneratör de.', 6);
haber('mektup', once('mektupArabasi', 3), 'Kırk iki mektup, bir araba', 'Bir bataryanın mektuplarını dün komuta aracı dağıttı. “Evdeki hanıma” yazılı olan, üçüncü denemede doğru kapıyı buldu.', 6);
haber('corap', once('corap', 4), 'Yün çorap seferberliği', 'Bir asker annesi dört kişilik ekibin tamamına çorap ördü. Mahalle devraldı, yün bitti, eski kazaklar sökülüyor.', 5);
haber('muhur', once('muhur', 2), 'Fahiş fiyata mühür', 'Merkezde bir bakkal kapatıldı. Bakkal toptancıyı, toptancı değirmeni, değirmen yağmuru suçluyor.', 5);
haber('defter', once('defter', 3), 'Veresiye defteri sobada', 'Adını vermek istemeyen bir bakkal, mahallenin borcunu yaktı. Adını herkes biliyor, biz de yazmıyoruz.', 6);
haber('zeytin', once('zeytin', 3), 'Çamlıbel’e on iki fidan', 'Bataryanın yanına zeytin dikildi. Muhtar, askerlerin çukurları siper derinliğinde kazdığını, yarısını geri doldurttuğunu söyledi.', 6);
haber('isikekibi', once('isik', 3), 'Işık Ekibi’ne resmî izin', 'Siren çalınca yaşlıları indiren gençlere yelek ve kask verildi. Kaskların çoğu büyük geldi, bere dağıtıldı.', 5);
haber('vagon', once('vagon', 3), 'Kör perondaki vagon ısındı', 'Yıllar önce hurdaya ayrılan vagonun kaloriferi çalışıyor. Emekli makinist her çocuğa bilet kesiyor, bilet bir masal ediyor.', 6);
haber('atki', once('atki', 3), 'Atkı isteyenler sıraya girdi', 'Seksen iki yaşındaki bir terzi, askerlere atkı örüyor. Renk seçme hakkı yok. Komutanın atkısı kahverengi.', 5);
haber('pilot', once('pilot', 3), 'Yaralı pilot tedavi altında', 'Hastane, esir pilotun durumunun iyi olduğunu açıkladı. Başhemşire başka bir soruya cevap vermedi, işine döndü.', 5);
haber('ihlamur', once('ihlamur', 3), 'Ihlamur kesilmedi', 'Parktaki yüz yıllık ağaç siper planından çıkarıldı. Yaşlı bir bey her sabah gelip gövdesine vuruyor, teşekkür ediyormuş.', 5);
haber('dugun', once('dugun', 3), 'Üç kere ertelenen düğün oldu', 'Gelin damada iki siren arasında evet dedi. Pastayı dört yaşındaki denetçiler parmaklarıyla kontrol etti.', 6);
haber('heykel', once('heykel', 4), 'Süvarinin burnu açıkta', 'Meydan heykeli kum torbasıyla kaplandı, burnu halkın isteğiyle açık bırakıldı. Dokunmak için sıra var, köşeyi dönüyor.', 5);
haber('findik', once('findik', 3), 'Metroda dört ayaklı vagon', 'Son vagon hayvanlara ayrıldı. İlk gece bir köpek, iki kedi, bir papağan indi. Papağan sireni öğrendi, sahibi üzgün.', 6);
haber('mac', once('mac', 4), 'Mahalle, bataryayı 7-4 yendi', 'Tel örgünün dibinde oynanan maçı çocuklar kazandı. Asker takımı botlarını bahane etti, rövanş istedi.', 6);
haber('palyaco', once('palyaco', 4), 'Kırmızı burun yola çıktı', 'Tiyatrosu kapanan oyuncu artık hastaneleri geziyor. Bir cerrahın burnu geri vermediği bildirildi.', 5);
haber('fatura', once('faturaCozuldu', 3), 'Aynı vinç iki kere satılmış', 'Karargâh fazla ödediği parayı geri aldı. Hesap Dergisi’nden Suna Yazgan “Teşekkür beklemiyorum, fişini bekliyorum” dedi.', 6);
haber('rauf', once('raufHoca', 4), 'Emekli albay yeniden sınıfta', 'Rauf Tekinalp genç ekiplere ders veriyor. Kravatla geldi, ikinci saatte çıkardı.', 5);
haber('gecti', once('gecti', 4), 'Radyodan her gece bir kelime', 'Derekent Radyosu baskın bitince tek kelimelik bir yayın yapıyor, “Geçti.” Ovada ışıklar o anda sönüyor.', 6);
haber('kumanda', once('kumanda', 3), 'Komutanın kaşları gündemde', 'Haritaya bakan komutanın fotoğrafına bir günde on bin alt yazı yazıldı. Karargâh, kumandayı kimin aldığını bilmiyor.', 5);
haber('radyo', once('radyo', 3), 'Sığınakta saat yedi', 'Komutan her akşam iki dakika konuşuyor. İlk konuşma iki dakika on saniye sürdü, yaşlı bir hanım saatini gösterdi.', 5);
haber('rop', once('rop', 3), 'Yüzü görünmeyen on dakika', 'Kanal Burç mürettebatla konuştu. En çok sorulan soru “En çok neyi özlediniz?” oldu. Dört kişiden üçü yatağını, biri kendi kaşığını söyledi.', 5);
haber('gecikmeli', once('gecikmeli', 3), 'Canlı yayın yarım saat geriden', 'Kanal Burç bataryaları artık yarım saat gecikmeyle gösteriyor. Bir izleyici kanalı aramış, balkondan ayakta gördüğünü yarım saat sonra oturarak bir daha izliyormuş.', 5);
haber('macideg', once('macideGece', 2), 'Yazarımız bu gece bataryada', 'Macide Ergun nöbeti ekiple birlikte tutacak. Yanına defterini, iki kalem ve bir düzine poğaça aldı. Oğlu bu haberi okuyunca bizi aradı.', 6);
haber('konser', once('konser', 3), 'İki şarkı, on yedi istek', 'Askerler için söyleyen şarkıcı iki şarkıyla geldi, on dokuz şarkıyla gitti. Sesi kısıldı, ıhlamur içiyor.', 5);
haber('hesap', once('hesapAcik', 2), 'Karargâh faturalarını açtı', 'Yer ve sayı bilgileri dışında bütün harcamalar gazetecilere gösterildi. En kalın dosyanın kahve olduğu görüldü.', 5);
haber('karsim', once('karsiMektup', 2), 'Sınırın ötesinden bir soru', 'Kuzey Ajansı, karşı taraftan bir öğretmenin mektubunu yayımladı. Mektup iki satır, cevabı da iki satır.', 5);
haber('barajses', once('barajSes', 3), 'Yedi köy komutanın sesiyle uyudu', 'Derekent Radyosu’nun saat başı çaldığı kayıt ezberlendi. Çocuklar taklidini yapıyor, inekler alıştı.', 5);
haber('resim', once('resim', 3), 'Karargâhın duvarında bir resim', 'Haritanın yanına yedi yaşında bir ressamın eseri asıldı. Komutanın ayakları yok, kâğıt yetmemiş.', 6);
haber('ihlk', once('ihlamurKesik', 3), 'Ihlamurun yerinde iki fidan', 'Parktaki yaşlı ağaç siper için kesildi. Yerine dikilen iki fidanı her sabah aynı yaşlı bey suluyor.', 6);
haber('soylm', once('soylentiMasa', 3), 'Söylenti listesi her sabah altıda', 'Karargâh söylentileri tek tek cevaplıyor. İlk gün altmış soru geldi, on ikisi zürafa hakkındaydı.', 5);
haber('duruanne', once('duruAnne', 3), 'Gönüllünün annesi de gönüllü oldu', 'Kızını Işık Ekibi’nden almaya gelen anne, akşam yelekle eve döndü. Üçüncü katlar artık ona bağlı.', 6);
haber('radyoders', once('radyoDers', 4), 'Coğrafya dersi radyodan', 'Komutan mikrofondan Derekent’i anlattı. Dereyi doğru yere koydu, köprüyü unuttu, on dört öğrenci telefonla düzeltti.', 6);
haber('kopek', once('koyunKopek', 4), 'Harmanlı’nın köpeğine resmî yazı', 'Siren çalınca sürüyü toplayan köpeğe teşekkür belgesi verildi. Belgenin bir köşesi yendi.', 6);
haber('n_temiz', temiz, 'Acilde sakin saatler', '{Dun} acil servise başvuran tek kişi, sevinçten sandalyeden düşen bir amca oldu. Durumu iyi, sandalyeninki değil.', 3);
haber('n_cam', delik, 'Cam yerine naylon', 'Camcılar yetişemiyor. Belediye, naylonu gergin çakın diyor, gevşek naylon rüzgârda uyutmuyor.', 2);
haber('n_okulhasar', cok, 'İki okul öğleden sonraya kaldı', 'Pencereleri kırılan iki okulda dersler öğlen başlayacak. Öğrenciler üçüncü okulun durumunu da sordu.', 2);
haber('n_yarali', yara, 'Yaralılara çiçek değil çarşaf', 'Hastane, ziyaretçilerden temiz çarşaf istiyor. Çiçek getirenler de geri çevrilmiyor, vazo kalmadığı için kovaya konuyor.', 3);
haber('n_kayb', kayb, 'Enkazdan bir akvaryum çıktı', '{Yerde} arama ekipleri çatlamamış bir akvaryum buldu. Üç balık da sağ. Ekip bütün gün onlardan söz etti.', 4);
haber('n_kayb2', kayb, 'Gönüllü listesi iki sayfa oldu', '{Yerde} onarıma gelenlerin adı kapıya asıldı. Listenin sonunda, adını yazmak istemeyen dokuz kişi de var.', 4);
haber('n_karanlik', Y('Ilıca Santrali'), 'Asansöre binmeden düşünün', 'Elektrik idaresi, kesinti saatlerinde merdiven öneriyor. Onuncu kattakiler bir dilekçe hazırlıyor, aşağı indirecek kişi aranıyor.', 4);
haber('n_rafineri', Y('Körfez Rafinerisi'), 'Bisiklet satışları patladı', 'Yakıt sıkıntısı söylentisi bisikletçilere yaradı. Tamirci, yirmi yıldır bodrumda duran bisikletlerin gün ışığına çıktığını söyledi.', 4);
haber('n_liman', Y('Liman'), 'Tahıl gemisi sırada', 'Üç gemi körfezde bekliyor. Mürettebattan biri sıkıntıdan bütün martılara isim vermiş, listesi telsizle geçildi.', 4);
haber('n_baraj', Y('Karasu Barajı'), 'Yedi köy tepede kamp kurdu', 'Geceyi hayvanlarıyla tepede geçiren köylüler ateş başında düğün planlamış. Damat aşağıda, haberi yok.', 4);
haber('n_us', Y('Şahinkaya'), 'Üs kapısında tost kuyruğu', 'Baskından sonra büfede iki yüz tost satıldı. Kaşar bitince büfeci sade ekmek kızarttı, pilotlar fark etmedi.', 4);
haber('n_merkez', Y('Kalkan'), 'Karargâha termos bağışı', 'Halk, uyumayan kurmaylara termos topluyor. Şimdiye kadar altmış iki termos geldi, on dokuzunun kapağı yok.', 4);
haber('n_sis', G('kor'), 'Siste dört araba birbirini bekledi', 'Karasu yolunda dört şoför birbirine yol verdi, kimse geçmedi. On beş dakika sonra çay içtiler.', 5);
haber('n_yagmur', G('kuzey'), 'Su birikintisinde bot bulundu', 'Yağmurda kalan nöbetçilerin botları kuruyor. Belediye kurutma için hamamı açtı, giren çıkmak istemedi.', 5);
haber('n_firtina', G('uzun'), 'Fırtına üç çatı, bir çamaşır ipi götürdü', 'Çamaşırlar iki sokak ötede bulundu, ütülü gibi duruyordu. Sahibi savaştan değil rüzgârdan şikâyetçi.', 5);
haber('n_iha', T('iha'), 'Tarlaya düşen kanattan salıncak', 'Uzmanlar parçaları topladı, zararsız bir kanat parçası köyde kaldı. Çocuklar ondan salıncak yaptı, sıra iki gün.', 4);
haber('n_ucak', T('hava', 'arh'), 'Paraşüt kumaşından perde', 'Tarlaya inen boş bir paraşüt okula verildi. Tiyatro kolu artık perdesiz değil.', 4);
haber('n_hatir', T('balistik'), 'Dilek tutanlar pişman değil', 'Gökteki parlamaları yıldız sananlar dilek tutmuş. Halk eğitimin astronomi kursuna bir günde yirmi altı kişi yazıldı.', 4);
haber('s_gemi', SON('gemi'), 'Tekneler koya çekildi', 'Balıkçılar ufuktaki gemiler yüzünden teknelerini sığ koya bağladı. En eski tekne kendi isteğiyle battı, deniyor.', 3);
haber('s_doy', SON('doygun'), 'Su bidonu tükendi', '{Bugece} kalabalık bir baskın bekleniyor. Marketlerde bidon kalmadı, insanlar turşu kavanozu dolduruyor. Önce turşuyu yiyorlar.', 3);
haber('s_hava', HV('firtina', 'yagmur'), 'Şemsiye kapının yanında dursun', 'Yağış bekleniyor. Sığınağa ıslak girenler için kapıya havlu konacak. Havlular geri isteniyor.', 3);
haber('s_sis', HV('sis', 'kapali'), 'Bulutlar alçaldı', 'Meteoroloji görüşün düşeceğini duyurdu. Karartma ekipleri, bugünlük işin yarısını havanın yaptığını söylüyor.', 3);
haber('s_acik', HV('acik'), 'Hava açık ve soğuk', 'Gece yıldızlar iyi görünecek. Yetkililer yine de pencereden bakmayın diyor, yıldızlar savaştan sonra da orada olacakmış.', 2);
haber('h_dusuk', D => D.halk < 40, 'Belediye önünde sessiz oturma', 'Yüz kadar kişi iki saat konuşmadan oturdu. Zabıta da yanlarına oturdu, o da bir şey demedi.', 3);
haber('h_yuksek', D => D.halk > 72, 'Askere bedava tıraş', 'Berberler üniformalıdan para almıyor. Bir er koltuk rahat diye iki gün üst üste gelmiş, sakalı yokmuş.', 3);
haber('m_dusuk', D => D.moral < 42, 'Mevzide uyku nöbeti', 'Komutanlık bazı ekiplere gündüz uykusu emri verdi. Emre ilk uyan, emri okuyan çavuş oldu.', 3);
haber('m_yuksek', D => D.moral > 75, 'Bataryalar arası bilmece', 'Ekipler nöbet değişiminde telsizden bilmece soruyor. En zoru üç gündür çözülemedi, soran da unutmuş.', 3);
haber('d_dusuk', D => D.destek < 40, 'Kolinin yarısı geldi, yarısı komisyonda', 'Karargâhın istediği malzemenin kalanı için komisyon toplanacak. Başkanın gözlüğü kaybolmuş. Karargâh iki gözlük gönderdi.', 3);
haber('d_yuksek', D => D.destek > 72, 'Yeni malzeme trenle geldi', 'On altı vagonluk malzeme gece istasyona girdi. Tren yedi dakika erken geldi, istasyon şefi saatini tamire verdi.', 3);
haber('i_yuksek', D => D.istih > 68, 'Karargâh baskını saatinden bildi', 'Sirenler son üç baskında yedi dakika önce çaldı. Esnaf, kepengi artık yarım değil tam indiriyor.', 3);
haber('i_dusuk', D => D.istih < 32, 'Yanlış alarm, doğru çorba', 'Öğlen çalan siren boşa çıktı. Sığınakta pişen mercimek çorbası boşa gitmedi, iki tabak yiyenler var.', 3);
haber('g_yuksek', D => D.gerilim > 65, 'Sınır köyleri taşınıyor', 'Karşı taraftaki hareketlilik üzerine iki köy geçici olarak boşaltıldı. Bir nine tavuklarını saymadan arabaya binmedi, saydı, eksik çıktı, yine saydı.', 3);
haber('g_dusuk', D => D.gerilim < 35, 'Sınırda top geri geldi', 'Nehrin öte yakasına kaçan çocuk topu ertesi sabah geri atılmış. Üstünde bir not yok, ama havası basılmış.', 4);
haber('k_var', D => D.karsilik > 0, 'Karşı tarafta bir alan sessiz', 'Vurulan yerde onarım sürüyor. Uydu görüntüsünde bir de piknik sepeti var, sahibi aranmıyor.', 2);
haber('son1', D => D.bitti >= 11 && savas(D), 'Boyacıda renk kalmadı', 'Şehirde kapısını boyayanlar artıyor. En çok sarı satılıyor. Boyacı, siyah kutuların tozlandığını söyledi.', 4);
haber('son2', D => D.bitti >= 14, 'Siren direği çocuklara kaldı', 'Belediye direkleri sökmeyecek. Birine salıncak, birine basketbol potası takıldı. Üçüncüsü için oylama var.', 9);
haber('son3', D => D.bitti >= 14, 'Sığınakta unutulanlar', 'Metroda toplanan eşyalar sahiplerini bekliyor. Dört yüz çorap teki, yirmi bir termos, bir akordeon, bir takma diş.', 9);
haber('son4', D => D.bitti >= 14, 'Bütün lambalar yandı', 'Dün akşam karartma kalktı. Elektrik idaresi, on dakikada bir haftalık tüketim ölçtü ve kimseye kızmadı.', 9);
haber('a1', savas, 'Zürafa bulundu', 'Hayvanat bahçesinden kaçan zürafa belediye parkında yakalandı. Siren çalınca kendisi kapıya gelmiş, bekçi hâlâ şaşkın.');
haber('a2', savas, 'Metroda satranç turnuvası', 'Sığınak satrancında yarı finale on bir yaşında bir kız kaldı. Rakibi iki gecedir uyuyamıyor, sebebi füze değilmiş.');
haber('a3', savas, 'Kayıp ilanı', 'Kırmızı bir eldivenin sağ teki aranıyor. Bulan, sol tekini de alabilir. Sahibi, hangisi olursa olsun birlikte dursunlar diyor.');
haber('a4', savas, 'Pazarda limon karaborsası', 'Çayı şekersiz içenler limona sarıldı. Manavlar limonu tezgâhın altından veriyor, üstünde yalnız fotoğrafı var.');
haber('a5', savas, 'Kütüphane gece açık', 'Sığınağa inerken kitap alanlar için kart sorulmuyor. En çok polisiye gidiyor. En az gidenler, tahmin edin, savaş tarihi.');
haber('a6', savas, 'Gar saati doğruyu gösteriyor', 'Garın yirmi yıldır duran saati, bir sarsıntıdan sonra çalışmaya başladı. Saatçi dokunmayın dedi, kimse dokunmuyor.');
haber('a7', savas, 'Horoz mahkemelik', 'Sirene cevap veren horoz için üç komşu şikâyette bulundu. Muhtar, horozun da vatandaşlık görevini yaptığı görüşünde.');
haber('a8', savas, 'Eski kazaklar aranıyor', 'Askerlere çorap ve atkı örmek için yün toplanıyor. Güve yeniği kabul, naftalin kokusu kabul, eski sevgiliden kalanlar da kabul.');
haber('a9', savas, 'Tiyatro perdesini sığınakta açtı', 'Komedi seçildi. İkinci perdede siren çaldı, seyirci oyunun parçası sandı, sonra oyunun parçası oldu.');
haber('a10', savas, 'Pencereye bant nasıl yapıştırılır', 'Çapraz, köşeden köşeye. Çiçek deseni yapanlar uyarıldı ama fotoğrafları da çekildi, çok güzeldi.');
haber('a11', savas, 'Çöpler öğlen toplanacak', 'Kamyonlar geceleri çıkmayacak. Belediye, çöpü sabah çıkarmanızı, kediyi içeri almanızı rica ediyor.');
haber('a12', savas, 'Tuzburnu’nda deniz feneri söndü', 'Fener karartma bitene kadar yanmayacak. Bekçisi yine de her akşam yukarı çıkıyor, alışkanlık diyor.');
haber('a13', savas, 'Cevizli’den üç kamyon patates', 'Köylüler parayla değil, sıcak bir teşekkürle bıraktı. Sonra birer çay, birer çorba, birer de yatak kabul ettiler.');
haber('a14', savas, 'Sınıfın en kalabalığı', 'Sarnıç ilkokulunda otuz öğrencinin yanına Derekent’ten on dört misafir öğrenci geldi. Teneffüste takım kurmak on dakika sürüyor.');
haber('a15', savas, 'Bisikletli postacıya zil', 'Postacı kapıyı artık iki kere çalıyor. İki kere iyi haber demek. Mahalle bir kere çalınmasından hoşlanmıyor.');
haber('a16', savas, 'Müzede boş çerçeveler', 'Tablolar güvenli yere taşındı, çerçeveler duvarda kaldı. Müze açık. Gelenler tabloyu ezberden anlatıyor, bazıları daha güzel.');
haber('a17', savas, 'Karartmada çarpışan iki komşu', 'On yıldır konuşmayan iki komşu karanlıkta çarpıştı. Kaş açıldı, küslük bitti.');
haber('a18', savas, 'Uçurtma yasağına itiraz', 'Çocuklar bir günlük izin istiyor. Radarcılar, uçurtmaların ekranda çok güzel göründüğünü kabul etti, yine de olmaz dedi.');
haber('a19', savas, 'Fincanlar bitti, kavanozlar geldi', 'Sarsıntılarda kırılan bardakların yerini reçel kavanozları aldı. Kahveci, kavanozda çayın geç soğuduğunu keşfetti.');
haber('a20', savas, 'Köprüde fotoğraf yasağı', 'Karasu Köprüsü’nde fotoğraf çekmek yasaklandı. Bir ressam köprünün resmini yapıyor. Zabıta kitapta resimle ilgili bir madde arıyor.');
haber('a21', savas, 'İki doğum, bir sığınak', 'Merkez istasyonda aynı gece iki bebek doğdu. Anneler tanıştı, bebekler daha tanışmadı, biri uyuyordu.');
haber('a22', savas, 'Berberde söylenti yasağı', 'Bir berber aynaya kâğıt astı, “Duyduğunu değil gördüğünü anlat.” Dükkân iki gündür çok sessizmiş.');
haber('a23', savas, 'Yayla’da kar kalkmadı', 'İleri üs yine beyaz. Askerler kardan bir komutan yaptı, kaşlarını kömürle çattılar.');
haber('a24', savas, 'Radyoda istek saati geri döndü', 'Dinleyiciler en çok ninni istiyor. İkinci sırada halay var. Teknisyen, arka arkaya çalınca garip olduğunu söyledi.');
haber('a25', savas, 'Eczanede uyku tarifi', 'Eczacılar kulak tıkacı, ıhlamur ve komşuyla bir saat laf öneriyor. En çok üçüncüsü işe yarıyor.');
haber('a26', savas, 'Sahipsiz bavul heyecanı', 'İstasyonda bulunan bavul uzman ekiplerce açıldı. İçinden dokuz kavanoz vişne reçeli çıktı. Sahibi iki kavanoz eksik diyor.');
haber('a27', savas, 'Matematik öğretmenine teşekkür', 'Mahalleli, sığınağa inme süresini on birinci denemede yarıya indiren öğretmene kronometre hediye etti. Eskisi de duruyor.');
haber('a28', savas, 'Orman bekçisi vazgeçmedi', 'Çamlıbel sırtındaki yangın kulesini terk etmeyen bekçi, geceleri düşen parçaları defterine yazıyor. Yanlarına kuşları da ekliyor.');
haber('a29', savas, 'Bir ilan', '“Kiralık ev, iki oda, manzaralı. Manzara bazı geceler gürültülü.” İlan sahibi on bir telefon almış.');
haber('a30', savas, 'Karanlıkta yürüme dersi', 'Görme engelliler okulu, karartmada yürümeyi mahalleye öğretiyor. Kurs dolu. Öğretmenler, “İlk defa herkes bizi dinliyor” dedi.');
haber('a31', savas, 'Şahinkaya’da leylek inadı', 'Leylekler bu yıl da üs kulesine yuva yaptı. Pilotlar iniş hattını birkaç metre kaydırdı, leylekler kaydırmadı.');
haber('a32', savas, 'En uzun kahve molası', 'Siren yüzünden yarım kalan kahve, üç gün sonra aynı masada tamamlandı. Hesabı kimse almadı, kahve de soğumuştu.');
const kose = (id, kos, ad, b, t, agir) => OLAY.kose.push({ id: 'ko_' + id, kos, ad, b, t, agir });
const MC = 'Macide Ergun', RF = 'Rauf Tekinalp', MT = 'Sultan Abla’nın mutfağı', SP = 'Tarık Olgun, spor', FL = 'Yıldızlar ne diyor', OK = 'Okur mektubu';
kose('m1', w, MC, 'Çay bardağı', '{Dun} masadaki bardak üç kez titredi. Birincisinde tuttum. İkincisinde baktım. Üçüncüsünde yazmaya devam ettim. Alışmak iyi bir şey mi, bilmiyorum. Bardak devrilmedi, ben de onu bahane edip kalkmadım. Sabah yıkadım, yerine koydum. Bugün anlatacaklarım bu kadar.');
kose('m2', kayb, MC, 'Kötü sabahın yazısı', 'Kırk yıldır yazıyorum, bir şeyi hâlâ beceremiyorum, kaybedilen gecenin sabahında ilk cümleyi. {Yeri} tutamadık. İşte yazdım. İkinci cümle daha kolay, sokakta süpürge sesi var. Üçüncüsü kendiliğinden geliyor, süpürgenin sapını tutan el benden genç.', 3);
kose('m3', temiz, MC, 'Hiçbir şey olmadı', '{Dun} hiçbir şey olmadı. Bunun için kaç kişinin uyumadığını, kaç kişinin aynı anda doğru düğmeye bastığını bilmiyoruz. Hiçbir şey olmaması çok emek isteyen bir iş. Yarın da hiçbir şey olmazsa yine aynı yazıyı yazacağım, kızmayın.', 3);
kose('m4', once('macideYazi', 4), MC, 'On dokuz yaşında', 'Bataryada bir gece kaldım. En genci on dokuzundaydı. Ateş emrinden sonra elini cebine sakladı. Sonra o elle bana çay uzattı. Döktü biraz. İkimiz de görmemiş gibi yaptık. Kahramanlık diye bir kelime var, kocaman, ayaklı bir kelime. O gece kimse kullanmadı. Çay güzeldi.', 6);
kose('m5', savas, MC, 'Basamaklar', 'Bizim istasyonda kırk sekiz basamak var. İnerken kimse saymıyor, çıkarken herkes sayıyor. Dün bir çocuk yanlış saydı, kırk dokuz dedi. Dedesi bir daha indi, bir daha çıktı. Kırk sekiz. Çocuk güldü. Dede de farkındaydı, eminim.');
kose('m6', D => D.sivil > 0, MC, 'Çamaşır ipi', 'Bir fotoğraf gördüm. Sınırın öte yanında bir sokak, ipte çamaşırlar. Bizim füzemiz düşmüş oraya. Çarşafın deseni bizdekinin aynısı, mavi çizgili. Bugün kimseye akıl verecek değilim. Kendi balkonuma çıktım, ipteki çarşafı topladım, bir süre elimde tuttum.', 8);
kose('m7', D => D.gerilim < 38, MC, 'Bir kelime', '“Ara” diye bir kelime duyduk. Çay arası, ders arası, iki kapı arası. Küçük kelime, içine çok şey sığıyor. Barış demiyorum, korkutmayayım onu. Ürkek bir hayvan gibi bahçeye girdi, hepimiz perdenin arkasından bakıyoruz. Kimse kapıyı çarpmasın.', 4);
kose('m8', D => D.bitti >= 14, MC, 'Pencere', 'Bantları söktüm. Yapışkanı kaldı, tırnağımla kazıdım, geçmedi. Geçmesin. Güneş vurunca camda çapraz bir iz görünüyor. Torunum bu ne dedi. Eskiden pencereleri kucaklardık, dedim. Baktı, inandı. Yalan da sayılmaz.', 12);
kose('m9', savas, MC, 'Fazla sandalye', 'Kahvede bir sandalyeyi boş bırakıyorlar. Sahibi cephede. Dün biri bilmeden oturacaktı, dört kişi birden öksürdü. Adam anladı, ayakta içti çayını. Sonra ocakçı ona tezgâhın arkasından tabure verdi. Şehir dediğimiz şey galiba bu, sandalyelerin yerini bilmek.');
kose('m10', D => D.halk < 42, MC, 'Açık mektup', 'Komutan, size kızgınlar. Bunu benden duyun. Kızgın insan daha umudunu kesmemiştir, umudunu kesen susar. Meydana çıkın, bağırsınlar. Cevabınız yoksa yok deyin. Biz her şeye dayanıyoruz, bir tek “durum kontrol altında” cümlesine dayanamıyoruz.', 4);
kose('r1', w, RF, 'Rampayı dolduranlar', 'Herkes füzeyi atana bakıyor. Ben doldurana bakarım. Gece üçte, yağmurda, iki tonluk sandığı ip gibi yerine oturtan adama. Onun adı bildiride geçmez. Benim zamanımda da geçmezdi. O adam ben değildim, ama adını hatırlıyorum, Kadir.');
kose('r2', T('balistik'), RF, 'Otuz saniye', 'Okurlar soruyor, otuz saniye ne kadardır diye. Bir çay karıştırmak kadar. Bir kapıyı kilitleyip dönüp bir daha bakmak kadar. O kadar zamanda biri karar veriyor. Doğruysa kimse duymuyor. Yanlışsa ömür boyu o otuz saniyede oturuyor.', 4);
kose('r3', cok, RF, 'Tenkit', 'Eleştireceğim, darılmayın. Uzun menzilli bataryayı küçük uçağa harcarsanız büyüğü gelince elinizde yalnız dürbün kalır. Ucuza ucuz, pahalıya pahalı. Bunu bana bir başçavuş öğretmişti, mercimek ayıklarken. Mercimeği de iyi yapardı.', 4);
kose('r4', once('raufMasa', 4), RF, 'Eski masa, yeni masa', 'Beni karargâha çağırdılar. Kravatımı bağladım, çözdüm, bir daha bağladım. Harita artık ışıklı, kalem yok, silgi yok. Ama gece ikide herkesin sustuğu o an aynı. O sessizliği duyunca kendimi tutamadım, su istedim. Su bardağı da eskisi gibi, titriyordu.', 6);
kose('r5', D => D.kayip > 0, RF, 'Bir araca veda', 'Vurulan araca demir diyorlar. Doğru, demirdir. Ama ekip ona isim koyar, kapısına el alıştırır, hangi vitesi nazlı bilir. Bizim eskisi soğukta küserdi, motoruna battaniye örterdik. Demir gitti, canlar sağ. Yine de bir battaniyelik yas hakları var.', 3);
kose('r6', D => D.karsilik > 0, RF, 'Karşı atışın hesabı', 'Karşı tarafın rampasını vurmak iyidir, o rampadan bir daha atamaz. Ama her vuruşun faturası bir gece sonra gelir. Gençken bunu bilmez, sevinirdik. Şimdi seviniyorum, sonra kapıyı kilitliyorum.', 3);
kose('r7', savas, RF, 'Emekli yürüyüşü', 'Her akşam aynı saatte yürürüm, tel örgüye kadar. Nöbetçi beni tanımaz, dur der. Dururum. Kimliğimi uzatırım, bakar, buyurun komutanım der. Bu kadar. Yürüyüşüm bunun için. Eşim biliyor, yalnız sormuyor.');
kose('s1', savas, MT, 'Sığınak çorbası', 'Bir avuç mercimek, bir soğan, bir de komşudan havuç. Soğanı siren çalmadan kavurun, kokusu merdivende yol gösterir. Tuzu en son, çünkü herkes bir kere “ben attım” diyor. Altı kişilik. Kapıdan girenle sekiz. Suyu ona göre koyun.');
kose('s2', savas, MT, 'Şekersiz kurabiye', 'Şeker yoksa kuru incir. İncir yoksa üzüm. O da yoksa elma rendesi. Hiçbiri yoksa kurabiyeyi yapmayın, komşunuza gidip bir saat oturun, aynı işi görür. Fırını boşuna yakmayın, karartmada kapağını aralık bırakmayın.');
kose('s3', w, MT, 'Zafer pilavı', 'İyi gecenin sabahına pilav yakışır. Pirinci yıkarken acele etmeyin, bugün vaktimiz var. Tereyağı bulan mahalleye haber versin. Dibi tutarsa üzülmeyin. Bizim evde kavga o tutmuş dip için çıkar, savaş zamanı bile.', 2);
kose('s4', kayb, MT, 'Kötü gün helvası', 'Un, yağ, sabır. Durmadan karıştırın, bileğiniz yorulsun, aklınız susar. Rengi fındık kabuğu olunca suyu dökün, geri çekilin. Bir tabak kendinize, kalanını kapı kapı. Kapıyı açan konuşmazsa siz de konuşmayın, tabağı bırakın.', 3);
kose('s5', D => !!D.bayrak.zeytin, MT, 'Zeytin nasıl tatlanır', 'Çamlıbel’den bir teneke zeytin geldi, fidan diken askerlere teşekkür için. Bize de düştü. Çizin, suya yatırın, her gün suyunu değiştirin. Yirmi gün. “Yirmi gün sonra kim öle kim kala” demeyin, değiştirin suyunu. Yirminci gün yersiniz. Ben kavanozların üstüne tarih yazdım bile.', 4);
kose('t1', savas, SP, 'Maç yok, puan durumu var', 'Lig durdu, ben duramadım. Sığınağa iniş yarışını yazıyorum. Birinci, üçüncü kattan Hatice Teyze, terlikle. İkinci, asansöre güvenip kaybeden beyefendi. Hakem siren, itiraz yok. Haftanın centilmeni, kapıyı tutan ortaokul öğrencisi.');
kose('t2', ve(w, D => D.vur > 3), SP, 'Kalecilere övgü', 'Kaleciyi kimse sevmez, gol yiyince hatırlar. Yıllardır yazarım bunu. {Dun} şehrin kalecileri {vur} şut kurtardı. Bugün hiç kimse forvet konuşmasın. Tribün boştu, herkes aşağıdaydı, ama alkış geldi. Borulardan duyduk.', 3);
kose('t3', once('mac', 5), SP, 'Haftanın maçı, 7-4', 'Sonunda bir maç! Çocuklar kanattan yıktı, askerler botla sekemedi. Dördüncü golden sonra kaleci çavuş “emirle mi atıyorsunuz” diye sordu. Hakem on iki yaşında, tarafsız, yalnız kaptanın kardeşi. Rövanş için tel örgü biraz geri çekilsin.', 7);
kose('t4', kayb, SP, 'Devre arası', 'Futbolda da olur, ilk yarı 3-0 biter, soyunma odasında kimse konuşmaz. Sonra biri ayakkabısının bağını yeniden bağlar. Sesini duyarsın. İkinci yarı orada başlar. Bu sabah şehirde dolaştım, her yerde bağcık sesi vardı.', 3);
kose('m11', once('konser', 4), MC, 'Bir şarkı', 'Dün gece bir şarkı duydum, metronun borularından geliyordu. Sözlerini yanlış söylüyorlardı, hepsi birden, aynı yerinde. Demek ki bu şehir o şarkıyı hep yanlış biliyormuş. Ben de öyle söylüyorum, gençliğimden beri. Kimse düzeltmesin. Hele bu ara hiç.', 6);
kose('r8', D => D.bitti >= 14, RF, 'Son yazı', 'Köşemi bırakıyorum. Savunma üzerine yazacak bir şey kalmadı, ne güzel. Bahçede domates yetiştireceğim. Fideleri sıraya dizdim, aralık verdim, uzunları arkaya koydum. Eşim baktı, “Komutanım,” dedi, “bunlar sebze.” Bir süre düşündüm. Haklı.', 11);
kose('s6', once('corap', 6), MT, 'Çorap ve hoşaf', 'Yün ören mahalleye hoşaf gider. Bir avuç kuru üzüm, iki kuru kayısı, su. Şeker istemez, üzüm bilir işini. Kaynasın, soğusun. Örerken içilir, yalnız ilmek kaçarsa hoşaf suçlanmasın. Bana gelen çorabın teki mavi, teki yeşildi. Askerde kimse ayağına bakmaz dediler.', 5);
kose('t5', D => D.moral > 66, SP, 'Haftanın takımı', 'Kalede radarcı, uyumadı. Savunmada vinççi, telsizci, aşçı, üçü de kaçırmadı. Orta sahada jeneratör. İleride tek başına çaycı, üç şut, üç bardak. Teknik direktör kenarda, kaşlar çatık, kumandayı arıyor. Bu kadro sakatlık vermesin, başka transfer istemem.', 2);
kose('f1', savas, FL, 'Bugün gökyüzü', 'Koç, acele etme, merdiven kaygan. Boğa, konserveyi komşunla paylaş. İkizler, biriniz uyusun. Aslan, balkona çıkma. Terazi, o fiyata mum alınmaz. Akrep, haklısın ama söyleme. Balık, denizden uzak dur, sen de biliyorsun sebebini.');
kose('f2', savas, FL, 'Haftalık yorum', 'Oğlak, çalışıyorsun, görüyoruz, otur biraz. Yengeç, evden çıkarken ocağa bak. Başak, sığınağı düzenlemeyi bırak, herkes yerini buldu. Yay, atılacak ok yok, işi uzmanına bırak. Kova, suyu doldur. Mecaz değil, gerçekten doldur.');
kose('f3', D => D.bitti >= 14, FL, 'Son yorum', 'Bütün burçlar için tek yorum, uyuyun. Perdeyi açık bırakın. Yarın sizi sevinçli, biraz da baş ağrılı bir gün bekliyor. Uğurlu renginiz sarı, uğurlu sayınız sıfır. Aşk hayatınızla ilgili soruları artık cevaplayabiliriz, sıraya girin.', 10);
kose('o1', savas, OK, 'Yukarı komşuma', 'Sayın üst komşum, on yıldır topuklu ayakkabınızdan şikâyetçiyim. {Dun} siz inerken o sesi duyunca saydım, bir, iki, üç, dördüncü kat, tamam, iniyor dedim. Rahatladım. Şikâyetimi geri alıyorum. Yalnız sabahları terlik giyseniz. Alt kattaki.');
kose('o2', savas, OK, 'Benim oğlum vinççi', 'Televizyonda hep füzeyi gösteriyorsunuz. Benim oğlum vinççi. Füzeyi yerine o koyuyor. Çocukken oyuncak kepçeyle bahçemi mahvederdi, demek boşa değilmiş. Bir kere de vinci gösterin. Sağdan çekin, soldan burnu büyük çıkıyor. Annesi.');
kose('o3', D => D.halk > 60, OK, 'Bozuk para', 'Sekiz yaşındayım. Kumbaramda yüz on dört kuruş var. Füze almak istedim, annem yetmez dedi. O zaman askerlere sakız alın. Naneli olsun, uykuları kaçar. Üstü kalırsa geri göndermeyin, bir sonraki sakıza sayılır. Adım gizli kalsın. Can.', 2);
kose('o4', D => D.bitti >= 5, OK, 'Sınırın yakınından', 'Bizim köyden karşı köyün ışığı görünürdü. Şimdi onlar da karartıyor, biz de. İki taraf da birbirini göremiyor. Kahvede eskiler onların bir düğününü anlattı, bizden davul gitmiş. Davul hâlâ orada galiba. Geri istemiyoruz. Çalsınlar bir gün yeter.', 2);
kose('o5', D => D.moral < 48, OK, 'Nöbetçiye', 'Köşedeki nöbetçi çocuk, adını bilmiyorum. Bu sabah sana poğaça bıraktım, görevdeyken alamam dedin. Haklısın. Yarın yine bırakacağım, sen yine alamam diyeceksin, ben de unuttum gidiyorum diyeceğim. Orada kalmış olacak. Anlaştık mı? 14 numara.', 3);
manset('ist1', 3, ve(oldu, ist('batarya')), 'MİSAFİR BATARYA GELDİ', 'Başkent bir bataryayı {yerin} savunmasına verdi. Ekip ilk iş yemekhanenin yerini sordu.', 'batarya');
manset('ist2', 3, ve(w, ist('muhimmat')), 'KAMYONLAR BÜTÜN GECE GELDİ', 'Fazladan mühimmat baskından bir saat önce rampalara dağıtıldı. Şoförler dönüşte korna çalmadı, uyuyanlar vardı.', 'batarya');
manset('kus1', 3, ve(oldu, once('kusluca', 2)), 'YİRMİ YILLIK KÖPRÜ BİR GECEDE', 'İstihkâm taburu Kuşluca’nın çöken köprüsünü yeniden yaptı. Muhtar “dilekçeler dursun, saklayacağız” dedi.', 'halk');
manset('gec1', 3, ve(w, G('kuzey')), 'YAĞMURDA DİMDİK', 'Yeni gelen bataryalar ilk baskını yağmur altında karşıladı. Mürettebat, sıkılacak tek yerinin çorap olduğunu söyledi.', 'batarya');
manset('gec2', 3, SAG(G('dogu')), 'IŞIK HİÇ SÖNMEDİ', 'Savaş uçakları santrale ulaşamadı. Şehirde lambalar bir kez kırpıştı, o da eski bir tost makinesindenmiş.', 'gece');
manset('gec3', 3, ve(w, G('karistir')), 'EKRANLAR BEYAZ, GÖZLER AÇIK', 'Radarlar karıştırıldı, operatörler parmaklarıyla gösterdi. Bir operatörün camda parmak izi kaldı, silinmiyor.', 'karargah');
manset('gec4', 3, ve(w, G('suru')), 'SAYDILAR, SAYDILAR, BİTTİ', 'Rafineriye gelen sürü gün ağarırken tek tek düşürüldü. Topçular kahvaltıda birbirini duymuyordu, el işaretiyle peynir istediler.', 'batarya');
manset('gec5', 3, ve(w, G('uzun')), 'DÖRT DALGA, BİR SABAH', 'Fırtınada beş saat süren baskın limanı geçemedi. Güneş doğduğunda herkes ıslaktı, kimse eksik değildi.', 'liman');
manset('gec6', 3, ve(kayb, D => D.bitti >= 8), 'SONA YAKIN, ZOR GECE', '{Yer} {dun} ağır yük taşıdı. Karargâh “{bugece} bir daha” dedi. Belediye süpürgeleri şafakta çıkardı.', 'duman');
manset('gec7', 4, ve(w, D => D.bitti >= 10, once('maviHat', 4)), 'KARŞI KIYIDA BOŞ PERONLAR', 'Sınırın ötesindeki trenler dolu gidip dolu dönüyor, bu kez eve. Bir vagonda piyano görüldü.', 'gece');
manset('seri0', 3, ve(w, D => kayipGece(D) === 0 && D.bitti >= 6), 'BİR GECE BİLE VERMEDİLER', 'Şehir, savaş başladığından beri her sabah yerinde uyanıyor. Savunma hattı “uğursuzluk getirmeyin” diyerek açıklama yapmadı.', 'batarya');
manset('seri1', 3, ve(kayb, D => kayipGece(D) > 2), 'YİNE KALKACAĞIZ', 'Bir kötü sabahta daha fırınlar altıda açıldı, okul yedide, karargâhın ışığı hiç kapanmadı.', 'duman');
manset('don', 4, D => { if (kayb(D)) D.bayrak.kotuGun = D.gun; return w(D) && D.bayrak.kotuGun === D.gun - 1; }, 'BU SEFER TUTTULAR', 'Kaybedilen gecenin ardından {yer} ayakta. Nöbetçiler sabah birbirine değil gökyüzüne baktı, temizdi.', 'batarya');
haber('b_kus', once('kusluca', 3), 'Kuşluca’ya köprüden ilk gelin', 'Köprünün açılışını beklemeyen bir düğün alayı geçti. Muhtar, geçenleri deftere yazıyor, yayalar ve keçiler ayrı sayfada.', 7);
haber('b_kopru', once('kopruAd', 4), 'Köprü taşına sığmayan soyadı', 'Kuşluca, köprüyü yapan erlerin adını taşa kazıdı. Bir soyadı uzun geldi, son iki harfi korkuluğa yazıldı.', 7);
haber('b_halime', once('halime', 3), 'Karargâhta mantı krizi', 'Kuşluca’dan gelen tencere kırk kişilikti, seksen kişi yedi. Tencere geri yollandı, içine teşekkür mektubu kondu, bir de sarımsak.', 7);
haber('b_beh', once('soz_tut', 3), 'Bakanlıkta çerçeveli rapor', 'Bakanlığın alt katındaki bir odanın boş duvarına bir çerçeve asıldı. Memurlar pencere sandı, sevindi, sonra okudu, yine sevindi.', 6);
haber('b_cansel', once('cansel', 3), 'Denetçi kaydıraktan kaydı', 'Karargâhın harcamalarını inceleyen denetçi “kum amacına uygun kullanılmış” dedi. Amacı, yaş ortalaması yedi olan bir heyet gösterdi.', 7);
haber('b_cevat', once('cevatBehice', 3), 'İki memur, bir termos', 'Bakanlıktan iki emektar memur yirmi iki yıllık yazışmanın ardından tanıştı. İlk görüşmede evrak tamdı.', 7);
haber('b_siz', once('cevatYaz', 3), 'Resmî yazıya iki kelime eklendi', 'Bir müfettişin bakanlığa gönderdiği yazı “siz de” diye bitiyor. Evrak kalemi bunun için yeni bir dosya numarası açtı.', 7);
haber('b_mendil', once('mendil', 3), 'Beyaz mendilin ucundan', 'İkmal şoförleri karartmada öndeki kamyona bağlanan mendili izliyor. Manifaturacılar mendil parası almıyor, almamak için saklanıyor.', 6);
haber('b_rahmi', once('rahmi', 3), 'Misafir bataryaya mahalleden yastık', 'Başkentten gelen ekibe on sekiz yastık verildi. Ekip yirmi iki kişi. Dört kişi “biz zaten uyumuyoruz” demiş.', 6);
haber('b_cati', once('cati', 4), 'Köy okullarında çatı tamam', 'Beş köy okulunun çatısını istihkâm taburu kapattı. Öğrenciler, damlayan tasların müzik dersinde kullanılmasını istedi.', 7);
haber('b_dekor', once('dekor', 4), 'Tiyatroda dekor kalmadı', 'Dekorcular “önemli bir müşterimiz var” dedi, kim olduğunu söylemedi. Yeni oyunda orman, seyirciye tarif edilecek.', 6);
haber('b_gemi', once('gemi', 4), 'Limanda taze ekmek kokusu', 'On iki bin ton buğday değirmene ulaştı. Geminin kaptanı limanda iş arıyor. “Az konuşurum, erken kalkarım” diye kâğıt astı.', 7);
haber('b_adsiz', once('adsiz', 4), 'Yirmi bin anne aynı onbaşıyı arıyor', 'Adı yazılmayan onbaşı için karargâha kaşkol yağıyor. Şimdilik sekiz yüz tane. Sahibi bulunursa boynu uzun olmalı.', 7);
haber('b_unlu', once('unlu', 4), '“Ben yalnız baktım”', 'Bir onbaşının iki dakikalık sözü duvarlara yazıldı. Gözlükçü camına asmış, satışları üçe katlanmış.', 7);
haber('b_parazit', once('parazit', 4), 'Bataryanın en iyi kulağı dört ayaklı', 'Ekibin yanına yerleşen köpek radardan önce havlıyor. Resmî kadroda “yardımcı dinleyici” olarak geçiyor, maaşı kemik.', 7);
haber('b_kanat', once('kanat_acik', 4), 'Kurşun kalemle bir cümle', 'Düşen bir uçağın kanadındaki yazı iki dilde yayımlandı. Şehrin marangozları vitrinlerine birer vida koydu.', 8);
haber('b_kagit', once('kagit', 3), 'Dere boyunda üç gece söz', 'İki taraf dere boyunda ateş etmeyecek. Kurbağalar bunu duymuş olacak, köylüler gürültüden uyuyamadı.', 8);
haber('b_sand', once('sand', 3), 'Arabulucunun valizi küçük', 'Tarafsız ülkenin elçisi iki tarafa da tek valizle gitti. Gümrükçüye göre içinde bir hırka, bir kitap, bir de çok sayıda kalem var.', 6);
haber('b_tepe', once('tepe_hayir', 4), 'Kartaltepe’ye misafir odası', 'Tepedeki radara gelen yabancı subaylar için bir oda yapıldı. Anahtarı bizde. Pencereden manzara serbest.', 5);
haber('b_kira', once('kiralik', 4), 'Kartaltepe’de iki çeşit çay', 'Tepedeki ortak radarda bizim çay ile onların çayı aynı ocakta kaynıyor. İki taraf da öbürününkine ilaç diyor.', 5);
haber('b_turna', once('turna', 5), 'Kılavuzdan turnalar kalktı', 'Edebiyat öğrencisinin çevirdiği batarya kılavuzu elden ele dolaşıyor. Asker mektuplarında turna sayısı arttı.', 6);
haber('b_dugme', once('dugme', 4), 'Bin beyaz düğme Cevizli’den', 'Bir tuhafiyecinin yolladığı düğmeler bir gecede dikildi. İpliği kim gönderdi, bilinmiyor. İlçede herkes öbürünü gösteriyor.', 7);
haber('b_tren', once('bosTren', 4), 'Tren boş döndü, istasyon alkışladı', 'Doğudan göçen kalmadığı için 47 numaralı tren yolcusuz geldi. Makinist düdüğü üç kere çaldı.', 7);
haber('b_ada', once('ada12', 4), 'On iki yaşında, iki yüz on üç kayıt', 'Çatıdan uçak sayan bir kız çocuğu yeni defterinin kapağına “kuşlar” yazdı. İlk sayfada bir kırlangıç, saati de var.', 7);
haber('b_arici', once('arici', 3), 'Topçulara arıcı dersi', 'Bir bataryada nöbetten önce “sallanmayın, ilk gelene bakın” diye fısıldanıyor. Bal da dağıtılmış, ses için iyiymiş.', 6);
haber('b_kol', once('kapiKolu', 4), 'Bin iki yüz kapı kolu', 'Yardım konvoyu bu kez cam ve kapı kolu getirdi. Kolunu takan ilk aile, kapıyı on dakika boyunca açıp kapadı.', 7);
haber('b_direk', once('direk', 3), 'Direği düşüren gece, direği diken sabah', '{Yerde} devrilen elektrik direğinin yerine yenisini bataryanın erleri dikti. Belediye ekibi sadece alkışladı.', 7);
haber('b_karpuz', once('karpuz', 5), 'Bir tarla dolusu iyimserlik', 'Mevzilerin yanındaki tarlaya karpuz ekildi. Çiftçi, üç ay sonra kesilecek ilk dilimin sahibini açıkladı, bütün batarya.', 6);
haber('b_mezun', once('mezun', 4), 'On iki mezun, on iki karton kep', 'Son sınıf diplomasını aldı. Kepler havaya atılmadı, radarcılar rica etmiş. Yavaşça yere bırakıldı, yine güzeldi.', 7);
haber('b_ampul', once('ampul', 4), 'Ampuller dolapta bekliyor', 'Dün elektrikçinin önünde ampul kuyruğu vardı. Alan yakmıyor. “Yerini hazırladık, zamanını bekliyoruz” diyorlar.', 6);
haber('b_masa', once('masaya', 4), 'Bakan masaya sandalye ekletti', 'Görüşme salonuna iki yeni sandalye taşındı. Birine “asker” yazıldı, üstü çizildi, “tanık” yazıldı.', 6);
haber('b_buradayiz', once('buradayiz', 4), 'Taşların yanında bir nokta', 'Sınırın ötesindeki bir köy meydanındaki taş yazıya bu hafta bir taş daha eklendi. Cümle tamamlandı.', 6);
haber('b_fabrika', once('kapaliFabrika', 4), 'Karşı kıyıda sönük bir baca', 'Öte yandaki fabrikalardan biri günlerdir çalışmıyor. Kapısında oturanlar soba yakmış, dumanı bizden görünüyor.', 6);
haber('g_kuzey', G('kuzey'), 'Yağmur sayacı doldu', 'Meteoroloji {dun} yağan yağmuru ölçemedi, kap taşmış. Yeni bataryaların altına tahta döşendi, tahtaların altına da taş.', 4);
haber('g_karis', G('karistir'), 'Televizyonlar da karlandı', '{Dun} şehrin yarısında ekranlar beyaz kaldı. Bir aile yine de seyretmiş. “Eski filmlerden kötü değildi” dediler.', 4);
haber('g_suru', G('suru'), 'Kulaklar üç gün izinli', 'Topların sesinden sonra eczanede pamuk bitti. Sağır okulu öğrencileri topçulara elle “geçmiş olsun” demeyi öğretti.', 4);
haber('g_uzun', G('uzun'), 'Fırtına bir şemsiye getirdi', 'Limandaki ağların arasında kırmızı bir şemsiye bulundu. Sahibi üç mahalle öteden geldi, “uçtuğunu gördüm, helalleşmiştim” dedi.', 4);
haber('gec1', gec(8), 'Bavullar yatağın altına döndü', 'Kapı önünde günlerdir duran bavullar kaldırılıyor. Terzi Melek Hanım “ben hiç hazırlamadım, üşendim” dedi.', 3);
haber('gec2', gec(9), 'Takvim satışları arttı', 'Kırtasiyeci gelecek yılın takvimini vitrine koydu, daha baharken. Üç tane sattı, birini kendine.', 3);
haber('gec3', gec(10), 'Bir kız, bir direk, bir boya', 'Siren direğinin dibine papatya çizildi. Zabıta silmek için geldi, su tasını doldurup boyacıya verdi.', 3);
kose('m12', gec(9), MC, 'Yedi numaralı sandalye', 'Basın odasında yedi numaralı sandalyenin ayağı kısa. Her sabah biri oturuyor, biri sallanıyor. Bunca gündür kimse altına kâğıt koymadı. Dün anladım nedenini, düzeltirsek yerleşmiş olacağız. Geçici durun diyoruz ona. Biz de geçici duruyoruz. Sallana sallana.', 3);
kose('m13', once('buradayiz', 5), MC, 'Buradayız', 'Karşı tarafta bir köy, meydanına taşlarla tek kelime yazmış, gökten okunsun diye. Buradayız. Bizim balkonların çoğunda da aynı kelime yazıyor, çamaşırla, sardunyayla, yanan bir sobanın dumanıyla. Kimse kimseye okumayı öğretmedi. Umarım yukarıdaki bütün gözler okuma bilir.', 7);
kose('m14', kayb, MC, 'Kırk bir numara', 'Bu sabah bir sokağı baştan sona yürüdüm. Dokuz numarada çay vardı, on birde de. On beşte bir adam boş çerçeveden sarkmış, içeri değil dışarı bakıyordu. “Manzara açıldı” dedi. Gülmem mi lazımdı, bilemedim. Kırk birdeki kadının kapısını çaldım. İçeriden “açık, zaten açık” dedi.', 3);
kose('r9', D => (D.bayrak.isteN || 0) > 1, RF, 'İstemek üzerine', 'Bizim zamanımızda istemek zayıflık sayılırdı. Bir komutanım battaniye istemedi, kırk kişi üşüdü, o da üşüdü, gurur ısıtmıyor. Şimdikiler yazıyor, kâğıt gidiyor, kamyon geliyor. Okurlar soruyor, doğru mu bu? Doğru. Ordu bir kişinin cebi değildir. Keşke o kâğıdı ben de yazsaydım.', 4);
kose('r10', gec(9), RF, 'Son düzlük', 'Uzun yürüyüşte en çok son iki kilometrede düşülür. Yol bitti sanır insan, bağcığını bağlamaz. Bizim çavuş son düzlükte türkü yasaklar, sayı saydırırdı. Bir, iki, üç, dört. Eve kaç adım kaldığını söylemezdi. Ben söyleyeyim, az kaldı. Ama siz yine sayın.', 3);
kose('s7', once('halime', 5), MT, 'Kuşluca mantısı', 'Hamuru ince, sabrı kalın açın. Kıymayı nohut kadar değil, mercimek kadar koyun. Kapatırken komşunun dedikodusunu yapmayın, ağzı açılır. Halime Teyze tarif istemeye gidene önce hamur açtırıyor, beğenirse anlatıyor. Ben üçüncüde geçtim. Yoğurdu en son, sarımsağı niyetinize göre.', 7);
kose('s8', gec(10), MT, 'Kutlama kurabiyesi, erken', 'Tarifi şimdiden veriyorum, o sabah kimsenin eli yazı tutmaz. Un, yağ, pudra şekeri. Bu sefer şekerden kısmayın. Hamuru bugün yoğurun, dolaba koyun. Üç gün dayanır. Dördüncü gün gelirse yine yoğurun. Ben iki tepsi yaptım, birini saklıyorum, birini sakladığımı komşu biliyor.', 3);
kose('t6', gec(8), SP, 'Uzatmalar', 'Uzatmada taktik konuşulmaz, su içilir. Seyirci ayaktadır, kimse saatine bakmaz, hakem hariç. Benim gördüğüm en güzel uzatma golü çamurdan sekmişti. Vuran çocuk nasıl olduğunu hiç anlatamadı, “oradaydım” dedi. Şimdi bütün şehir uzatmada. Bir tek şey yapıyoruz, orada duruyoruz.', 3);
kose('t7', once('karpuz', 6), SP, 'Transfer haberi', 'Bomba patlıyor, yani lafın gelişi! Yaz sezonunun ilk imzası bir karpuz tarlasından geldi. Üç ay sonra sahada olacak, yuvarlak, sert, içi kırmızı. Menajeri çiftçi, şartı tek, üstüne araç basmayacak. Taraftar şimdiden bıçaklarını biliyor. Çekirdek tükürme yarışını ben yöneteceğim.', 5);
kose('o6', once('cevatBehice', 6), OK, 'Eksi üçüncü kattan', 'Aynı koridorda çalışıyoruz, adımı yazmayın. Yirmi altı yıldır paltosuyla oturan bir arkadaşımız var. Dün paltosunu astı. Askı yoktu, müfettiş bir beyefendi çivi çaktı, sonra çiviyi tutanağa geçirdi. Kalorifer hâlâ bozuk. Oda ısındı. Teknik açıklaması yok, haber veriyorum.', 8);
kose('o7', gec(9), OK, 'Kiracıdan ev sahibine', 'Sayın ev sahibim, kırılan üç camın parasını kiradan düşeceğim demiştim. Dün akşam sığınakta yanıma oturdunuz, battaniyenizin yarısını verdiniz. Hesapladım, düşmüyorum. Yalnız mutfak musluğu damlıyor, o savaştan önceydi, onu konuşalım. Bitince konuşalım. Bitmesine az kaldı diyorlar. 6 numara.', 3);
const SONRA = [
['ilkSefer', 'Makinist Orhan ilk seferi yaptı. Sana da bilet kesti, üstüne tarih attı.'],
['kediSoz', 'Zeytin, Ece’nin yatağının altına döndü. Boynunda hâlâ onbaşı künyesi var.'],
['kediEv', 'Zeytin sirenden sonra bir daha evden kaçmadı. Konserve olmayan şeyi hâlâ yemiyor.'],
['kediNobet', 'Zeytin bataryadan emekli oldu. Ece kapıyı açık bıraktı, kedi üçüncü gün geldi.'],
['tekneNobet', 'Kaptan Hayri’nin tekneleri telsizleri geri verdi. Biri hariç, onda maç dinliyorlar.'],
['tekneMadalya', 'Küreğe asılan oğlan madalyasını teknenin burnuna çaktı.'],
['bebekIsik', 'Işık bebek, karanlıktan hiç korkmayan bir çocuk oldu.'],
['pilotMektup', 'Esir pilot sınır köprüsünden yürüyerek geçti. Annesi köprünün yarısına kadar gelmişti.'],
['yuzMektup', 'İki okul hâlâ mektuplaşıyor. En çok sorulan soru, teneffüs kaç dakika.'],
['ozur', 'Mavi kapılı sokağa bizden bir usta gitti. Çarşaflardan biri sofra bezi oldu, birlikte yediler.'],
['defter', 'Bakkal Ferit yeni bir veresiye defteri aldı. İlk sayfasına “Bu da yanabilir” yazdı.'],
['muratMektup', 'Er Murat eve döndü. Gülsüm Hanım yemek yedin mi diye sordu, yedim dedi, yine de kurdu sofrayı.'],
['mektup', 'Dört sayfalık mektup Murat’ın cebinde kaldı. Çorap bölümünü ezbere biliyor.'],
['dugun', 'Üç kere ertelenen düğünün pastası bitti. Senin dilimin iki hafta buzdolabında bekledi.'],
['zeytin', 'Yakup Muhtar’ın on iki fidanı da tuttu. Her birinde bir askerin adı asılı, biri yanlış yazılmış, düzelttirmiyor.'],
['duruMerkez', 'Duru okulunu bitirdi. Şimdi şehrin afet merkezini yönetiyor, çok hızlı konuşuyor, herkes yetişiyor.'],
['isik', 'Işık Ekibi dağılmadı. Artık yaşlıların pazar torbalarını taşıyorlar.'],
['raufHoca', 'Rauf Tekinalp simülatör odasında hâlâ ders veriyor. Kravatsız.'],
['macideYazi', 'Macide Ergun o geceyi kitap yaptı. Eli titreyen çocuk ilk imza gününde sıradaydı.'],
['fotoMelek', 'Melek Hanım’ın fotoğrafı müzede. Kendisi her hafta gidip karşısına oturuyor.'],
['atki', 'Yazın ortasında bir törene atkıyla gittin. Soran olmadı.'],
['karne', 'O yılın karnelerinden üç yüz yirmi tanesi hâlâ çerçevede duruyor. Kırık notlar da.'],
['ihlamur', 'Ihlamur çiçek açtı. Yaşlı bey altında oturuyor, bu sefer yalnız değil.'],
['ekmek', 'Köşe Fırını’nın bacasındaki kapak yerinde. Nermin Usta sökmüyor, “bir daha lazım olmasın diye” diyor.'],
['sariKapi', 'Karargâhın kapısı artık sarı. Bakım emrinde rengi gri yazıyor, düzelten yok.'],
['kaktus', 'Masadaki kaktüs çiçek açtı. Nöbetçi subay bunu gece raporuna yazdı.'],
['gecti', 'Derekent Radyosu her gece hâlâ “Geçti” diyor. Adviye Hanım ondan sonra uyuyor.'],
['balikSozu', 'Verdiğin sözü tuttun, bir hafta balığa çıktın. Hiç balık tutamadın, çok uyudun.'],
['volt', 'Albay Vold geri dönmedi. Hakkı Yarbay’ın deposunda bir sandalyesi var, üstünde adı yanlış yazıyor.'],
['voltGit', 'Albay Vold ülkesinde çorba tarifini resmî rapor olarak sundu. Kabul edildi.'],
['vold_dost', 'Albay Vold her bayram bir kart yolluyor. İmlası her yıl biraz daha iyi.'],
['vold_kandir', 'Boş tarlaların yerini gösteren üç sahte liste çerçevelendi. Çiftçiler o yıl iki kat ürün aldı.'],
['kiralik', 'Kartaltepe’nin yedek anahtarı bir zarfla geri geldi. Kimin yolladığı yazmıyordu, zarfta kahve lekesi vardı.'],
['relin_dost', 'Albay Relin göl kıyısındaki okulda coğrafya anlatıyor. Kiraz ağacının altında bir boş sandalye duruyor.'],
['varen', 'Yüzbaşı Varen kırmızı telefonun defterine son satırı yazdı. “Karşıdaki de uyudu.”'],
['adsiz', 'O onbaşının adı hiç yazılmadı. Kaşkollar hâlâ geliyor.'],
['unlu', 'Emre Onbaşı fırına döndü. Müşteri ekmek değil imza istiyor, o ikisini birden veriyor.'],
['nazan', 'Emre ile Nazan aynı anda “evet” dedi. Kimin önce dediği hâlâ tartışılıyor.'],
['parazit', 'Parazit emekli oldu. Gök gürlemesine havlamıyor, yalnız postacıya.'],
['emekli', 'Hakkı Yarbay domateslerin başında. Her akşam sayıyor, her akşam iki kere.'],
['kaldi', 'Hakkı Yarbay ikinci emeklilik kâğıdını imzaladı. Anahtarların birini cebinde unuttu, bilerek.'],
['saat4', 'Nevin Albay’ın saati hâlâ dört dakika ileri. Harmanlı treni ilk defa ondan önce geldi.'],
['saat0', 'Nevin Albay babasının istasyonuna trenle gitti. Tren vaktindeydi, o biraz erken.'],
['ortak', 'Nevin ile Sarp o ortak kâğıdı sakladı. Satranç devam ediyor, artık kimse kasten yenilmiyor.'],
['yegen_kal', 'Kaan mühendisliğe yazıldı. Teyzesine hâlâ saat beşte mesaj atıyor, bu sefer eğlenceden dönerken.'],
['yegen_geri', 'Kaan teyzesini affetti. Seni de affetmiş, ama selam söylemiyor.'],
['kanat', 'Karşı taraftaki fabrikadan emekli bir işçi müzeye geldi. Vitrindeki kanada uzun uzun baktı, vidayı işaret etti.'],
['kanat_acik', 'Kanattaki cümle iki ülkede de okul kitabına girdi. Yazanın adı hâlâ bilinmiyor, el yazısını tanıyan çok.'],
['pilot_esir', 'Esir pilotun yattığı yatağın başucunda bir not bırakılmış. Teşekkür, bir de çorba tarifi sorusu.'],
['gemi', 'Buğday gemisinin kaptanı limanda kaldı. Nuran Kaptan’la günde dört kelime konuşuyorlar, ikisi de memnun.'],
['dekor', 'Sahte bataryalardan biri tiyatronun yeni oyununda başrolde. Alkışı en çok o alıyor.'],
['dogan1', 'Yüzbaşı Aras her inişte bataryalara kanat sallıyor. Üsteğmen Deniz hâlâ kronometre tutuyor.'],
['program', 'Elif’in programı artık leylek sayıyor. Hiç yanılmadı, yalnız bir kere uçurtmaya “bilmiyorum” dedi.'],
['program_hep', 'Elif’in programı artık leylek sayıyor. Göç mevsiminde ona dokunmak yasak.'],
['tuzak', 'Dokuz kişiye söylenen dokuz yanlış yerden birine çay bahçesi açıldı. Adı “Tuzak”.'],
['sand', 'Mirel Sand iki tarafa da birer sandalye yolladı. İkisi de aynı marangozdan.'],
['kagit', 'Üç gecelik ateşkes kâğıdı bir müzede duruyor. Mürekkebi dağılmış, gülen yüz yerinde.'],
['cevatBehice', 'Behice Hanım ile Cevat Bey haziranda evlendi. Davetliler üç yüz on ikiydi, iki kere sayıldı.'],
['behiceAnne', 'Karasu’da bir evin önünde çay taşmıyor artık. Behice Hanım annesine pencereli bir oda tuttu.'],
['soz_tut', 'Yeşil defterin “verilen sözler” sayfası kapandı. Hepsinin yanında bir işaret var, yeşil.'],
['kopruAd', 'Kuşluca Köprüsü’nün taşında yirmi üç ad var. Yılda bir gün hepsi mantıya çağrılıyor.'],
['kusluca', 'Kuşluca artık haritada yazıyor. Fadime Muhtar haritayı kahveye astı, yerini kendisi kalemle büyüttü.'],
['rahmi', 'Rahmi Çavuş’un dönüş kâğıdına tarih yazıldı, dolmakalemle. Rafı da yanında götürdü.'],
['mendil', 'İkmal şoförü beyaz mendili hâlâ aynasında taşıyor. Farları açık gidiyor artık, yine de bakıyor.'],
['cansel', 'Denetçi Cansel’in tutanağı kapandı. Son satırı, “Kaydırak sağlam.”'],
['dugme', 'Ablanın dükkânında beyaz düğme kalmadı. Vitrinde boş bir kutu, üstünde bir teşekkür mektubu duruyor.'],
['dolma', 'Buzdolabındaki dolma üçüncü gün bitti. Çatlak tabak yine senin önündeydi.'],
['ada12', 'Ada’nın “kuşlar” defteri dördüncü cilde geçti. İçinde bir tane bile uçak yok.'],
['bosTren', 'Nurten Usta’nın 47 numaralı treni artık yazlıkçı taşıyor. Düdüğü yine üç kere çalıyor.'],
['masaya', 'Barış salonundaki tanık sandalyesinde konuşmadan oturdun. Tutanağa iki kere “sustu” yazıldı.'],
['namlu', 'İdris Başçavuş’un asması eski namluya sarıldı. İlk üzüm biraz barut tadındaymış, öyle diyor.'],
['yeniDefter', 'En son gelen er her şeyi yazmış. Kitabının adı “Sonunda Oradaydım”.'],
['arici', 'Arıcı er kırk kovanına döndü. Kavanozların üstünde “sallanmayın” yazıyor.'],
['kapiKolu', 'Bin iki yüz kapı kolunun hepsi takıldı. İki tane arttı, Hakkı Yarbay ikisini de saydı.'],
['maviHat', 'Haritadaki mavi çizgi silinmedi. Şimdi oradan haftada iki yolcu treni geçiyor.'],
['karpuz', 'İlk karpuz bütün bataryaya yetti. Çekirdekleri rampanın durduğu yere tükürdüler, orada da çıktı.'],
['mezun', 'On iki mezunun kepleri okulun duvarında asılı. Kartondan, biri ters.'],
['ampul', 'Elektrikçinin kırk iki ampulü aynı akşam takıldı. Sigorta attı, kimse kızmadı.'],
['halime', 'Halime Teyze’nin tenceresi karargâhla köy arasında gidip geliyor. Hiçbir seferinde boş gitmedi.'],
['direk', 'Erlerin diktiği direk biraz eğri duruyor. Mahalleli düzelttirmiyor.'],
['cati', 'Köy okullarının çatısı hiç akmadı. Tavan arasında istihkâmcıların unuttuğu bir çekiç bulundu, müzeye verildi.'],
['turna', 'Kılavuzu çeviren öğrenci şair oldu. İlk kitabının arkasında “bu sırada arkasında durmayınız” yazıyor.'],
[null, 'Kenan Hoca kronometreyi çekmeceye koydu. Pili çıkarmadı.'],
[null, 'Sibel Hemşire iki gün uyudu, uyandı, nöbet listesini sordu.'],
[null, 'Metrodaki kırk sekiz basamağı artık kimse saymıyor.'],
[null, 'Meydandaki süvarinin üstünden kum torbaları kaldırıldı. Burnu biraz daha parlak.']];
const kim = t => t.replace(/’\S*/g, '').split(/[ ,]+/).slice(0, /^(Albay|Yüzbaşı|Er|Bakkal|Kaptan|Esir|Bir|Üç|On|İki)\b/.test(t) ? 2 : 1).join(' ');
const hikaye = () => { const F = KOMUT.K.bayrak || {}, kar = t => { let h = 2166136261 ^ (KOMUT.K.tohum | 0); for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619); return (h ^ h >>> 13) >>> 0; }, A = SONRA.filter(q => q[0] && F[q[0]]).map(q => [kar(q[0] + 'x'), q[1]]).sort((a, b) => a[0] - b[0]).map(q => q[1]).filter((t, i, L) => L.findIndex(a => kim(a) === kim(t)) === i); for (const q of SONRA) if (!q[0] && A.length < 4) A.push(q[1]); return A.slice(0, 6); };
const son = (id, kos, ad, resim, txt) => OLAY.final.push({ id: 'fi_' + id, kos, ad, resim, txt, get satir() { return hikaye(); } });
son('ozur', D => !!D.bayrak.ozur && D.gerilim < 55, 'Mavi kapı', 'halk', 'Son geceden üç gün sonra telefon çaldı. Karşıdaki ses “Özür dileyen komutanla konuşmak istiyoruz” dedi.\n\nMasada sınırlar, esirler, köprüler konuşuldu. En uzun madde, bir sokağın onarımıydı. Mavi kapılı bir sokak. İki taraf da oraya birer usta gönderdi.\n\nBaşkentte bunu zayıflık sayanlar oldu. Sığınaktan son çıkan kadın saymadı. “Ben de inat ederim, zor iştir o telefonu açmak” dedi sana. Sonra battaniyesini katladı, eve gitti.');
son('posta', D => !!D.bayrak.yuzMektup && !!D.bayrak.pilotMektup, 'Posta yolu', 'halk', 'Bu savaşı füzeler durdurdu, mektuplar bitirdi. Tarih kitapları böyle yazmayacak, ama postacılar biliyor.\n\nBir pilot annesine iki satır yazdı. Bir öğretmen bir soru sordu. Zarflar çoğaldı, bir gün iki taraf da sınır köprüsünde bir posta kulübesi açmaya razı oldu. Kulübenin bekçileri ilk hafta konuşmadı. İkinci hafta çay içtiler. Üçüncü hafta ateşkes imzalandı, aynı kulübede, çünkü içerisi sıcaktı.\n\nMasanın üstünde hâlâ açılmamış bir zarf duruyor. Üstünde yalnız “karşı okul” yazıyor.');
son('defter', D => !!D.bayrak.cevatBehice && !!D.bayrak.behiceAnne && D.destek >= 40, 'Yeşil defter', 'karargah', 'Savaşın en uzun listesi ordunun değildi, bakanlığın eksi üçüncü katındaydı. Behice Tunç onu son gün masana koydu. Yeşil kapaklı bir defter, içinde istediğin her şey, yanında gönderdiği her şey. İki sütun da aynı satırda bitiyordu.\n\n“Tutmuş” dedi Cevat Onar. Üç kere toplamıştı.\n\nSon sayfada tek bir satır boştu. İstek, “Bir pencere.” Tarih, yirmi altı yıl önce. İsteyen, kendisi. Kalemi aldın, onayladın, mührü o bastı.\n\nEksi üçte pencere olmaz. O yüzden odayı taşıdılar. Yeni oda dördüncü katta, sabahları güneş alıyor. Palto hâlâ askıda. Belki lazım olur diye.');
son('masa', D => D.gerilim < 30 && D.halk >= 45, 'Masa', 'karargah', 'Son gece karşı taraf elindekini gönderdi, şehir yerinde kaldı. Sabah sen karşılık emri vermedin. Telefonu masaya koydun ve bekledin.\n\nÖğleden sonra çaldı.\n\nGörüşmeler bir okulun spor salonunda yapıldı. Basketbol potasının altında iki bayrak, bir sürahi su, on iki yorgun insan. Dördüncü gün biri yanlışlıkla gülümsedi, karşısındaki de gülümsedi. Sonra yazmaya başladılar.\n\nSirenler o hafta sadece bir kere çaldı. Denemeydi, önceden haber verildi, yine de herkes ayakkabısını aradı.');
son('temiz', D => temiz(D) && D.halk > 55, 'Hiçbir şey olmadı', 'gece', 'Son gece geldi, bütün ağırlığıyla geldi ve hiçbir şey olmadı. Tek füze bile yere inmedi.\n\nSabah ekranlar boşaldı. Kimse sevinç çığlığı atmadı. Bir çavuş kulaklığını çıkardı, yere koydu, sonra eğilip düzgün koydu. Biri çay getirdi. Çayı içerken güneş doğdu. Kimse ekrana bakmıyordu artık.\n\nBir hafta sonra ateşkes imzalandı. Yıllar sonra çocuklar o geceyi soracak. “Ne oldu?” diyecekler. Bu şehirde herkes aynı cevabı verecek, gururla. “Hiçbir şey.”');
son('sehir', D => D.halk > 74 && D.moral > 66, 'Şehrin komutanı', 'halk', 'Ateşkes haberi radyodan okunduğunda sen haritanın başındaydın. Dışarıdan bir uğultu geldi. Nöbetçi, baskın sandı, siren düğmesine uzandı. Baskın değildi. Meydan dolmuştu.\n\nKimse nutuk istemedi. Nermin Usta ekmek getirdi, Bakkal Ferit su dağıttı, para almadı, herkes gördü. Bataryaların ekipleri sırayla geldi, sıralarını kimse bozmadı.\n\nSana bir kürsü hazırlamışlardı. Çıktın, cebindeki kâğıdı açtın, baktın, geri katladın. “Geçti” dedin. “Hadi evinize gidin, uyuyun.” Kimse gitmedi.');
son('artan', D => D.para > 380000, 'Artan para', 'karargah', 'Savaş bitti, kasada para kaldı. Bu ülkede pek görülmüş şey değildi, kimse ne yapacağını bilemedi.\n\nHesap Dergisi’nden Suna Yazgan üç gün defterlere baktı, sonra dört gün daha baktı. Yazısının başlığı tek kelimeydi, “Doğru.” Derginin en az okunan ve en çok kesilip saklanan yazısı oldu.\n\nParayla çatılar yapıldı, bir okul, bir de metronun kör peronuna yeni kalorifer. Faturaları tek tek asıldı. Üstlerinde senin imzan var, biraz yorgun, ama okunuyor.');
son('bilen', D => D.istih > 68, 'Yazılmayanlar', 'karargah', 'Bu savaşın kitabı yazılacak. İçinde bataryalar, geceler, sayılar olacak. Bazı sayfaları ise boş bırakılacak, çünkü onları yalnız sen ve birkaç kişi biliyor.\n\nHangi gece neden yedi dakika erken çaldı sirenler. Bir balıkçı ne gördü. Sınırın öte yanından kim, hangi telefonla aradı ve neden adını söylemedi.\n\nAteşkesten sonra bir gün masana imzasız bir kart geldi. Bir deniz manzarası. Arkasında tek satır vardı. “Dinlediğiniz için.” Kartı çekmeceye koydun, çekmeceyi kilitlemedin.');
son('madalya', D => D.destek > 74, 'Törenden sonra', 'karargah', 'Başkentte bando çaldı, göğsüne bir madalya taktılar. Ağırmış. Altı kişi konuştu, beşi savaşı kendi kazanmış gibi anlattı.\n\nSen o sırada kürsünün arkasındaki pencereye bakıyordun. Camda çapraz bir bant izi vardı, silinmemiş. Yanındaki genç subay da oraya bakıyordu.\n\nTörenden sonra madalyayı ona uzattın. “Bunu bataryaya götür, sırayla taksınlar” dedin. Şimdi her hafta başka birinin göğsünde. Çizelgesi bile var. Bu hafta sıra aşçıda.');
son('soguk', D => D.gerilim > 66, 'Uzun sessizlik', 'gece', 'Son hat tutuldu. Karşı taraf durdu, çünkü gönderecek bir şeyi kalmadı. Kimse kimseye el uzatmadı.\n\nSınırda şimdi iki tel örgü var, arasında tavşanlar yaşıyor. Bataryalar yerinde duruyor, brandaları kapalı. Ekipler haftada bir açıp yağlıyor.\n\nŞehir ışıklarını yaktı, ama kum torbalarını kaldırmadı. Yaşlılar buna barış demiyor, “ara” diyorlar. Sen her sabah haritaya bakıyorsun. Harita da sana. İkiniz de önce ötekinin gözünü kaçırmasını bekliyorsunuz.');
son('alkissiz', D => D.halk < 40, 'Alkışsız', 'duman', 'Hat tutuldu. Raporda böyle yazıyor, doğru da yazıyor.\n\nAma haberi okuduklarında meydan boştu. İnsanlar çatılarını onarıyor, kayıplarını topluyordu. Birkaçı başını kaldırdı, senin arabanı gördü, işine döndü. Bir kadın kovasını bıraktı, yanına geldi. “Bize daha önce anlatmalıydın” dedi. “Ne olduğunu değil, neden olduğunu.”\n\nO kovayı sen taşıdın. Dördüncü kata kadar, sonra bir daha. Akşamüstü biri sana çay verdi. Şekersizdi. Başlangıç sayılır.');
son('yorgun', D => D.moral < 42, 'Uyuyanlar', 'batarya', 'Ateşkes emri telsizden üç kere okundu. Birinci bataryadan cevap gelmedi. İkinciden de. Üçüncüye araba gönderdin.\n\nHepsi uyuyordu. Rampanın gölgesinde, sandıkların üstünde, biri ayakta, biri elinde kaşıkla. Kimseyi uyandırmadın. Çavuşun kucağından telsizi aldın, sesini kıstın, yanına oturdun.\n\nÖğleye doğru biri gözünü açtı, sana baktı, “Nöbet bende mi?” dedi. “Hayır” dedin. “Artık kimsede değil.” Döndü, uyumaya devam etti.');
son('liste', D => D.destek < 40 && (D.bayrak.isteN || 0) >= 8, 'Uzun liste', 'karargah', 'Ateşkesten bir hafta sonra başkente çağrıldın. Uzun bir masa, on bir kişi, ortada senin istek listen. Biri ayağa kalktı, okumaya başladı. Her kamyon, her batarya, her torba kum. Yirmi dakika sürdü.\n\nBitince salon sustu. Bakan Tunalı gözlüğünü çıkardı. “Şimdi sırayla söyleyin” dedi. “Hangisini göndermeseydik?”\n\nKimse kalemini kaldırmadı. En sonunda en gençleri konuştu. “Benim ailem o şehirde” dedi, oturdu.\n\nListeyi sana geri verdiler. Altına bir satır eklenmişti, el yazısıyla. “Eksik olan, bir hafta izin.” Onu istememiştin. Mührü basılmıştı bile.');
son('surgun', D => D.destek < 40, 'Yeni görev yeri', 'liman', 'Zaferden dokuz gün sonra başkentten bir zarf geldi. İçinde iki kâğıt vardı, biri teşekkür, biri tayin. Defne Adası’nda küçük bir radar, altı asker, bir keçi.\n\nHerkes bunun haksızlık olduğunu söyledi. Sen de öyle sanıyordun, ta ki ilk sabaha kadar. Deniz düzdü, ufuk boştu, telefon çalmıyordu.\n\nHaftada bir tekne gelir. Kaptan Hayri gazete, ekmek ve mektup getirir. Bir kere de başkentten biri geldi, geri dönmeni istediler. Çay ikram ettin. Keçiyi gösterdin. Düşüneceğini söyledin.');
son('genel', undefined, 'Son hat tutuldu', 'halk', 'On dört büyük baskın. Sonuncusunun sabahında ekranlar birer birer karardı, bu sefer kapatıldıkları için.\n\nMerdivenleri çıktın. Kırk sekiz basamak, saydın. Dışarıda biri dükkânının önünü yıkıyordu, su ayağına kadar geldi, özür diledi. Fırından koku geliyordu. Bir çocuk sana baktı, gökyüzüne baktı, sonra topunu alıp koştu.\n\nTelefon cebinde çaldı. İlk defa hemen açmadın. Bir süre orada durdun, {rutbe} apoletlerin tozlu, gözlerin yarı kapalı, hiçbir yere yetişmeden.');
const kmO = () => typeof KOMUTAN !== 'undefined' && KOMUTAN.kim || null, kmA = () => kmO() || { ad: 'yeni komutan', kisa: 'yeni komutan' }, kmG = n => () => !!kmO() && KOMUTAN.gece(KOMUTAN.D.id) >= n, kmK = k => D => !!kmO() && KOMUTAN.D.id === k && KOMUTAN.gece(k) > 0 && oldu(D), son_ = () => typeof HAREKAT !== 'undefined' ? HAREKAT.filo().son : null, uc = D => { const s = son_(); return !!s && D.gun - s.gun === 1; }, ucH = () => (son_() || { hedef: [['O yer', 0]] }).hedef[0], ucTam = D => uc(D) && ucH()[1] > .55, ucKay = D => uc(D) && son_().kayip > 0, demir = () => /Kızılelma/i.test((son_() || {}).ad || '');
manset('ucus1', 5, D => ve(w, ucTam)(D) && !ucKay(D), 'GİTTİLER, GELDİLER', D => `Uçaklarımız gece ${ucH()[0]} üzerindeydi. Pistin ışıkları iki kere yandı, bir kere giderken, bir kere hepsi dönünce.`, 'gece');
manset('ucus2', 5, D => uc(D) && !ucKay(D) && w(D), 'GÖKTEN BİR SES GEÇTİ', 'Köylüler gece yarısı aynı sesi iki kez duydu. İkincisinde çay koymuşlar, çünkü sayı tutuyormuş.', 'gece');
manset('ucus3', 7, D => ucKay(D) && !demir(), 'PİLOTLAR EVDE', 'Bir uçak dönmedi, içindekiler döndü. Kurtarma ekibi onları bir ağacın dibinde, bir baykuşla birlikte buldu.', 'gece');
manset('kmt1', 4, D => kmG(1)() && !kmG(3)() && w(D), 'NÖBETTE YENİ BİR SES', D => `Gece telsizde ${kmA().ad} vardı. Dinleyenler önce sesi, sonra susmayı beğendi.`, 'karargah');
haber('kmtNer', kmK('nermin'), 'Karataş bir sıra daha ördü', 'Albay Nermin Karataş’ın örgüsü geceyi bitirince bir sıra uzuyor. Ne ördüğünü soranlara “bitince belli olur” diyor. Şimdilik uzun ve mavi.', 4);
haber('kmtCem', kmK('cemal'), 'Yarbay Duru’nun çayı yine soğudu', 'Kantin, Yarbay Cemal Duru için kapaklı bardak getirtti. Kapağı açmaya vakit bulamadığı bildirildi.', 4);
haber('kmtSel', kmK('selin'), 'Radyo tiyatrosu karşı tarafta da tutuldu', 'Binbaşı Selin Aksu’nun boş hatta okuttuğu oyunun ikinci perdesi için karşı taraftan istek gelmiş. Bakanlık yorum yapmadı.', 4);
haber('kmtRau', kmK('rauf'), 'Gıcırtı şikâyeti bitti', 'Mevzilere yakın oturanlar yıllardır yazdıkları gıcırtı dilekçesini geri çekti. Yarbay Rauf Ertem dilekçeyi okumuş, cebine koymuş, sonra yağ istemiş.', 4);
haber('kmtUsta', kmG(6), 'Alışılan ses', D => `${kmA().ad} altı gecedir savunmanın başında. Sığınakta küçük bir kız adını bebeğine vermiş. Bebek pek konuşmuyormuş, o da öyleymiş.`, 5);
haber('ucusHedef', ucTam, 'Karşı tarafta bir ışık söndü', D => `Gece uçuşunun hedefi ${ucH()[0]} idi. Yetkililer sabah fotoğrafına baktı, “iş görülmüş” demekle yetindi. Askerî yer dışında zarar yok.`, 6);
haber('ucusAz', D => uc(D) && ucH()[1] < .3, 'Bir uçuş, az iz', 'Gece uçuşu beklenen kadar etkili olmadı. Orgeneral Yelken “bir daha gideriz” dedi, pilotlar zaten çantalarını boşaltmamıştı.', 5);
haber('ucusDemir', D => ucKay(D) && demir(), 'Dönmeyen insansızdı', 'Bir Kızılelma geri gelmedi. Bakım ekibi boş yere bir sandalye koydu, üstüne de küçük bir tabela, “Mola.”', 7);
haber('parasut', once('parasut', 3), 'Baykuş aranıyor', 'Doğan 1 ile bir geceyi aynı ağaçta geçiren baykuşa teşekkür etmek isteyen pilotlar, köylülerden yardım istedi. Üç baykuş bulundu, üçü de sessiz kaldı.', 7);
haber('drav', once('drav', 3), 'Kırmızı kalem kıtlığı', 'Karşıdaki generalin gecelere not verdiği duyulunca okullarda kırmızı kalem yasaklandı. Öğretmenler yeşile geçti, öğrenciler memnun.', 6);
kose('ucus', D => uc(D) && !ucKay(D), MC, 'Saymak', 'Dün gece uçaklar geçti. Giderken parmaklarımla saydım. Sonra uyumadım, uyumadığımı da kimseye söylemedim. Sabaha karşı yine geçtiler. Birini kaçırdım sandım, içim çekildi. Meğer ikisi yan yana uçuyormuş. İnsan tanımadığı insanlar için bu kadar sevinir mi? Sevinir.', 7);
kose('kmt', D => kmG(2)() && oldu(D), MC, 'İkinci ses', D => `Geceleri radyoda bir ses vardı, alışmıştık. Şimdi bir de ${kmA().kisa} var. Annem telefonda sordu, “Öteki gitti mi?” Gitmedi anne, dedim. İkisi nöbeti paylaşıyor. “İyi” dedi annem. “İnsan her şeyi tek başına tutamaz, kapıyı bile iki kişi tutar.” Kapattı. Kapıya baktım bir süre.`, 7);
const ANAHTAR = ['txt', 'm', 's', 'b', 't', 'y', 'ad'];
const sarla = o => { for (const k of ANAHTAR) if (o[k] !== undefined) o[k] = sar(o[k]); for (const s of o.sec || []) { s.t = sar(s.t); s.y = sar(s.y); if (s.risk) s.risk[2] = sar(s.risk[2]); } for (const d of o.danis || []) d[1] = sar(d[1]); };
const TART = { halk: 1.6, moral: 1.6, gerilim: 1.5, destek: 1.2, istih: 1.2 }, tart = et => { for (const k in et || {}) if (TART[k] && et[k]) { const iyi = k === 'gerilim' ? et[k] < 0 : et[k] > 0, v = Math.max(1, Math.round(Math.abs(et[k]) * (iyi ? k === 'halk' ? .7 : .85 : TART[k]))); et[k] = Math.sign(et[k]) * Math.min(12, v); } };
for (const k in OLAY) if (Array.isArray(OLAY[k])) OLAY[k].forEach(sarla);
const sirala = o => { const L = o.sec || []; if (L.length < 2) return; let n = [...o.id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % L.length; const bedava = s => !(s.et && s.et.para < 0); for (let i = 0; i < L.length && L.some(bedava) && !bedava(L[(n + L.length - 1) % L.length]); i++) n = (n + 1) % L.length; o.sec = L.slice(n).concat(L.slice(0, n)); };
for (const k in OLAY) if (Array.isArray(OLAY[k]) && k !== 'canli') for (const o of OLAY[k]) { sirala(o); for (const s of o.sec || []) { tart(s.et); if (s.risk) tart(s.risk[1]); } }
})();