p='src/tirnak.js';s=open(p).read()
def d(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]);s=s.replace(a,b)
# ---- texts
i=s.index("  const SOZ = {");j=s.index("  const NERE = {")
s=s[:i]+"""  /** da/de by the last vowel */
  const da = x => { const m = String(x).toLocaleLowerCase('tr').match(/[aeıioöuüâîû]/g); return m && /[aıouâû]/.test(m[m.length - 1]) ? 'da' : 'de'; };
  /** capital letter at the start and after . ? ! … */
  const cumle = s => s.trim().replace(/(^|[.?!…]\\s+)([a-zçğıöşü])/g, (_, a, b) => a + b.toLocaleUpperCase('tr'));
  /** {x} = word, {x:da} = word with its da/de */
  const doldur = (s, L) => cumle(s.replace(/\\{(\\w+)(:da)?\\}/g, (_, k, e) => (L[k] || '') + (e ? ' ' + da(L[k] || '') : '')));
  const kucukAd = x => x.toLocaleLowerCase('tr'), ISIM = /^(kiraz|mercan|pudra|cikolata|karamel|seftali|hardal|sari|nane|cimen|zumrut|petrol|lavanta|mor|leylak|kot|gri|krem|altin|gumus|bakir)$/; // names of things: "kiraz rengi"
  const renkAd = id => kucukAd(REN[id].ad) + (ISIM.test(id) ? ' rengi' : '');
  const SOZ = { // [text, least age]
    klasik: [['Sade olsun, {renk} olsun. {sekil} kes, gerisi sende.'], ['Düğün değil dernek değil, canım {renk} oje çekti. {sekil} yapar mısın?'], ['Bulaşıktan ojem kalktı. {renk} sür de elim ele benzesin, {sekil} olsun.']], french: [['French istiyorum, uçları {renk}, incecik. {sekil} olsun.'], ['İş görüşmem var, temiz dursun. {sekil} kes, uçlara {renk} french yap.']], ombre: [['Dipte {renk}, uçta {renk2}. Araları yumuşacık geçsin.'], ['Gün batımı gibi olsun: {renk} ile başlasın, {renk2} ile bitsin. {sekil} güzel gider.']], kedi: [['Bizim kedi kıskansın: {renk} kedi gözü istiyorum, {sekil}.'], ['Elimi çevirdikçe çizgisi oynasın. {renk} kedi gözü olur mu?']], krom: [['Tırnağıma bakıp rujumu tazeleyeceğim, ayna gibi olsun!'], ['Zemini {renk}, üstü ayna. Uzaylı gelin gibi, ama şık.']], sim: [['Kına gecesi var, ışığı görünce parlasın. {renk} üstüne sim!'], ['{renk} olsun, simi bol olsun. Avizeyle yarışacağım.']], tas: [['{renk} sür, yüzük parmağıma da {sus} kondur.'], ['Taşsız olmaz. {renk} zemine {sus}, abartmadan. Peki, biraz abart.']], nokta: [['{renk} üstüne {renk2} puantiye. Anneannemin eteği gibi.'], ['Neşem yerine gelsin: {renk} zemin, {renk2} noktalar.']], motif: [['{renk} zemine {sus} çizer misin? Küçük, tatlı olsun.'], ['Kızım seçti: {renk} oje, {sus}. İtiraz hakkım yok.', 38], ['Ev arkadaşım seçti: {renk} oje, {sus}. İtiraz hakkım yok.', 0, 34]], protez: [['Tırnağım uzamadan kırılıyor. {sekil} protez tak, {renk} jel sür.'], ['Uzun, {sekil}, {renk}. Klavyeye nasıl basacağımı sonra düşünürüm.']], kina: [['Kuzenimin kınası var. Tırnaklarım bakımlı olsun, elime de {sus} yap.', 0, 40], ['Yeğenimin kınası var. Tırnaklarım bakımlı olsun, elime de {sus} yap.', 41], ['Bir {sus} yakıver, ama önce tırnaklarıma bir bak.']], bakim: [['Ellerim çamaşır suyundan kupkuru. Bir bakım yap, {renk:da} sürersin.'], ['Bu eller çok yufka açtı. Hak ettiler, güzelce bak. {renk:da} yakışır.', 38]], erkek: [['Temiz olsun yeter. Oje falan yok, anlaştık mı?'], ['Nişan var, yüzük takılacak, herkes elime bakacak. Bir toparla.'], ['Tamirhaneden geliyorum, elim biraz elim gibi değil. Temizle, kısalt.']] };
"""+s[j:]
i=s.index("    const i = IS_[tur], kc = x =>");j=s.index("    return { baslik: i.ad, soz:",i)
s=s[:i]+"""    const i = IS_[tur], w = { renk: h.renk ? kucukAd(REN[h.renk].ad) : h.renk2 ? kucukAd(REN[h.renk2].ad) : '', renk2: h.renk2 ? kucukAd(REN[h.renk2].ad) : '', sekil: kucukAd(ad(SEKIL, h.sekil)), sus }; h.sus = sus;
    const soz = doldur(r.sec(SOZ[tur].filter(q => yas >= (q[1] || 0) && yas <= (q[2] || 999)))[0], w);
"""+s[j:]
d("soz: soz[0].toLocaleUpperCase('tr') + soz.slice(1), hedef: h","soz, hedef: h")
d("L.push(ad(BOY, h.boy).toLocaleLowerCase('tr') + ' ' + ad(SEKIL, h.sekil).toLocaleLowerCase('tr') + ' biçim');","L.push(kucukAd(ad(BOY, h.boy)) + (h.boy === 'orta' ? ' boy ' : ' ') + kucukAd(ad(SEKIL, h.sekil)) + ' biçim');")
d("'uçlar ' + REN[h.renk2].ad.toLocaleLowerCase('tr')","'uçlar ' + renkAd(h.renk2)")
d("REN[h.renk].ad + ' ile ' + REN[h.renk2].ad + ' geçişi'","`dipte ${renkAd(h.renk)}, uçta ${renkAd(h.renk2)}`")
d("REN[h.renk].ad + (h.bitis === 'kedi' ? ', mıknatısla' : '')","h.bitis === 'kedi' ? kucukAd(REN[h.renk].ad) + ' kedi gözü' : renkAd(h.renk)")
d("L.map(f => PARMAK[f]).join(' ve ')","L.map((f, i) => i ? kucukAd(PARMAK[f]) : PARMAK[f]).join(' ve ')")
d("masa, elYap, ortam,","masa, elYap, ortam, da, doldur, SOZ, REN,")
# ---- progress: every finished nail counts; done only when the worst one is done
d("return min(t / L.length, k / .94); }","return k / .94 >= .93 ? max(.94, t / L.length) : min(t / L.length, .92); }")
d("for (const n of L) { const v = a.f(n); t += v; k = min(k, v); }","for (const n of L) { const v = a.f(n); t += min(1, v / .95); k = min(k, v); }")
# ---- dust: done only after brushing
d("n => olc(n).toz > .02 || !n.torp ? (n.torp ? 1 - clamp((olc(n).toz - .02) * 6) : 0) : 1)","n => !n.torp || !n.sup ? 0 : 1 - clamp((olc(n).toz - .02) * 6))")
d("- max(ds, .06) * 2.4 * (1 - d * .7)); }); n.torp = true; }","- max(ds, .06) * 2.4 * (1 - d * .7)); }); if (ds) n.torp = n.sup = true; }")
d("'torp', 'kedi']","'torp', 'kedi', 'sup']")
d("K.toz.fill(0); n.torp = true; }","K.toz.fill(0); n.torp = n.sup = true; }")
d("n.kirliS = true; n.torp = true; const u = n.uc(","n.kirliS = true; n.torp = true; n.sup = false; const u = n.uc(")
# ---- clear coats leave no colour on the skin; a brush set down well beside the nail does not paint yet
d("if (dis > 0) tasBoya(n, x, z, r * .62, 46, c || rg('beyaz'));","if (dis > 0 && dis < .4 && kat === 'film') tasBoya(n, x, z, r * .62, 46, c);")
# ---- start beside the nail: at least so many pixels
d("pay = d => (d ? .5 : .32) + (/^(torpu|makas|cubuk|itici|protez)$/.test(alet) ? .28 : 0);","pay = d => { const Q = SAHNE.K, cm = Q && Q.u ? 2 * Q.u * Math.tan(SAHNE.C.fov * PI / 360) / max(1, V.h) : 0; return max((d ? .5 : .32) + (/^(torpu|makas|cubuk|itici|protez)$/.test(alet) ? .28 : 0), min(1.1, cm * (d ? 26 : 14))); };")
# ---- options: the short ones first
d("return [re('renk', 'Renk', 'renk'), li('bitis', 'Bitiş', 'bitis', [{ id: 'krem', ad: 'Düz' }, { id: 'sedef', ad: 'Sedefli' }, { id: 'simli', ad: 'Simli' }, { id: 'kedi', ad: 'Kedi gözü' }]), jelS()]","return [li('bitis', 'Bitiş', 'bitis', [{ id: 'krem', ad: 'Düz' }, { id: 'sedef', ad: 'Sedefli' }, { id: 'simli', ad: 'Simli' }, { id: 'kedi', ad: 'Kedi gözü' }]), jelS(), re('renk', 'Renk', 'renk')]")
d("[re('ucR', 'Uç rengi', 'ucR'), li('ucK', 'Uç kalınlığı', 'ucK', [{ id: 'ince', ad: 'İnce' }, { id: 'orta', ad: 'Orta' }, { id: 'genis', ad: 'Geniş' }])]","[li('ucK', 'Uç kalınlığı', 'ucK', [{ id: 'ince', ad: 'İnce' }, { id: 'orta', ad: 'Orta' }, { id: 'genis', ad: 'Geniş' }]), re('ucR', 'Uç rengi', 'ucR')]")
d("[li('sekil', 'Biçim', 'torpuS', SEKIL), li('boy', 'Boy', 'torpuB', BOY)]","[li('boy', 'Boy', 'torpuB', BOY), li('sekil', 'Biçim', 'torpuS', SEKIL)]")
# ---- the apprentice comes only through the interface (it counts his uses)
d("(a !== 'cubuk' || h.ust)), 'tamamla');","(a !== 'cubuk' || h.ust)));")
d("de('Çırak kalanını toparladı.'); SES('tamam', .6);","de('Çırak kalanını toparladı.'); SES('tamam', .6); return true;")
# ---- tool of the present step
d("yardim, sonraki,\n","yardim, sonraki, oneri() { if (serbest) return []; const a = AD.find(q => adimO(q) < .93); if (!a) return []; if (a.id === 'torpu' && GR.includes('makas') && N.some(n => olc(n).cikma > .16)) return ['makas']; return [a.id]; },\n")
open(p,'w').write(s)
