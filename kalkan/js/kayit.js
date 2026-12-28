'use strict';
const KAYIT = (() => {
const OYUN = 'Kalkan Hattı', SURUM = 1, EN = 2e6, AD = 'kalkan-hatti-kayit.json';
const ILER = ['kariyer', 'komsoz', 'komdef', 'nobet'], YAN = ['ayar', 'son', 'ders', 'komders', 'komdok', 'kartders', 'komson', 'ipucu'], HEP = [...ILER, ...YAN], CIHAZ = ['kalite', 'fps', 'boy', 'solak', 'ultra', 'tamekran'];
const kalici = (() => { try { localStorage.setItem('kh-dene', '1'); localStorage.removeItem('kh-dene'); return true; } catch (e) { return false; } })();
if (!kalici && typeof window !== 'undefined') try {
let dolu = 0; try { dolu = localStorage.length; } catch (e) { } // full, but readable: leave it
if (!dolu) { const M = new Map(); Object.defineProperty(window, 'localStorage', { configurable: true, value: { getItem: k => M.has(String(k)) ? M.get(String(k)) : null, setItem(k, v) { M.set(String(k), String(v)); }, removeItem(k) { M.delete(String(k)); }, clear() { M.clear(); }, key: i => [...M.keys()][i] || null, get length() { return M.size; } } }); }
} catch (e) { }
const al = k => { try { return localStorage.getItem('kh-' + k); } catch (e) { return null; } };
const koy = (k, v) => { try { if (v === null) localStorage.removeItem('kh-' + k); else localStorage.setItem('kh-' + k, v); return true; } catch (e) { return false; } };
const coz = s => { try { return JSON.parse(s); } catch (e) { return undefined; } }, nesne = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {}, sayi = (v, y = 0) => typeof v === 'number' && isFinite(v) ? v : y;
const duz = v => v === null || typeof v !== 'object' ? JSON.stringify(v === undefined ? null : v) : Array.isArray(v) ? '[' + v.map(duz).join() + ']' : '{' + Object.keys(v).filter(k => v[k] !== undefined).sort().map(k => JSON.stringify(k) + ':' + duz(v[k])).join() + '}';
const T = new Uint32Array(256).map((_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ n >>> 1 : n >>> 1; return n; });
const crc = s => { let c = -1; for (const b of new TextEncoder().encode(s)) c = T[(c ^ b) & 255] ^ c >>> 8; return ((c ^ -1) >>> 0).toString(16).padStart(8, '0'); };
const topla = () => { const v = {}; for (const k of HEP) { const q = coz(al(k)); if (q !== undefined && q !== null) v[k] = q; } return v; };
const izi = v => crc(duz(JSON.parse(JSON.stringify(ILER.map(k => v[k] === undefined ? null : v[k]), /* zero and empty count as missing: reading a save leaves them out */ (k, q) => q === 0 || q === '' || q && typeof q === 'object' && !Object.keys(q).length ? undefined : q))));
const bosMu = v => { const k = nesne(v.kariyer); return !Object.keys(nesne(k.yildiz)).length && !sayi(k.puan) && sayi(nesne(k.kom).gun, 1) <= 1; };
const AY = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'], ik = n => String(n).padStart(2, '0');
const saat = t => { const d = new Date(t); return ik(d.getHours()) + '.' + ik(d.getMinutes()); }, gunu = (t, yil) => { const d = new Date(t); return d.getDate() + ' ' + AY[d.getMonth()] + (yil ? ' ' + d.getFullYear() : ''); }, tarih = (t, yil) => t ? gunu(t, yil) + ', ' + saat(t) : 'Tarihi bilinmiyor';
function ozetle(v) {
const k = nesne(v.kariyer), y = nesne(k.yildiz), L = typeof OPS !== 'undefined' && OPS.sefer ? OPS.sefer.liste.map(q => q.id) : Object.keys(y); let n = 0, s = 0;
for (const id of L) { const q = Math.min(3, Math.max(0, Math.round(sayi(y[id])))); if (q) { n++; s += q; } }
return { gun: Math.min(9999, Math.max(1, Math.round(sayi(nesne(k.kom).gun, n + 1)))), gece: n, hepsi: Math.max(L.length, n), yildiz: s, para: Math.max(0, Math.round(sayi(k.para))), puan: Math.max(0, Math.round(sayi(k.puan))) };
}
const kisa = o => `${o.gun}. gün, ${o.gece} / ${o.hepsi} gece, ${o.yildiz} yıldız`, para = n => String(n).replace(/\B(?=(\d{3})+$)/g, '.') + ' kr';
function yaz(v = topla(), zaman = Date.now()) {
const q = ozetle(v); let rutbe = ''; try { rutbe = OPS.kariyer.ad; } catch (e) { }
const o = { oyun: OYUN, tur: 'kayıt', surum: SURUM, not: 'Bu dosya Kalkan Hattı seferindir. Oyunda Ayarlar, Kayıt bölümünden yüklenir. Elle değiştirme.', bilgi: { tarih: gunu(zaman, 1) + ' ' + saat(zaman), gun: q.gun, gece: q.gece + ' / ' + q.hepsi, yildiz: q.yildiz, rutbe, kasa: para(q.para) }, zaman, iz: izi(v), veri: v };
o.ozet = crc(duz([o.surum, o.zaman, o.iz, o.veri])); return JSON.stringify(o, null, 1);
}
const YASAK = new Set(['__proto__', 'constructor', 'prototype']);
function temiz(v, d = 0, S = { n: 0 }) {
if (++S.n > 20000 || d > 8) return null;
if (v === null || typeof v === 'boolean') return v;
if (typeof v === 'number') return isFinite(v) ? v : null;
if (typeof v === 'string') return v.replace(/[<>\u0000-\u001f\u202a-\u202e\u2066-\u2069]/g, ' ').slice(0, 600);
if (Array.isArray(v)) return v.slice(0, 400).map(q => temiz(q, d + 1, S));
const o = {}; for (const k of Object.keys(v).slice(0, 2000)) if (!YASAK.has(k) && /^[\wçğıöşüÇĞİÖŞÜ.:|-]{1,60}$/.test(k)) o[k] = temiz(v[k], d + 1, S);
return o;
}
function oku(s) {
if (typeof s !== 'string' || !s.trim()) return { hata: 'bos' };
if (s.length > EN) return { hata: 'yabanci' };
const o = coz(s.replace(/^\ufeff/, ''));
if (o === undefined) return { hata: /"oyun": ?"Kalkan Hattı"/.test(s.slice(0, 300)) ? 'yarim' : 'yabanci' };
if (!o || typeof o !== 'object' || o.oyun !== OYUN || !o.veri || typeof o.veri !== 'object' || !(o.surum >= 1)) return { hata: 'yabanci' };
if (o.surum > SURUM) return { hata: 'yeni' };
let ok = false; try { ok = o.ozet === crc(duz([o.surum, o.zaman, o.iz, o.veri])); } catch (e) { /* nested without end */ }
const v = {}; for (const k of HEP) if (Object.prototype.hasOwnProperty.call(o.veri, k)) v[k] = temiz(o.veri[k]);
if (!v.kariyer || typeof v.kariyer !== 'object' || Array.isArray(v.kariyer)) return { hata: 'yabanci' };
return { ok, zaman: sayi(o.zaman) > 0 && o.zaman < Date.now() + 864e5 ? o.zaman : 0, iz: izi(v), veri: v };
}
const HATA = { bos: 'Dosya boş. Hiçbir şey değişmedi.', yabanci: 'Bu bir Kalkan Hattı kaydı değil. Hiçbir şey değişmedi.', yarim: 'Dosya yarım kalmış, okunamıyor. Hiçbir şey değişmedi.', yeni: 'Bu kayıt oyunun daha yeni bir sürümünden. Sayfayı yenile, sonra tekrar dene.', okunmadi: 'Dosya okunamadı. Hiçbir şey değişmedi.' };
const kim = (t, d, esit) => !t ? 'dosya' : t === d ? 'ayni' : d === esit ? 'tarayici' : t === esit ? 'dosya' : 'catal';
let N = nesne(coz(al('kayit'))); const not = () => koy('kayit', JSON.stringify(N));
const yedek = (v, zaman) => { if (v && v.kariyer && !bosMu(v)) koy('once', JSON.stringify({ zaman: zaman || Date.now(), veri: v })); };
const once = () => { const o = nesne(coz(al('once'))); return o.veri && o.veri.kariyer ? { zaman: sayi(o.zaman), veri: o.veri } : null; };
function koyHep(v) {
for (const k of HEP) {
let q = v[k]; if (k === 'ayar' && q) { q = Object.assign({}, nesne(q)); const b = nesne(coz(al('ayar'))); for (const c of CIHAZ) if (c in b) q[c] = b[c]; else delete q[c]; }
koy(k, q === undefined || q === null ? null : JSON.stringify(q));
}
koy('komfoto', null); // the newspaper's photo of one night: too big for the file, and it belongs to the campaign that was here
}
const uygulandi = (() => {
const s = al('yukle'); if (s === null) return null; koy('yukle', null); const o = nesne(coz(s)); if (!o.veri || !o.veri.kariyer) return null;
const v = topla(); if (izi(v) !== izi(o.veri)) yedek(v, N.degisti); koyHep(o.veri); if (o.esit) N.esit = o.esit; N.degisti = o.zaman || Date.now(); not(); return { gun: ozetle(o.veri).gun, geri: o.geri };
})();
function yukle(o, ek = {}) {
const p = Object.assign({ veri: o.veri, zaman: o.zaman }, ek), s = JSON.stringify(p);
if (kalici && koy('yukle', s) && al('yukle') === s) { D.gidiyor = 1; location.reload(); return; }
if (kalici) { koy('yukle', null); return note('Tarayıcının kayıt yeri dolu, yükleme olmadı. Hiçbir şey değişmedi.', 'uyari'); }
const v = topla(); yedek(v, N.degisti); koyHep(p.veri); if (p.esit) N.esit = p.esit; N.degisti = p.zaman || Date.now(); not();
try { const K = OPS.save(); for (const q in K.madalya) delete K.madalya[q]; for (const q in K.ist) K.ist[q] = 0; if (typeof KOMUT !== 'undefined') KOMUT.sifirla(); OPS.load(p.veri.kariyer); } catch (e) { console.error('KAYIT yukle', e); }
const A = nesne(p.veri.ayar), sinir = { hassas: [.4, 2], sarsinti: [0, 1] }; for (const k in A) if (!CIHAZ.includes(k) && k in UI.opt && typeof A[k] === typeof UI.opt[k]) {
if (k === 'ses') { for (const g in UI.opt.ses) if (A.ses && typeof A.ses[g] === 'number') UI.ayarla('ses.' + g, Math.min(1, Math.max(0, A.ses[g]))); } else if (sinir[k]) UI.ayarla(k, Math.min(sinir[k][1], Math.max(sinir[k][0], A[k]))); else if (typeof A[k] === 'boolean' || k === 'zorluk' && ['kolay', 'orta', 'gercek'].includes(A[k])) UI.ayarla(k, A[k]);
}
son = metin(); sonV = topla(); const bit = () => note(`Kayıt yüklendi, ${ozetle(p.veri).gun}. gün.`, 'iyi'); if (UI.ekran === 'ayar') UI.show('ayar', undefined, true); if (MAIN.mode === 'menu') { UI.show('menu', undefined, true); bit(); } else Promise.resolve(MAIN.menu()).then(bit, bit);
}
const ust = (() => { try { return typeof window === 'undefined' || top.location.origin === location.origin; } catch (e) { return false; } })();
const secer = () => { try { return ust && typeof showSaveFilePicker === 'function' && typeof showOpenFilePicker === 'function' && typeof indexedDB !== 'undefined'; } catch (e) { return false; } /* where storage is forbidden the mere look throws */ };
let inen; /* undefined: not asked yet, null: claude.ai says no */ const claudeda = () => typeof window !== 'undefined' && window.claude && typeof window.claude.use === 'function';
let sordu = false; /** asks claude.ai once for its downloads, also when it shows up late */ const inenSor = () => { if (sordu || !claudeda()) return; sordu = true; Promise.resolve().then(() => window.claude.use('downloads')).then(q => { inen = q && typeof q.save === 'function' ? q : null; tazele(); }, () => { inen = null; tazele(); }); };
const elle = () => claudeda() ? inen !== null : true;
async function indir(blob, ad) {
if (claudeda()) {
inenSor(); if (!inen) return inen === null ? 'yok' : 'bekle';
try { await inen.save({ filename: ad, data: blob }); return 'indi'; } catch (e) { const k = e && e.code; if (k === 'declined') return 'vazgec'; if (k === 'rate_limited') return 'bekle'; if (!['too_large', 'bad_request'].includes(k)) { inen = null; tazele(); } return 'yok'; }
}
const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = ad; a.style.display = 'none'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 20000); return 'indi';
}
const D = { d: 'yok', h: null, hata: 0, sus: 0, mesgul: 0, bekle: 0, gidiyor: 0, fark: null, sorma: 0, tik: 0, not_: 0 };
const sinirla = (p, ms = 5000) => { let z; return Promise.race([p, new Promise((_, no) => { z = setTimeout(() => no(new Error('uzun')), ms); })]).finally(() => clearTimeout(z)); };
const depo = (kip, f) => sinirla(new Promise((ok, no) => {
const r = indexedDB.open('kh-kayit', 1); r.onupgradeneeded = () => r.result.createObjectStore('k'); r.onerror = () => no(r.error); r.onblocked = () => no(new Error('kapali'));
r.onsuccess = () => { const d = r.result; try { const t = d.transaction('k', kip), q = f(t.objectStore('k')); t.oncomplete = () => { d.close(); ok(q.result); }; t.onerror = t.onabort = () => { d.close(); no(t.error); }; } catch (e) { d.close(); no(e); } };
}));
const RW = { mode: 'readwrite' }, izni = async h => typeof h.queryPermission === 'function' ? sinirla(h.queryPermission(RW)) : 'granted', iste = async h => typeof h.requestPermission === 'function' ? h.requestPermission(RW) : 'granted';
function durum(d) { if (D.d === d) return tazele(); D.d = d; tazele(); if (typeof BUS !== 'undefined') BUS.emit('kayit', { k: 'durum', d }); }
const yitik = e => e && (e.name === 'NotFoundError' || e.name === 'NotReadableError'), izinsiz = e => e && (e.name === 'NotAllowedError' || e.name === 'SecurityError');
const metin = () => ILER.map(k => al(k) || '').join('\u0001'); let son = null, sonV = null, borc = 0;
function bak() {
const m = metin(); if (m === son) return false; const v = topla(), z = izi(v), ilk = son === null, eski = sonV; son = m; sonV = v;
if (ilk) return false; if (eski && izi(eski) === z) return false;
if (eski && !bosMu(eski) && bosMu(v)) yedek(eski, N.degisti); else if (eski && ozetle(eski).gece > 0 && ozetle(v).gece === 0) yedek(eski, N.degisti);
N.degisti = Date.now(); not(); borc = 1; return true;
}
async function esitle(zorla) {
if (!D.h || D.gidiyor) return; if (D.mesgul) { D.bekle = zorla ? 2 : D.bekle || 1; return; } D.mesgul = 1;
try {
const h = D.h, q = await izni(h); if (q !== 'granted') { borc = 1; if (q === 'denied') return durum('kapali'); return durum('izin'); }
const v = topla(), z = izi(v), f = await sinirla(h.getFile());
if (!zorla && (f.lastModified !== N.lm || !N.esit || D.d !== 'calis')) {
if (f.size) {
const o = f.size > EN ? { hata: 'yabanci' } : oku(await sinirla(f.text())); if (o.hata || !o.ok) { D.neden = o.hata || 'bozuk'; return durum('bozuk'); }
const w = bosMu(o.veri) ? 'tarayici' : kim(bosMu(v) ? '' : z, o.iz, N.esit);
if (w === 'ayni') { N.esit = z; N.lm = f.lastModified; N.yazma = N.yazma || o.zaman; not(); borc = 0; D.hata = 0; return durum('calis'); }
if (w !== 'tarayici') { D.fark = { o, w }; return durum('fark'); }
}
} else if (!zorla && z === N.esit) { borc = 0; return durum('calis'); }
const s = yaz(v, N.degisti || Date.now()), p = h.createWritable(); let w; try { w = await sinirla(p); } catch (e) { p.then(x => x.abort()).catch(() => { }); throw e; }
try { await sinirla(w.write(s)); await sinirla(w.close()); } catch (e) { try { w.abort().catch(() => { }); } catch (x) { } throw e; }
const g = await sinirla(h.getFile()); if (await sinirla(g.text()) !== s) throw new Error('yarim');
N.esit = z; N.lm = g.lastModified; N.yazma = Date.now(); not(); if (izi(topla()) === z) borc = 0; D.hata = 0; D.fark = null; durum('calis'); if (typeof BUS !== 'undefined') BUS.emit('kayit', { k: 'yazildi' });
} catch (e) {
borc = 1; if (yitik(e)) { durum('kayip'); return uyar('Kayıt dosyası yerinde yok. Kaydın tarayıcıda güvende.'); } if (izinsiz(e)) return durum('izin');
console.warn('KAYIT', e && e.message); if (++D.hata >= 3) { durum('hata'); uyar('Kayıt dosyasına yazılamadı. Kaydın tarayıcıda güvende.'); } else D.sonra = Date.now() + 4000 * D.hata;
} finally { D.mesgul = 0; const b = D.bekle; D.bekle = 0; if (b) esitle(b === 2); }
}
function uyar(t) { if (D.sus) return; D.sus = t; }
async function bagla(h, ek) { D.h = h; Object.assign(N, { esit: '', lm: 0, yazma: 0, ad: String(h.name || AD).slice(0, 80) }, ek); not(); D.sus = D.hata = 0; D.sorma = 0; D.fark = null; try { await depo('readwrite', s => s.put(h, 'dosya')); } catch (e) { console.warn('KAYIT depo', e && e.message); } try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => { }); } catch (e) { } }
async function cozul() { D.h = null; D.fark = null; for (const k of ['esit', 'lm', 'yazma', 'ad']) delete N[k]; not(); try { await depo('readwrite', s => s.delete('dosya')); } catch (e) { } durum(secer() ? 'yok' : 'olmaz'); }
const kit = () => UI.kit, esc = s => kit().esc(s), note = (t, k) => UI.note(t, k), savasta = () => kit().savasta() && !OPS.end, ses = k => kit().ses(k);
const TIP = [{ description: 'Kalkan Hattı kaydı', accept: { 'application/json': ['.json'] } }], vazgecti = e => e && e.name === 'AbortError';
const CSS = `.kyt .sat{min-height:62px;padding:8px 0}.kyt .sat>.tus{flex:none;min-width:148px}.kyt .kyd{display:flex;gap:9px;align-items:flex-start}.kyt .kyd i{flex:none;width:9px;height:9px;border-radius:50%;margin-top:5px;background:#5d6d64;box-shadow:0 0 0 1px rgba(0,0,0,.6)}.kyt .kyd.iyi i{background:var(--iyi);box-shadow:0 0 8px var(--iyi)}.kyt .kyd.amb i{background:var(--amber);box-shadow:0 0 8px var(--amber)}.kyt .kyd.kotu i{background:var(--kizil);box-shadow:0 0 8px var(--kizil)}.kyt .kyd span{color:var(--soluk)}.kyt .iki2{display:flex;gap:8px;flex:none}.kyt .iki2 .tus{min-width:112px}.kyt p{padding:10px 0 4px}
.dik .kyt .sat{flex-wrap:wrap;gap:8px 12px}.dik .kyt .sat>div:first-child{flex:1 1 180px}.dik .kyt .sat>.tus{min-width:116px}.dik .kyt .sat.gen2>div:first-child{flex:1 0 100%}.dik .kyt .sat.gen2>.tus,.dik .kyt .iki2{flex:1}.dik .kyt .iki2 .tus{flex:1;min-width:0}
.syfa.kyc{width:min(600px,100%)}.kyk{display:grid;grid-template-columns:1fr 1fr;gap:12px}.kyk section{display:flex;flex-direction:column;gap:3px;padding:11px 13px 12px;border-radius:6px;background:rgba(40,61,52,.62);box-shadow:inset 0 0 0 1px var(--cizgi2);position:relative}.kyk section.one{box-shadow:inset 0 0 0 2px var(--amber)}.kyk small{font-size:13px;color:var(--soluk);font-weight:650}.kyk em{font-style:normal;font-size:12px;font-weight:700;color:var(--koyu);background:var(--amber2);border-radius:3px;padding:2px 7px 3px;position:absolute;right:9px;top:-9px}.kyk b{font-size:29px;font-stretch:68%;line-height:1.05}.kyk span{font-size:14.5px;line-height:1.3}.kyk span:last-child{color:var(--soluk);font-size:13.5px}.kyc .yy2{display:grid;grid-template-columns:1fr 1fr;gap:10px 12px}.kyc .yy2 .tus{white-space:normal;padding:6px 10px}
.syfa.kyc .sade{min-height:44px}@media (max-width:420px){.kyk{gap:9px}.kyk section{padding:10px 10px 11px}.kyk b{font-size:25px}.kyk span{font-size:13.5px}.kyc .yy2{gap:9px}.kyc .yy2 .tus{font-size:15px}}@media (max-height:430px) and (orientation:landscape){.kyt .sat{min-height:50px;padding:5px 0}.kyk section{padding:8px 12px}.kyk b{font-size:24px}}`;
const sat = (ad, t, tus, c = '') => `<div class="sat ${c}"><div>${ad}<div class="k soluk">${t}</div></div>${tus}</div>`, tusu = (k, ad, c = '', kap) => `<button class="tus ${c}" data-g="kayit ${k}"${kap ? ' disabled' : ''}>${ad}</button>`;
function satir1() {
const ad = esc(N.ad || AD), s = N.yazma ? (new Date(N.yazma).toDateString() === new Date().toDateString() ? saat(N.yazma) : tarih(N.yazma)) : '';
switch (D.d) {
case 'olmaz': return ['', kalici ? 'Bu tarayıcı kendiliğinden dosya yazamıyor. Aşağıdan elle kaydet.' : 'Bu sayfada kayıt kalıcı değil, sekme kapanınca seferin gider. Çıkmadan önce dosyaya kaydet.', []];
case 'calis': return ['iyi', `Kendiliğinden yazılıyor.${s ? ` Son yazılış ${s}.` : ''} <span>${ad}</span>`, [['kes', 'Bağı kes']]];
case 'bak': return ['', 'Dosyaya bakılıyor.', []];
case 'izin': return ['amb', 'Tarayıcı izin bekliyor. Sorunca "Her ziyarette izin ver" de, bir daha sormasın.', [['izin', 'İzin ver', 'ana']]];
case 'kapali': return ['kotu', 'Tarayıcı bu dosyaya yazmayı engelliyor. Adres çubuğundaki simgeden izin ver ya da dosyayı yeniden seç.', [['bagla', 'Dosyayı seç'], ['kes', 'Bağı kes']]];
case 'kayip': return ['kotu', 'Dosya yerinde yok. Taşıdıysan yeniden seç, sildiysen yenisini kur.', [['bagla', 'Dosyayı seç'], ['yeni', 'Yeni kur']]];
case 'hata': return ['kotu', 'Son yazma olmadı. Kaydın tarayıcıda güvende.', [['tekrar', 'Yeniden dene'], ['kes', 'Bağı kes']]];
case 'bozuk': return ['kotu', D.neden === 'yeni' ? 'Dosya oyunun daha yeni bir sürümünden, üzerine yazılmadı. Sayfayı yenile.' : 'Dosya okunamadı, üzerine yazılmadı.', [['yeni', 'Yeni dosya kur'], ['kes', 'Bağı kes']]];
case 'fark': return ['amb', 'Dosyadaki sefer başka. Sen seçene kadar dosyaya yazılmıyor.', [['karsi', 'Karşılaştır', 'ana']]];
default: return [kalici ? '' : 'amb', kalici ? 'Seferin yalnızca bu tarayıcıda duruyor.' : 'Bu tarayıcı seferi tutmuyor, sayfa kapanınca silinir.', [['kur', 'Masaüstüne kur', 'ana']]];
}
}
function ic_() {
const S = savasta(), [c, t, L] = satir1(), o = once(), v = topla(), kap = S ? 'Önce görevi bitir.' : '', E = elle();
return (bosMu(v) ? '' : sat('Şimdiki seferin', `${kisa(ozetle(v))}, ${para(ozetle(v).para)}.`, '')) + sat('Kayıt dosyası', `<div class="kyd ${c}"><i></i><div>${t}</div></div>${S && L.length ? `<div class="amb">${kap}</div>` : ''}`, L.length > 1 ? `<div class="iki2">${L.map(q => tusu(q[0], q[1], q[2], S)).join('')}</div>` : L.map(q => tusu(q[0], q[1], q[2], S)).join(''), L.length > 1 ? 'gen2' : '')
+ (E ? sat('Dosyaya kaydet', 'Bir kopyasını indirir. Başka bilgisayara böyle taşırsın.', tusu('kaydet', 'Kaydet')) : sat('Dosyaya kaydet', 'Bu sayfada dosya kaydedilemiyor. Oyunu siteden açarsan kayıt dosyası kendiliğinden yazılır.', ''))
+ sat('Dosyadan yükle', kap || (bosMu(v) ? 'Başka yerde kaydettiğin seferi buraya getirir.' : 'Şimdiki seferin yedekte kalır.'), tusu('yukle', 'Dosya seç', '', S))
+ (o ? sat('Önceki kayda dön', kap || `${ozetle(o.veri).gun}. gün, ${tarih(o.zaman)}.`, tusu('once', 'Geri dön', '', S)) : '')
+ (['calis', 'izin'].includes(D.d) && location.protocol === 'https:' && !matchMedia('(display-mode: standalone),(display-mode: fullscreen)').matches ? '<p class="k soluk">Oyunu tarayıcının menüsünden uygulama olarak yüklersen izin kalıcı olur.</p>' : '');
}
function tazele() { if (typeof document === 'undefined') return; const e = document.getElementById('kytl'); if (e) e.innerHTML = ic_(); }
const sor = (b, t, evet, f) => kit().sor(b, t, evet, f);
let SOR = null;
function kart(ad, v, z, one) { const q = ozetle(v); return `<section class="${one ? 'one' : ''}">${one ? '<em>Daha yeni</em>' : ''}<small>${ad}</small><b>${q.gun}. gün</b><span>${q.gece} / ${q.hepsi} gece, ${q.yildiz} yıldız</span><span>${para(q.para)}</span><span>${tarih(z)}</span></section>`; }
function karsilastir(s) {
SOR = s; const v = topla(), d = s.w === 'dosya', bos = bosMu(v); ses('uyari');
kit().sayfa(`<h2>${bos ? 'Dosyada bir seferin var' : d ? 'Dosyadaki sefer daha ileride' : 'İki ayrı kayıt var'}</h2><p class="soluk">${bos ? 'Bu tarayıcıda henüz oynanmamış. Dosyadaki seferle devam edelim mi?' : d ? 'Başka bir yerde oynamışsın. O kayıtla devam edelim mi?' : 'Hangisiyle devam edelim?'}</p>
<div class="kyk"${bos ? ' style="grid-template-columns:1fr"' : ''}>${kart('Dosyadaki', s.o.veri, s.o.zaman, d && !bos)}${bos ? '' : kart('Bu tarayıcıdaki', v, N.degisti, 0)}</div>${bos ? '' : '<p class="k soluk">Seçmediğin kayıt yedekte kalır.</p>'}
<div class="yy2"><button class="tus ${d ? 'ana' : ''}" data-g="kayit sec dosya">Dosyadakini yükle</button><button class="tus" data-g="kayit sec tarayici">${bos ? 'Yeni sefere başla' : 'Bu tarayıcıdakiyle devam et'}</button></div><button class="tus sade" data-g="geri">${s.h ? 'Vazgeç' : 'Sonra sor'}</button>`, () => { if (SOR) { SOR = null; D.sorma = 1; tazele(); } }, 'cet kyc');
}
async function sec(k) {
const s = SOR; if (!s) return; SOR = null;
try { if (s.h) { const q = await iste(s.h); if (q !== 'granted') { kit().perdeKapat(); return note('Tarayıcı izin vermedi, dosya bağlanmadı.', 'uyari'); } } } catch (e) { kit().perdeKapat(); return note('Tarayıcı izin vermedi, dosya bağlanmadı.', 'uyari'); }
kit().perdeKapat(); D.fark = null;
if (k === 'dosya') { if (s.h) await bagla(s.h, { esit: s.o.iz }); return yukle(s.o, { esit: s.o.iz }); }
if (!bosMu(s.o.veri)) yedek(s.o.veri, s.o.zaman); if (s.h) { await bagla(s.h); note('Kayıt dosyası bağlandı.', 'iyi'); } esitle(true);
}
async function yeni() {
let h; try { h = await showSaveFilePicker({ suggestedName: AD, startIn: 'desktop', id: 'kalkan-kayit', types: TIP }); } catch (e) { if (!vazgecti(e)) { console.warn('KAYIT', e && e.message); note('Dosya yeri seçilemedi. Aşağıdan elle kaydedebilirsin.', 'uyari'); } return; }
kit().perdeKapat(); await bagla(h); bak(); if (!N.degisti) N.degisti = Date.now(); if (!al('kariyer')) MAIN.save(); await esitle(true); if (D.d === 'calis') { ses('tamam'); note('Kayıt dosyası kuruldu.', 'iyi'); }
}
async function eski() {
let h, o; try { [h] = await showOpenFilePicker({ startIn: 'desktop', id: 'kalkan-kayit', types: TIP, multiple: false }); if (!h) return; const f = await sinirla(h.getFile()); o = f.size > EN ? { hata: 'yabanci' } : oku(await sinirla(f.text())); } catch (e) { if (!vazgecti(e)) note(HATA.okunmadi, 'uyari'); return; }
if (o.hata && o.hata !== 'bos') { kit().perdeKapat(); return note(HATA[o.hata], 'uyari'); } if (!o.hata && !o.ok) { kit().perdeKapat(); return note('Bu dosyada bozulma var, bağlanmadı. İstersen "Dosyadan yükle" ile dene.', 'uyari'); }
if (typeof h.isSameEntry === 'function' && D.h && D.d === 'calis' && await h.isSameEntry(D.h).catch(() => false)) { kit().perdeKapat(); return note('Bu dosya zaten bağlı.'); }
const v = topla(), z = izi(v), w = o.hata || bosMu(o.veri) ? 'tarayici' : kim(bosMu(v) ? '' : z, o.iz, D.h ? N.esit : '');
if (w === 'dosya' || w === 'catal') return karsilastir({ o, w, h });
sor('Bu dosyaya bağlanılsın mı?', `${esc(h.name)} bundan sonra kendiliğinden güncellenir. Tarayıcı izin sorarsa "Her ziyarette izin ver" de.`, 'Bağla', async () => { try { if (await iste(h) !== 'granted') throw 0; } catch (e) { return note('Tarayıcı izin vermedi, dosya bağlanmadı.', 'uyari'); } await bagla(h); await esitle(true); if (D.d === 'calis') note('Kayıt dosyası bağlandı.', 'iyi'); });
}
async function kaydet() {
if (typeof MAIN !== 'undefined' && MAIN.save && !savasta()) MAIN.save(); bak(); const z = N.degisti || Date.now(), r = await indir(new Blob([yaz(topla(), z)], { type: 'application/json' }), AD);
if (r === 'indi') { ses('tamam'); N.elle = Date.now(); not(); note('Dosyaya kaydedildi.', 'iyi'); } else if (r === 'bekle') note('Biraz sonra tekrar dene.', 'uyari'); else if (r === 'yok') note('Bu sayfada dosya kaydedilemiyor. Oyunu siteden aç.', 'uyari'); tazele();
}
function ac(o) {
if (o.hata) return note(HATA[o.hata], 'uyari'); if (savasta()) return note('Önce görevi bitir.', 'uyari');
const v = topla(), ayni = izi(v) === o.iz, y = bosMu(v) ? '' : ' Şimdiki seferin yedekte kalır.'; if (ayni) return note('Bu kayıt zaten açık.');
if (!o.ok) return sor('Dosyada bozulma var', `Kayıt sonradan değişmiş ya da zarar görmüş. Okunabilen kısmı yüklensin mi?${y}`, 'Yüklemeyi dene', () => yukle(o));
sor('Bu kayıt yüklensin mi?', `${kisa(ozetle(o.veri))}. ${o.zaman ? `Kayıt tarihi ${tarih(o.zaman, 1)}.` : ''}${y}`, 'Yükle', () => yukle(o));
}
async function dosyadan(f) { if (!f) return; let o; try { o = f.size > EN ? { hata: 'yabanci' } : oku(await f.text()); } catch (e) { return note(HATA.okunmadi, 'uyari'); } ac(o); }
function secDosya() { const e = document.createElement('input'); e.type = 'file'; e.accept = '.json,application/json'; e.style.display = 'none'; e.onchange = () => { const f = e.files[0]; e.remove(); dosyadan(f); }; for (const q of document.querySelectorAll('input.kysec')) q.remove(); e.className = 'kysec'; document.body.append(e); e.click(); }
async function izinVer() {
if (!D.h) return; let q; try { q = await iste(D.h); } catch (e) { q = 'prompt'; }
if (q === 'granted') { durum('bak'); await esitle(); if (D.d === 'calis') note('Kayıt dosyası yeniden yazılıyor.', 'iyi'); sorFark(); } else durum(q === 'denied' ? 'kapali' : 'izin');
}
const TUS = {
kur() { ses('sec'); kit().sayfa('<h2>Kayıt dosyası kurulsun mu?</h2><p class="soluk">Tarayıcı bir kez yer soracak, masaüstünü seç. Sonra oyun bu dosyaya kendisi yazar.</p><button class="tus ana" data-g="kayit yeni">Yeri seç</button><button class="tus" data-g="kayit bagla">Eski kayıt dosyam var</button><button class="tus sade" data-g="geri">Vazgeç</button>'); },
yeni, bagla: eski, sec, kaydet, izin: izinVer,
karsi() { if (D.fark) karsilastir(D.fark); }, tekrar() { D.hata = 0; D.sus = 0; esitle(); },
kes() { sor('Dosya bağı kesilsin mi?', 'Dosya masaüstünde kalır, oyun artık yazmaz.', 'Bağı kes', () => { cozul(); note('Dosyayla bağ kesildi.'); }); },
yukle() { ses('sec'); secDosya(); },
once() { const o = once(); if (!o) return tazele(); sor('Önceki kayda dönülsün mü?', `${kisa(ozetle(o.veri))}. ${o.zaman ? `Kayıt tarihi ${tarih(o.zaman, 1)}.` : ''} Şimdiki seferin yedekte kalır, buradan yine dönebilirsin.`, 'Geri dön', () => yukle(o, { geri: 1 })); }
};
function tus(k, v) { const f = TUS[k]; if (!f || savasta() && k !== 'kaydet') return; try { const r = f(v); if (r && r.catch) r.catch(e => console.error('KAYIT ' + k, e)); } catch (e) { console.error('KAYIT ' + k, e); } }
const acikE = id => { const e = document.getElementById(id); return !!e && !e.hidden; }, bosta = () => ['menu', 'ayar'].includes(UI.ekran) && !kit().savasta() && !acikE('perde') && !acikE('yuk') && !acikE('hata');
function sorFark() { if (D.fark && !D.sorma && !SOR && bosta()) karsilastir(D.fark); }
function ilkBas(e) {
if (D.d !== 'izin') { if (D.d !== 'bak') birak(); return; } if (e.type === 'keydown' && !['Enter', ' '].includes(e.key)) return; if (!['menu', 'ayar'].includes(UI.ekran) || acikE('yuk') || !(e.target.closest && e.target.closest('[data-g]')) || e.target.closest('[data-g^="kayit"]')) return; birak();
if (!N.izin) { N.izin = 1; not(); note('Tarayıcı sorunca "Her ziyarette izin ver" de, bir daha sormasın.'); } izinVer();
}
const birak = () => { for (const n of ['pointerup', 'keydown']) removeEventListener(n, ilkBas, true); };
function nobet() {
if (D.gidiyor) return; bak(); if (acilis && bosta()) { note(`${acilis.geri ? 'Önceki kayda dönüldü' : 'Kayıt yüklendi'}, ${acilis.gun}. gün.`, 'iyi'); acilis = null; }
if (typeof D.sus === 'string' && !kit().savasta() && !acikE('yuk')) { note(D.sus, 'uyari'); D.sus = 1; }
sorFark(); if (borc && D.h && ['calis', 'hata', 'kayip'].includes(D.d) && Date.now() > (D.sonra || 0) && Date.now() - (N.degisti || 0) > 1200) { if (D.d !== 'calis') { if (D.dene === N.degisti) return; D.dene = N.degisti; } esitle(); }
}
let acilis = uygulandi;
function basla() {
const A = kit().ACT; if (!A.kayit) A.kayit = (k, e, v) => tus(k, v);
const st = document.createElement('style'); st.textContent = CSS; document.head.append(st);
if (al('kariyer')) try { MAIN.save(); } catch (e) { }
bak(); if (!N.degisti && !bosMu(topla())) { N.degisti = Date.now(); not(); }
durum(secer() ? 'yok' : 'olmaz'); inenSor();
if (secer()) { for (const n of ['pointerup', 'keydown']) addEventListener(n, ilkBas, true); D.d = 'bak'; depo('readonly', s => s.get('dosya')).then(async h => { if (!h) { birak(); return durum('yok'); } D.h = h; await esitle(); }).catch(e => { console.warn('KAYIT', e && e.message); durum('yok'); }); }
setInterval(() => { try { nobet(); } catch (e) { if (!D.not_++) console.error('KAYIT', e); } }, 1500);
addEventListener('visibilitychange', () => { if (document.hidden && !D.gidiyor) { bak(); if (borc && D.d === 'calis') esitle(); } });
const dosyaMi = e => e.dataTransfer && [...e.dataTransfer.types].includes('Files');
addEventListener('dragover', e => { if (!dosyaMi(e)) return; e.preventDefault(); e.dataTransfer.dropEffect = savasta() ? 'none' : 'copy'; });
addEventListener('dragenter', e => { if (dosyaMi(e) && bosta()) note('Kayıt dosyasını buraya bırak.'); });
addEventListener('drop', e => { if (!dosyaMi(e)) return; e.preventDefault(); if (savasta()) return note('Önce görevi bitir.', 'uyari'); if (acikE('perde') || acikE('yuk')) return; dosyadan(e.dataTransfer.files[0]); });
if (typeof BUS !== 'undefined') BUS.on('end0', () => { if (OPS.S && OPS.S.cfg && OPS.S.cfg.sefer) { N.gece = sayi(N.gece) + 1; not(); } });
}
const rapor = () => { const n = sayi(N.gece); if (!OPS.S || !OPS.S.cfg || !OPS.S.cfg.sefer || !['yok', 'olmaz'].includes(D.d) || !elle() || n !== 1 && n % 3) return ''; return `<button class="tus" style="margin-top:12px" data-g="kayit ${D.d === 'yok' ? 'kur' : 'kaydet'}">${kit().ic('sefer')}${D.d === 'yok' ? 'Seferini masaüstünde bir dosyada tut' : 'Seferini dosyaya da kaydet'}</button>`; };
return { basla, sayfa: () => `<div id="kytl" class="kyt">${ic_()}</div>`, tus, tick() { }, rapor, indir, get durum() { return D.d; }, /* for the tests */ yaz, oku, kim, topla, izi, duz, crc, bosMu, ozetle, esitle, get not() { return N; }, kalici };
})();