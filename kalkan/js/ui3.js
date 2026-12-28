(() => {
'use strict';
const { $, $$, esc, ic, ses, show, bas, sayfa, perdeKapat, note, titre, durdur, dene, has, dk, oku, yaz, opt, savasta, sil, EK, ACT } = UI.kit, { min, max, round, floor, hypot, abs, atan2 } = Math;
const HR = () => typeof HAREKAT !== 'undefined' ? HAREKAT : null, KM = () => typeof KOMUTAN !== 'undefined' ? KOMUTAN : null, yuzde = v => '%' + round(clamp(v, 0, 1) * 100), S = UI.S;
const canli = () => savasta() && !OPS.end && !!(OPS.S && OPS.S.m), yer = () => OPS.S && OPS.S.m || YER.sahinkaya;
const km = m => nfmt(m / 1000) + ' km', yon = d => ['K', 'KD', 'D', 'GD', 'G', 'GB', 'B', 'KB'][round(wrap360(d) / 45) % 8];
const buyuk = s => s ? s[0].toLocaleUpperCase('tr') + s.slice(1) : '';
const JR = new Map();
function jetRes(e) {
const t = e.dataset.jet, b = e.getBoundingClientRect(); if (b.width < 4) return; e.dataset.ok = 1; const k = t + (b.width > 130 ? 'b' : 'k'); let c = JR.get(k);
if (!c && typeof JETS !== 'undefined') { c = dene(() => JETS.thumb(t, undefined, b.width > 130 ? 300 : 200, b.width > 130 ? 168 : 112, { tr: 0, canvas: true, az: -.95, el: .3 }), null); if (c && c.getContext) JR.set(k, c); }
if (c && c.getContext) { const q = document.createElement('canvas'); q.width = c.width; q.height = c.height; q.getContext('2d').drawImage(c, 0, 0); e.replaceChildren(q); } else e.innerHTML = sil(t === 'kizil' ? 'iha' : 'ucak');
}
const SUBAY = {
nermin: { cins: 'k', yas: 51, ton: 0, sac: 'topuz gri', tohum: 421, gozluk: 1 }, cemal: { cins: 'e', yas: 44, ton: 2, sac: 'kisa', tohum: 431, kiyafet: 'kamuflaj', yelek: 0, sapka: '', biyik: 1, gozluk: 0 },
selin: { cins: 'k', yas: 36, ton: 1, sac: 'at koyu', tohum: 433, kiyafet: 'kamuflaj', yelek: 0, sapka: '', gozluk: 0 }, rauf: { cins: 'e', yas: 47, ton: 1, sac: 'dokuk', tohum: 439, kiyafet: 'tulum', usta: 1, biyik: 1, gozluk: 0 }
};
const YZ = {}, PW = 264, PH = 300; let yzT = 0;
function subayCiz(id) {
const R = V.renderer; if (!R || typeof KISI === 'undefined' || YZ[id]) return; let k = null, rt = null; YZ[id] = -1;
const kur = o => KISI.yap(Object.assign({ id, tip: 'subay' }, o, { lod: V.q ? 0 : 1, otur: 0 }));
try {
try { k = kur(SUBAY[id]); } catch (x) { k = kur(Object.assign({}, SUBAY[id], { kiyafet: 'kamuflaj' })); }
const s = new THREE.Scene(), L = (c, i, x, y, z) => { const a = new THREE.DirectionalLight(c, i); a.position.set(x, y, z); s.add(a, a.target); }; s.add(k.g);
s.add(new THREE.HemisphereLight(0xc4d8e6, 0x4c4636, .6)); L(0xffe2b6, 1.5, -1.8, 1.7, 2.2); L(0x86b4ff, .55, 2.6, .8, .9); L(0xffd9a4, 1, 1.2, 1.7, -2.4);
k.duygu('notr'); for (let i = 0; i < 4; i++) k.tik(.1); /* less than a second in all: nobody blinks before that */ k.g.updateMatrixWorld(true); const v = new THREE.Vector3(); k.kafa.getWorldPosition(v);
const c = new THREE.PerspectiveCamera(24, PW / PH, .05, 20), sg = id === 'cemal' || id === 'nermin' ? 1 : -1; c.position.set(v.x + sg * .3, v.y + .02, v.z + 1.42); c.lookAt(v.x + .01 * sg, v.y - .085, v.z - .02); k.bak(new THREE.Vector3(v.x + sg * .16, v.y + .01, v.z + 2)); for (let i = 0; i < 5; i++) k.tik(.1); k.g.updateMatrixWorld(true); c.updateMatrixWorld();
const W2 = PW * 2, H2 = PH * 2, px = new Uint8Array(W2 * H2 * 4); rt = new THREE.WebGLRenderTarget(W2, H2, { format: THREE.RGBAFormat }); rt.texture.encoding = THREE.sRGBEncoding;
const ciz = () => { const ot = R.getRenderTarget(), cc = R.getClearColor(new THREE.Color()), ca = R.getClearAlpha(), sm = R.shadowMap.autoUpdate, ex = R.toneMappingExposure; try { R.toneMappingExposure = 1.06; R.shadowMap.autoUpdate = false; R.setRenderTarget(rt); R.setClearColor(0, 0); R.clear(); R.render(s, c); R.readRenderTargetPixels(rt, 0, 0, W2, H2, px); } finally { R.setRenderTarget(ot); R.setClearColor(cc, ca); R.shadowMap.autoUpdate = sm; R.toneMappingExposure = ex; } };
if (typeof POST !== 'undefined' && POST.ldr) POST.ldr(ciz); else ciz();
const a = document.createElement('canvas'); a.width = W2; a.height = H2; const g = a.getContext('2d'), im = g.createImageData(W2, H2), n = W2 * 4; for (let j = 0; j < H2; j++) im.data.set(px.subarray((H2 - 1 - j) * n, (H2 - j) * n), j * n); g.putImageData(im, 0, 0);
const b = document.createElement('canvas'); b.width = PW; b.height = PH; const q = b.getContext('2d'); q.imageSmoothingQuality = 'high'; arka(q, id); q.drawImage(a, 0, 0, PW, PH); { const d = q.createLinearGradient(0, PH * .72, 0, PH); d.addColorStop(0, 'rgba(8,14,12,0)'); d.addColorStop(1, 'rgba(8,14,12,.55)'); q.fillStyle = d; q.fillRect(0, 0, PW, PH); } YZ[id] = b;
} catch (x) { console.error('UI3.subay', x); }
if (rt) rt.dispose(); if (k && k.at) dene(() => k.at() || 1);
}
function arka(g, id) {
const r = rng({ nermin: 5, cemal: 9, selin: 14, rauf: 21 }[id] || 3), z = g.createLinearGradient(0, 0, PW, PH); z.addColorStop(0, '#2b4038'); z.addColorStop(.55, '#1a2a25'); z.addColorStop(1, '#0f1815'); g.fillStyle = z; g.fillRect(0, 0, PW, PH);
for (let i = 0; i < 9; i++) { const x = r() * PW, y = r() * PH * .7, q = 18 + r() * 46, c = ['140,217,168', '255,190,100', '120,190,220'][r() * 3 | 0], d = g.createRadialGradient(x, y, 0, x, y, q); d.addColorStop(0, `rgba(${c},.17)`); d.addColorStop(.8, `rgba(${c},.1)`); d.addColorStop(1, `rgba(${c},0)`); g.fillStyle = d; g.fillRect(x - q, y - q, 2 * q, 2 * q); }
}
const golgeK = '<svg viewBox="0 0 88 100" aria-hidden="true"><rect width="88" height="100" fill="#1d2e28"/><path fill="#5d7469" d="M44 20c11 0 17 8 17 19s-7 22-17 22-17-11-17-22 6-19 17-19zM8 100c2-22 14-31 28-33h16c14 2 26 11 28 33z"/></svg>';
const yuzH = (id, c = '') => `<span class="syz ${c}" data-yuz="${esc(id)}">${golgeK}</span>`;
function yuzler() {
for (const e of $$('[data-yuz]:not([data-ok])')) { const id = e.dataset.yuz, c = YZ[id]; if (c && c.getContext) { const q = document.createElement('canvas'); q.width = PW; q.height = PH; q.getContext('2d').drawImage(c, 0, 0); e.replaceChildren(q); e.dataset.ok = 1; } else if (!c && SUBAY[id]) { const n = performance.now(); if (n > yzT) { yzT = n + 90; subayCiz(id); } return; } else if (c === -1) e.dataset.ok = 1; }
}
const KISAT = { kol: 'F-16 kolu', hayalet: 'KAAN çifti', kizil: 'Kızılelma', onleme: 'Devriye' }, BASK = { balistik: 'Bu baskında en çok balistik füze var.', hava: 'Bu baskında en çok savaş uçağı var.', arh: 'Bu baskında radar avcısı uçaklar var.', seyir: 'Bu baskında en çok seyir füzesi var.', gemi: 'Bu baskın denizden geliyor.', iha: 'Bu baskında en çok kamikaze İHA var.', karma: 'Bu baskın karışık geliyor.', doygun: 'Bu baskın çok kalabalık geliyor.' };
const HV = UI.hava = { on: 0, tur: 'kol', hedef: [], koruma: false, c: null, ck: '', son: '', fuzeT: null, secti: 0 };
const hedefler = () => dene(() => HR().hedefler(), []) || [], fuzeVar = () => (TAARRUZ.rampa || []).some(r => r.tr === 0 && r.durum !== 'yok');
function plan(zorla) {
const P = HR().PAKET[HV.tur]; if (!P) return null; const L = hedefler(); HV.hedef = HV.hedef.filter(i => L.some(h => h.id === i)).slice(0, max(1, P.h));
const k = [HV.tur, HV.hedef, HV.koruma, HR().hak(), HR().aktif.length].join(); if (!zorla && k === HV.ck) return HV.c; HV.ck = k; HV.c = dene(() => HR().plan({ paket: HV.tur, hedef: P.h ? HV.hedef : [], koruma: HV.koruma }), { ok: false, neden: 'Plan çıkarılamadı', vurus: [], yol: [] }); harita(); return HV.c;
}
function harita() {
const h = HV.hedef[0] && (TAARRUZ.istih || []).find(q => String(q.id) === HV.hedef[0]), c = HV.c, P = HR().PAKET[HV.tur];
UI.taslak = { fuze: '', n: 1, hedef: P && P.h ? h || null : null, yol: [], irt: 'orta', sec: -1, sonuc: c && c.ok && c.yol.length ? { ok: true, yol: c.yol } : null };
}
const riskS = v => v < .06 ? ['Düşük', 'iyi'] : v < .2 ? ['Orta', 'amb'] : ['Yüksek', 'kotu'];
const etki = h => { const e = typeof DUSMAN !== 'undefined' && has(DUSMAN, 'etki') ? dene(() => DUSMAN.etki(h.yer || h.id), null) : null; return e && e.txt || h.neden || ''; };
function kartlar(P0) {
return `<div class="hqk">${P0.map(p => { const tam = HR().TAM[p.jet] || p.hazir, yok = !!p.kilit; return `<button class="hqt" data-g="hvTur ${p.id}" aria-pressed="${p.id === HV.tur}"><span class="hqr ${p.n > 1 ? 'cift' : ''}" data-jet="${p.jet}"></span><b>${esc(KISAT[p.id] || p.ad)}</b><span class="${yok ? 'kotu' : ''}">${yok ? esc(p.kilit) : `${p.n} uçak<i>, hazır ${p.hazir}/${tam}</i>`}</span></button>`; }).join('')}</div>`;
}
const ayri = h => { const P = HR().PAKET[HV.tur]; if (!(P && P.h > 1) || !HV.hedef.length || !HR().uzak) return null; const L = hedefler(), a = HV.hedef.map(i => L.find(q => q.id === i)).filter(q => q && q.id !== h.id); return a.length && HR().uzak(a[0], h) ? a[0] : null; };
function satir(h) {
const i = HV.hedef.indexOf(h.id), m = yer(), d = hypot(h.x - m.x, h.z - m.z), c = clamp(h.can, 0, 1), P = HR().PAKET[HV.tur], yol = HR().aktif.some(f => f.hedef && f.hedef.some(q => q.id === h.id) && !f.atti), uz = i < 0 && ayri(h);
return `<button class="hdk hqd ${uz ? 'uzk' : ''}" data-g="hvNokta ${esc(h.id)}" aria-pressed="${i >= 0}"><span class="rs" data-gorsel="h ${esc(h.id)}">${''}</span><div><b>${esc(h.ad)}</b>${h.oneri ? '<i class="et emr">Bu gece işe yarar</i>' : ''}<span>${esc(h.tur)}, ${km(d)} ${yon(atan2(h.x - m.x, -(h.z - m.z)) * R2D)}${yol ? ', <em>kolumuz yolda</em>' : ''}</span><span class="hqe">${uz ? `${esc(uz.ad)} ile aynı uçuşa uzak, ayrı uçuş ister.` : esc(etki(h))}</span><i class="hqc" title="Ayakta ${yuzde(c)}" style="--v:${round(c * 100)}%"><u></u></i></div><i class="hqn">${i >= 0 ? P && P.h > 1 ? i + 1 : ic('tamam') : ''}</i></button>`;
}
function neYapalim(L) {
const b = BASK[canli() ? OPS.S.tur : ''] || BASK.karma; return L[0] && L[0].oneri ? `${b} İlk sıradaki yeri vurursan sonraki dalga zayıflar.` : 'Vurduğun yer hemen toparlanamaz, hasarı kalır.';
}
function alt(c, P) {
const h = P.h ? HV.hedef.length : 1, ok = c && c.ok, rk = ok ? riskS(c.risk) : ['-', ''], L = hedefler(), hs = HV.hedef.map(i => L.find(q => q.id === i)).filter(Boolean), v = ok && c.vurus.length ? min(...c.vurus.map((q, i) => hs[i] ? clamp(q / max(.05, hs[i].can), 0, 1) : q)) : 0;
const ned = !h ? 'Listeden ya da haritadan bir hedef seç.' : c && !c.ok ? c.neden + '.' : '';
return `<div class="hqa">${ned ? `<p class="hqu ${h && c && !c.ok ? 'kotu' : ''}">${esc(ned)}</p>` : `<div class="hqs">${P.h ? `<div><b class="${v > .94 ? 'iyi' : v > .5 ? 'amb' : 'kotu'}">${v > .94 ? 'Yıkılır' : yuzde(v)}</b><span>${v > .94 ? 'beklenen' : 'yıkım'}</span></div>` : '<div><b class="iyi">8 füze</b><span>uçak ve seyir füzesine</span></div>'}<div><b class="${rk[1]}">${rk[0]}</b><span>uçaklara risk</span></div><div><b>${dk(P.h ? c.birak : c.sure)}</b><span>${P.h ? 'vuruşa kadar' : 'havada kalır'}</span></div></div>`}
<div class="hqb">${P.h ? `<label class="hqo"><button class="tus lam" role="switch" data-g="hvKor" aria-pressed="${HV.koruma}" aria-label="Koruma uçakları"></button><span>Koruma<small>2 F-16 önden gider</small></span></label>` : ''}<button class="tus ana" data-g="hvGit" ${ok ? '' : 'aria-disabled="true"'}>${ic('ucak')}Kalkış emri ver</button></div></div>`;
}
Object.assign(HV, {
var: () => !!HR() && canli(),
ac(a) { this.on = a === 'hava' ? 1 : a ? 0 : this.var() && (!fuzeVar() || this.son !== 'fuze') ? 1 : 0; if (!this.var()) this.on = 0; if (this.on) this.gir(); },
gir() { this.on = 1; this.son = 'hava'; this.fuzeT = UI.taslak && UI.taslak.fuze !== '' ? UI.taslak : null; this.ck = ''; if (!this.secti) { const L = hedefler(); const o = L.find(h => h.oneri && !HR().aktif.some(f => f.hedef && !f.atti && f.hedef.some(q => q.id === h.id))); /* not the place a flight is already on its way to */ this.hedef = o ? [o.id] : []; } plan(1); isaretle('vur'); },
cik() { if (!this.on) return; this.on = 0; this.son = 'fuze'; UI.taslak = this.fuzeT || { fuze: '', n: 1, hedef: null, yol: [], irt: 'alcak', sonuc: null, sec: -1 }; },
kapa() { if (this.on) UI.taslak = this.fuzeT; this.on = 0; },
serit() { return this.var() ? `<button class="tus lam" data-g="hvKip hava" aria-pressed="${!!this.on}">${ic('ucak')}Hava Kuvvetleri</button><button class="tus lam" data-g="hvKip fuze" aria-pressed="${!this.on}">${ic('fuze')}Kendi rampaların</button>` : ''; },
yaz() {
const q = $('#pks'); if (q) { const h = this.serit(); q.hidden = !h; if (q.dataset.h !== h) { q.dataset.h = h; q.innerHTML = h; } } const e = $('#ppn'); if (e) e.classList.toggle('hqm', !!this.on); if (!this.on) return false; const p = $('#ppi'), P0 = HR().paketler(), P = HR().PAKET[this.tur], c = plan(), L = hedefler(), n = HR().hak(), sy = p.scrollTop; if (!p) return true;
$('#padm').innerHTML = ''; $('#pln').textContent = n ? `${TIME.paused ? 'Saat durdu. ' : ''}${n} uçuş hakkın var` : 'Bu savaşın uçuş hakkı bitti';
const od = document.activeElement && p.contains(document.activeElement) ? document.activeElement.dataset.g : ''; const rt = UI.kit.resimTasi(p); p.innerHTML = `${kartlar(P0)}<p class="hqx${P.h ? ' ks' : ''}">${esc(P0.find(q => q.id === this.tur).txt)}${P.insan && P.h ? ' <span>Vurulan uçağın pilotu her zaman kurtarılır.</span>' : ''}</p>${P.h ? `<div class="hql"><h3>${P.h > 1 ? 'Hedefler, yakınsa iki tane' : 'Hedef'}</h3><p>${esc(neYapalim(L))}</p></div>${L.map(satir).join('') || '<p class="soluk">Vurulacak hedef kalmadı.</p>'}` : `<div class="hql"><h3>Nerede dönerler</h3><p>Baskının geldiği yönde, ${esc(yer().kisa || yer().ad)} önünde. Savaş uçağı ve seyir füzesi düşürürler, balistik füzeye karışmazlar.</p></div>`}`;
rt(); if (this.kay !== undefined || this.sonT === this.tur) p.scrollTop = sy; this.sonT = this.tur; const a = $('#palt'); a.innerHTML = alt(c, P); a.style.display = 'flex'; if (od) { const w = $$('[data-g]', p).find(x => x.dataset.g === od); if (w) w.focus({ preventScroll: true }); } return true;
},
dokun(hit) { if (!hit || hit.k !== 'istih') return; const h = hedefler().find(q => q.id === String(hit.id)); if (!h) return note('Bu yer vurulmuş, ayakta bir şey kalmadı.'); ACT.hvNokta(h.id); const e = $(`[data-g="hvNokta ${h.id}"]`); if (e) e.scrollIntoView({ block: 'nearest' }); },
hizli() { const e = $('[data-jet]:not([data-ok])'); if (e) jetRes(e); const k = [HR().hak(), HR().aktif.length, HR().hedefSay()].join(); if (k !== this.hk) { if (this.hk !== undefined) EK.plan.yaz(); this.hk = k; } }
});
Object.assign(ACT, {
hvKip(k) { ses('sec'); if (k === 'hava') HV.gir(); else HV.cik(); EK.plan.yaz(); EK.plan.hizli(); },
hvTur(k) { const P = HR().PAKET[k]; if (!P) return; HV.tur = k; if (!P.h) HV.koruma = false; HV.hedef.length = min(HV.hedef.length, max(1, P.h)); ses('sec'); titre(12); EK.plan.yaz(); HV.hizli(); },
hvNokta(id) { const P = HR().PAKET[HV.tur], i = HV.hedef.indexOf(id); if (!P.h) { HV.tur = 'kol'; HV.hedef = [id]; } else if (i >= 0) HV.hedef.splice(i, 1); else { const h = hedefler().find(q => q.id === id), a = h && ayri(h); if (a) { HV.hedef = [id]; note(`${a.ad} çok uzakta kalıyor, hedef ${h.ad} oldu.`, 'bilgi'); } else if (P.h > 1 && HV.hedef.length < P.h) HV.hedef.push(id); else HV.hedef = P.h > 1 ? [HV.hedef[0], id] : [id]; } HV.secti = 1; ses('sec'); titre(12); EK.plan.yaz(); },
hvKor() { HV.koruma = !HV.koruma; ses('tik'); EK.plan.yaz(); },
hvGit() {
const c = plan(); if (!c || !c.ok) { ses('hata'); return note(c && HV.hedef.length || !HR().PAKET[HV.tur].h ? c && c.neden || 'Plan hazır değil' : 'Önce bir hedef seç', 'uyari'); }
const r = HR().iste({ paket: HV.tur, hedef: HR().PAKET[HV.tur].h ? HV.hedef.slice() : [], koruma: HV.koruma }); if (typeof r === 'string') { ses('hata'); return note(r, 'uyari'); }
ses('hedef'); titre([60, 40, 90]); HV.hedef = []; HV.secti = 0; UI.taslak = null; show('komuta'); hatlar();
}
});
const FAZ = { hazirlik: 'Motorlar çalışıyor', kalkis: 'Kalkıyorlar', gidis: 'Hedefe', taarruz: 'Hedefin üstünde', donus: 'Dönüyorlar', devriye: 'Devriyede' };
let sonucL = [], ipc = null, hatK = '', kalT = 0; const KAL = {};
const IP = Object.assign({ vur: 0, kmt: 0 }, (o => ({ vur: o.vur ? 1 : 0, kmt: o.kmt ? 1 : 0 }))(Object(oku('ipucu', {}))));
let ipSus = 0; /* some quiet after a hint, before the other may come */
function isaretle(k) { if (ipc && ipc.k === k) { ipc = null; ipSus = performance.now() + 30000; } if (IP[k]) return; IP[k] = 1; yaz('ipucu', IP); }
function ucusH(h) {
const k = KAL[h.id] || (KAL[h.id] = HR().kalan(h)), t = h.faz === 'devriye' ? k.eve : h.atti || h.faz === 'donus' ? k.eve : k.birak, top = !h.P.h ? 170 : h.atti ? max(1, h.top.eve - h.top.birak) : max(1, h.top.birak), iptal = h.faz === 'hazirlik' || h.faz === 'devriye';
const f = h.faz === 'gidis' || h.faz === 'kalkis' ? `Hedefe ${dk(t)}` : h.faz === 'donus' ? `İnişe ${dk(t)}` : h.faz === 'devriye' ? `${h.vur ? h.vur + ' düşürdü, ' : ''}${dk(t)} kaldı` : FAZ[h.faz] || '';
return `<div class="hcp ${h.faz}"><button data-g="hvIzle ${h.id}" aria-label="${esc(h.ad)}, izle">${ic('ucak')}<span><b>${esc(h.cagri)}</b><small>${f}</small></span><i style="--v:${round(clamp(1 - t / top, 0, 1) * 100)}%"></i></button>${iptal ? `<button class="hgr" data-g="hvGeri ${h.id}" aria-label="Geri çağır">Geri çağır</button>` : ''}</div>`;
}
const sonucH = q => `<div class="hcp sn ${q.c}"><button data-g="hvSil">${ic(q.i || 'ucak')}<span><b>${esc(q.b)}</b><small>${esc(q.t)}</small></span></button></div>`;
function kmtH() {
const K = KM(); if (!K) return ''; const O = OPS.S, haz = !K.gorevde && K.D.id && O.faz === 'savunma' && O.n < 2 && !K.say.sure && O.t - (O.ilkT || 0) < 50 && !(O.sart || []).includes('komutansiz') && !(HR() && HR().aktif.length); if (!K.gorevde && !haz) return ''; const A = K.adaylar().find(a => a.secili); if (!A) return '';
/* the first minute of the night: the officer chosen at the desk waits for one touch, the same place gives the command back */ if (haz) return `<div class="hcp km"><button data-g="git komutan" aria-label="${esc(A.ad)}, komuta ayarları">${yuzH(A.id, 'kk')}<span><b>${esc(A.kisa)}</b><small>Emrini bekliyor</small></span></button><button class="hgr" data-g="kmtVer 1">Komutayı ver</button></div>`;
return `<div class="hcp km"><button data-g="git komutan" aria-label="${esc(A.ad)}, komuta ayarları">${yuzH(A.id, 'kk')}<span><b>${esc(A.kisa)}</b><small>Komuta onda</small></span></button><button class="hgr" data-g="kmtVer 0">Geri al</button></div>`;
}
const HZ = { on: 0, s: 0 }, temas = () => (UI.tehditler || []).some(t => t.atis);
function hizTik() {
const q = canli() && OPS.S.faz === 'savunma' && UI.ekran === 'komuta' && !TIME.paused && !(SAVUN.elle && SAVUN.elle.on); if (HZ.on && (!canli() || OPS.S.faz !== 'savunma' || temas() || (TIME.sec || 8) !== 8)) { const t = temas(); HZ.on = 0; HZ.s = 0; if ((TIME.sec || 8) === 8) UI.kit.hizla(1); if (t) { note('Hedef göründü, zaman yavaşladı.', 'uyari'); titre([30, 40, 30]); } return; }
HZ.s = q && !temas() ? HZ.s + .25 : 0;
}
const hzH = () => HZ.on ? `<div class="hcp hzk"><button data-g="hzTemas">${ic('saat')}<span><b>Zaman hızlı akıyor</b><small>Hedef gelince yavaşlar, dokun dursun</small></span></button></div>` : HZ.s > 1.5 && (TIME.sec || 1) < 8 ? `<div class="hcp hzk"><button data-g="hzTemas">${ic('sonraki')}<span><b>Hedef gelene kadar hızlandır</b></span></button></div>` : '';
ACT.hzTemas = () => { HZ.on = HZ.on ? 0 : 1; HZ.s = 0; UI.kit.hizla(HZ.on ? 8 : 1); hatlar(); };
const ipcH = () => ipc ? `<div class="hip"><p><b>${esc(ipc.b)}</b>${esc(ipc.t)}</p><div><button class="tus" data-g="ipcKapat">Sonra</button><button class="tus ana" data-g="ipcAc">${esc(ipc.d)}</button></div></div>` : '';
function hatlar() {
let e = $('#hvk3'); const G = typeof MAIN !== 'undefined' && MAIN.GIR && MAIN.GIR.on, v = canli() && UI.ekran === 'komuta' && !S.tumu && !G && !S.tasi; if (!v) { if (e && !e.hidden) { e.hidden = true; hatK = ''; } return; }
if (!e) { e = document.createElement('div'); e.id = 'hvk3'; $('#ust-kat').append(e); } const n = performance.now(); sonucL = sonucL.filter(q => q.s > n); const A = HR() ? HR().aktif : []; if (n > kalT) { kalT = n + 900; for (const k in KAL) delete KAL[k]; }
const h = hzH() + kmtH() + A.map(h => ucusH(h)).join('') + sonucL.map(sonucH).join('') + (ipc && !$('#ogret:not([hidden])') ? ipcH() : ''); if (h !== hatK) { hatK = h; e.innerHTML = h; } e.hidden = !h; if (!h) return; yerles(e);
}
const H1 = () => innerHeight;
function altta(e, a, G, z) {
const gor = i => { const q = $(i), b = q && !q.hidden && getComputedStyle(q).visibility !== 'hidden' ? q.getBoundingClientRect() : null; return b && b.height > 2 ? b : null; }; let t = a.bottom + 6, alt = G ? G.y + G.h : H1(); for (const i of ['#bny', '#ytk']) { const b = gor(i); if (b && b.bottom > t && b.top < t + 60) t = b.bottom + 6; } const s = gor('#tls'); if (s && s.top > a.bottom) alt = min(alt, s.top - 4);
e.style.top = t / z + 'px'; for (const c of e.children) c.style.visibility = c.getBoundingClientRect().bottom > alt || c.classList.contains('hip') ? 'hidden' : '';
}
function yerles(e) {
const L = UI.kit.L, s = $('#sht'), u = L && L.r.ust; if (!u) return; const z = L.Z || 1, gz = s && s.hidden || !s, sag = !opt.solak, ys = s && !gz ? parseFloat(s.style.top) : u.y + u.h + 7;
const x1 = u.x + u.w, k = L.dik ? 0 : gz ? 0 : 52, G = L.gorus; let y = L.dik && !gz ? ys + 54 : ys; const w = min(L.dik ? L.w * .62 : 268 * z, L.dik ? 250 : 330 * z);
e.classList.toggle('sol', !sag); e.classList.remove('yok1'); for (const c of e.children) if (c.style.visibility) c.style.visibility = ''; e.style.zoom = z; e.style.top = y / z + 'px'; e.style.width = w / z + 'px'; e.style.left = (sag ? x1 - k - w : u.x + k) / z + 'px';
/* the live card of ui2 in the same corner goes first */ const c = $('#cnl'); if (c && !c.hidden) { const a = c.getBoundingClientRect(), b = e.getBoundingClientRect(); const kes = b.width > 2 && a.height > 2 && a.left < b.right && a.right > b.left && a.top < Math.max(b.bottom, b.top + 60) && a.bottom > b.top, sag1 = b.right - a.right - 6; e.classList.toggle('dar', kes && !L.dik && H1() < 560);
if (kes) { if (!L.dik && H1() < 560) { /* the glass of a phone is not high enough for both: narrow beside it, or away while it speaks */ if (sag && sag1 > 104) { e.style.left = (a.right + 6) / z + 'px'; e.style.width = sag1 / z + 'px'; } else e.classList.add('yok1'); } else if (L.dik) altta(e, a, G, z); else e.style.top = (a.bottom + 6) / z + 'px'; } } else e.classList.remove('dar');
}
Object.assign(ACT, {
hvIzle(id) { const h = HR().bul(id), j = h && h.J.find(e => e.alive); ses('sec'); if (!j) return note('Uçaklar daha pistte değil.'); if (has(MAIN, 'view')) dene(() => MAIN.view('fuze', j) || 1); },
hvGeri(id) { const r = HR().geriCagir(id); if (r !== true) { ses('hata'); return note(r, 'uyari'); } ses('geri'); note('Uçuş geri çağrıldı.'); for (const k in KAL) delete KAL[k]; hatlar(); },
hvSil() { sonucL.length = 0; hatlar(); }, ipcKapat() { if (ipc) isaretle(ipc.k); ses('tik'); hatlar(); },
ipcAc() { const k = ipc && ipc.k; if (k) isaretle(k); ses('sec'); if (k === 'kmt') show('komutan'); else show('plan', 'hava'); }
});
const kayipT = r => { const n = r && r.kayip | 0, p = r && r.pilot | 0; return !n ? '' : p ? `${n} uçağımız düştü, ${p > 1 ? 'pilotlar' : 'pilot'} kurtarıldı` : `${n} insansız uçağımız düştü`; };
BUS.on('harekat', d => {
if (!d || !d.h || !savasta()) return; const h = d.h, n = performance.now(); for (const k in KAL) delete KAL[k];
if (d.k === 'sonuc' && h.P.h) { const R = h.sonuc && h.sonuc.hedef || [], y = R.filter(r => r.hasar > .95), v = R.filter(r => r.vuran); sonucL.push({ s: n + 11000, c: v.length ? 'iyi' : 'kotu', b: y.length ? `${y.map(r => r.ad).join(' ve ')} yıkıldı` : v.length ? `${v[0].ad} vuruldu` : 'Hedefe isabet yok', t: kayipT(h.sonuc) || 'Bütün uçaklar döndü', i: v.length ? 'tamam' : 'kapat' }); }
if (d.k === 'onay') isaretle('vur'); hatlar();
});
BUS.on('komutan', d => { if (d && d.k === 'devral') isaretle('kmt'); hatlar(); if (UI.ekran === 'komuta' && S.btp) EK.komuta.bat(); });
for (const n of ['ekran', 'basla', 'end']) BUS.on(n, () => { if (n !== 'ekran') { sonucL.length = 0; ipc = null; izlenen = 0; } hatlar(); });
let izlenen = 0;
function ipucu() {
if (ipc) { const n = performance.now(), d = min(1.5, (n - (ipc.n || n)) / 1000); ipc.n = n; if (canli() && UI.ekran === 'komuta' && $('#perde').hidden && (ipc.s = (ipc.s || 0) + d) > 40) { isaretle(ipc.k); return; } } /* nobody wants it: it goes by itself and does not come back */
if (ipc || performance.now() < ipSus || !canli() || UI.ekran !== 'komuta' || !$('#perde').hidden || !$('#ogret').hidden || V.ust === 'film' || OPS.S.faz !== 'savunma') return; const L = UI.tehditler || [], bos = L.filter(t => t.atis && !(t.hedefB && t.hedefB.length)).length, K = KM();
if (!IP.kmt && K && !K.gorevde && (bos >= 3 || L.length >= 7 || UI.ist.carp >= 2)) { izlenen += .25; if (izlenen > 4) ipc = { k: 'kmt', b: 'Yetişemiyor musun? ', t: 'Bir komutan bataryaları senin yerine yönetsin. İstediğin an geri alırsın.', d: 'Komutan seç' }; return; }
if (!IP.vur && HR() && HR().hak() > 0 && !HR().aktif.length && OPS.S.n > 1 && UI.ist.vur > 1 && L.length < 7) ipc = { k: 'vur', b: 'Hep savunmada kalma. ', t: 'Hava Kuvvetleri füzelerin kalktığı yeri vurabilir. Sonraki dalga hafifler.', d: 'Hedef seç' };
}
setInterval(() => { if (savasta() || $('#hvk3')) { hizTik(); hatlar(); ipucu(); } if (UI.ekran === 'komutan' || $('[data-yuz]:not([data-ok])')) yuzler(); }, 250);
UI.ekipSatir = B => { const q = B && B.ekip; if (!q || !(q.huy || q.yildiz || q.gece)) return ''; const n = [q.gece ? q.gece + ' gece' : '', q.isabet ? q.isabet + ' isabet' : ''].filter(Boolean).join(', '); return `<p class="ekl" title="${esc(q.huy || '')}">${q.yildiz ? `<i aria-label="${q.yildiz} yıldız">${'★'.repeat(clamp(q.yildiz | 0, 0, 3))}</i>` : ''}${q.lakap ? `<b>“${esc(q.lakap)}”</b>` : ''}${q.huy ? `<span>${esc(q.huyTxt ? q.huyTxt.replace(/\.$/, '') : q.huy)}</span>` : ''}${n ? `<small>${n}</small>` : ''}</p>`; };
const YETKI = { ates: ['Ateş', 'Ateş emrini o verir'], radar: ['Radar', 'Radar avcısı gelince kapatır'], ikmal: ['Bakım ve dolum', 'Rampaları doldurur, arızayı giderir'], devam: ['Dalgayı başlat', 'Arada seni beklemeden başlatır'] };
let bakilan = ''; const yildizS = n => `<span class="ysz" aria-label="Ustalık ${n}/5">${[0, 1, 2, 3, 4].map(i => `<i class="${i < n ? 'd' : ''}"></i>`).join('')}</span>`;
const komutT = () => { const K = KM(), D = K.D, A = K.adaylar().find(a => a.secili), sv = canli(); return !A ? { d: 'Önce bir subay seç', k: 1 } : K.gorevde ? { d: 'Komutayı geri al', g: 'kmtVer 0', c: 'al' } : sv ? { d: `Komutayı ver`, g: 'kmtVer 1', c: 'ana' } : { d: 'Savaşta komutayı ona verebilirsin', k: 1 }; };
EK.komutan = { tam: 1,
html() {
const K = KM(); if (!K) return `<div class="tam">${bas('Savunma komutanı')}</div>`; const L = K.adaylar(), D = K.D, s = L.find(a => a.secili); if (!L.some(a => a.id === bakilan)) bakilan = s ? s.id : L[0].id;
return `<div class="tam kmn" id="e-kmn">${bas('Savunma komutanı', `<span class="soluk kms">${K.gorevde ? 'Bataryalar onda, hava harekâtı sende' : 'Bataryaları senin yerine o yönetir'}</span>`)}<div class="kma"><div class="kmk">${L.map(a => this.kart(a, D)).join('')}</div><section class="kmp kay">${this.pano()}</section></div></div>`;
},
kart: (a, D) => `<button class="kmc ${a.secili ? 'sec' : ''}" data-g="kmtSec ${a.id}" aria-pressed="${!!a.secili}">${yuzH(a.id)}<div><b>${esc(a.ad.replace(/^(\S+) /, '$1<br>')).replace('&lt;br&gt;', '<br>')}</b><em>${esc(a.lakap)}</em><p class="kmt">${esc(a.txt)}</p><p class="ar">${ic('arti')}${esc(a.arti)}</p><p class="ek">${ic('eksi')}${esc(a.eksi)}</p><span class="kmg">${yildizS(a.usta)}${a.gece ? a.gece + ' gece komuta etti' : 'Seninle ilk gecesi'}</span></div>${a.secili ? '<i class="et emr">Seçili</i>' : ''}</button>`,
pano() {
const K = KM(), D = K.D, L = K.adaylar(), a = L.find(q => q.secili), t = komutT(), T = K.TAVIR, y = K.say; if (!a) return `<div class="kmb"><h3>Birini seç</h3><p>Seçtiğin subay ateş emrini, radarları ve ikmali üstlenir. Sen hava harekâtına, şehre ve karşılığa bakarsın.</p><p>Komutayı ne zaman istersen tek dokunuşla geri alırsın.</p></div><button class="tus ana kmv" aria-disabled="true">Önce bir subay seç</button>`;
return `<div class="kmb"><h3>${esc(a.kisa)} nasıl davransın?</h3><div class="dizge tek">${Object.keys(T).map(k => `<button class="tus lam" data-g="kmtTavir ${k}" aria-pressed="${D.tavir === k}">${T[k][0]}</button>`).join('')}</div><p class="soluk kmx">${esc(T[D.tavir][1])}</p></div><div class="kmy">${Object.keys(YETKI).map(k => `<div class="sat"><div>${YETKI[k][0]}<small>${YETKI[k][1]}</small></div><button class="tus lam" role="switch" data-g="kmtYetki ${k}" aria-pressed="${!!D.yetki[k]}" aria-label="${YETKI[k][0]}"></button></div>`).join('')}</div>${K.gorevde && y && (y.emir || y.vur) ? `<p class="kmz">Bu gece ${y.emir} emir verdi, ${y.vur} hedef düşürdü.</p>` : ''}<button class="tus kmv ${t.c || ''}" ${t.g ? `data-g="${t.g}"` : 'aria-disabled="true"'}>${K.gorevde ? ic('geri') : ''}${esc(t.d)}</button>`;
},
yaz() { const K = KM(), p = $('.kmp'); if (!p) return; const L = K.adaylar(); for (const a of L) { const e = $(`.kmc[data-g="kmtSec ${a.id}"]`); if (!e) continue; e.classList.toggle('sec', a.secili); e.setAttribute('aria-pressed', a.secili); const q = $('.et', e); if (q && !a.secili) q.remove(); if (!q && a.secili) e.insertAdjacentHTML('beforeend', '<i class="et emr">Seçili</i>'); } const y = p.scrollTop; p.innerHTML = this.pano(); p.scrollTop = y; const s = $('.kms'); if (s) s.textContent = K.gorevde ? 'Bataryalar onda, hava harekâtı sende' : 'Bataryaları senin yerine o yönetir'; },
ac() { isaretle('kmt'); yuzler(); } };
Object.assign(ACT, {
kmtSec(id) { const K = KM(), r = K.ata(id); if (r !== true) return note(r, 'uyari'); ses('tamam'); titre(18); EK.komutan.yaz(); },
kmtTavir(k) { KM().tavir(k); ses('tik'); titre(10); EK.komutan.yaz(); }, kmtYetki(k) { const D = KM().D; KM().yetki(k, D.yetki[k] ? 0 : 1); ses('tik'); EK.komutan.yaz(); },
kmtVer(b) { const K = KM(), r = K.ver(b === undefined || b === '' ? undefined : !!+b); if (typeof r === 'string') { ses('hata'); if (!K.D.id) return show('komutan'); return note(r, 'uyari'); } ses(r ? 'tamam' : 'takim'); titre(r ? [30, 40, 60] : 40); note(r ? 'Komuta onda. Geri almak için bir dokunuş yeter.' : 'Komuta yeniden sende.', 'iyi'); if (UI.ekran === 'komutan') UI.geri(); else if (!$('#perde').hidden) { perdeKapat(); } hatlar(); if (UI.ekran === 'komuta' && S.btp) { EK.komuta.bat(); } }
});
UI.komutanTus = (c = '') => { const K = KM(); if (!K || !canli()) return ''; const A = K.adaylar().find(a => a.secili); return K.gorevde ? `<button class="tus ${c}" data-g="kmtVer 0">${ic('geri')}Komutayı geri al</button>` : A ? `<button class="tus ${c}" data-g="kmtVer 1">${ic('asker')}Komutayı ver</button>` : `<button class="tus ${c}" data-g="git komutan">${ic('asker')}Komutan ata</button>`; };
UI.subay = (id, w = PW, h = PH) => { if (!YZ[id] && SUBAY[id]) subayCiz(id); const c = YZ[id]; if (!c || !c.getContext) return null; const q = document.createElement('canvas'); q.width = w; q.height = h; q.getContext('2d').drawImage(c, 0, 0, w, h); return q; }; UI.SUBAY = SUBAY;
const { ist, gunluk, raporDon, komFark, ogut, madalya, para, yildiz, baner, batAd } = UI.kit; let saatF = 0; BUS.on('end0', () => { saatF = W.t - (OPS.S && OPS.S.t || 0); });
const noktali = s => s && !/[.!?]$/.test(s) ? s + '.' : s || '';
function ozetL(r) {
if (Array.isArray(r.ozet) && r.ozet.length) return r.ozet.slice(0, 3);
const L = [ist.carp ? `${ist.vur} hedef düştü, ${ist.carp} tanesi geçti.` : ist.vur ? `${ist.vur} hedef düştü, hiçbiri geçmedi.` : 'Bu gece hiçbir hedef düşürülemedi.'], en = Object.values(ist.bat).sort((a, b) => b.v - a.v)[0]; if (en && en.v > 1) L.push(`En çok iş ${en.ad} bataryasındaydı, ${en.v} hedef vurdu.`); if (ist.bizim) L.push(`Karşı tarafta ${ist.bizim} isabet var.`); return L;
}
function gecenler(dalga) { const L = (OPS.S && OPS.S.sizan || []).filter(q => !dalga || q.dalga === dalga), M = new Map(); for (const q of L) { const k = q.ad + '|' + q.neden, o = M.get(k); if (o) { o.n++; if (q.yer !== 'boş arazi') o.q = q; } else M.set(k, { q, n: 1 }); } return [...M.values()].sort((a, b) => (b.q.yer !== 'boş arazi') - (a.q.yer !== 'boş arazi') || b.n - a.n || b.q.t - a.q.t); }
const nereye = q => q.yer === 'boş arazi' || !q.yer ? 'boş araziye düştü' : q.yer + ' vuruldu';
UI.sonDalga = () => {
const O = OPS.S; if (!O || !Array.isArray(O.sizan) || !(O.n > 0)) return ''; const L = gecenler(O.n), n = L.reduce((a, g) => a + g.n, 0); if (!n) return O.faz === 'ara' ? `<p class="sdl iyi">${ic('tamam')}<span>Bu dalgada hiçbir şey geçmedi.</span></p>` : '';
const g = L[0]; return `<p class="sdl">${ic('uyari')}<span><b>${n > 1 ? `${n} hedef geçti` : `${esc(g.q.ad)} geçti`}.</b> ${esc(noktali(g.q.neden))} <i>${esc(g.q.care)}</i></span></p>`;
};
function emirH() { const E = typeof SAVUN !== 'undefined' && SAVUN.emir; if (!E) return ''; const a = E.sen | 0, b = E.komutan | 0, c = E.kendi | 0, t = a + b + c; if (!t) return ''; return `<div class="emh"><i aria-hidden="true"><s style="flex:${a}"></s><s style="flex:${b}"></s><s style="flex:${c}"></s></i><p>Ateş emirleri: sen <b>${a}</b>${b ? `, komutan <b>${b}</b>` : ''}, bataryalar kendiliğinden <b>${c}</b></p></div>`; }
function ucusR() {
/* a flight that has struck but is still on its way home belongs on the sheet as well */ const H = HR(), Y = (H && H.aktif || []).filter(h => !h.sonuc && (h.r || h.vur || h.kayip)).map(h => ({ ad: h.ad, cagri: h.cagri, hedef: h.r || [], vur: h.vur, kayip: h.kayip, pilot: h.kurtulan, yolda: 1 })), L = [...Y, ...(H && H.rapor || [])].slice(0, 4); if (!L.length) return '';
return `<h3>Hava harekâtı</h3>${L.map(r => { const v = (r.hedef || []).filter(q => q.hasar > 0), t = v.length ? v.slice(0, 2).map(q => `${q.ad} ${q.hasar > .95 ? 'yıkıldı' : yuzde(q.hasar) + ' hasarlı'}`).join(', ') : r.vur ? `${r.vur} hedef düşürdü` : (r.hedef || []).length ? 'Hedefe isabet yok' : 'Hiçbir hedef düşürmedi'; return `<div class="rpu">${ic('ucak')}<div><b>${esc(r.ad)}${r.cagri ? `, ${esc(r.cagri)}` : ''}</b><span>${esc(t)}. ${r.kayip ? kayipT(r) + '.' : r.yolda ? 'Eve dönüyorlar.' : 'Uçakların hepsi döndü.'}</span></div></div>`; }).join('')}`;
}
const IMZA = { nermin: ['Atılan her füze yerini buldu mu diye saydık. Yarın daha azıyla yaparız.', 'Mühimmatı erken bitirdik. Bunu ben üstleniyorum.'], cemal: ['İzi gördük, vurduk. Ekipler çelik gibiydi.', 'Hızlıydık ama yetmedi. Bir batarya daha isterim.'], selin: ['Radarlar ayakta kaldı, gerisi kendiliğinden geldi.', 'Sürü bizi böldü. Yakına bir top daha koyalım.'], rauf: ['Rampalar hiç boş kalmadı. Çocuklar bir çayı hak etti.', 'Arızaları yetiştirdik, ateşi yetiştiremedik.'] };
let yonetti = ''; BUS.on('komutan', d => { if (d.k === 'devral') yonetti = d.id; }); BUS.on('basla', () => { yonetti = ''; });
function imzaH(k) { const K = KM(), A = K && K.ADAY[yonetti]; const y = K && K.say; if (!A || !(y && y.sure > 60 || K.gorevde)) return ''; return `<div class="imz">${yuzH(yonetti)}<p>“${esc(OPS.end && OPS.end.komutan && OPS.end.komutan.txt || IMZA[yonetti][k ? 0 : 1])}”<b>${esc(A.kisa)}</b><small>${y && y.vur ? `${y.vur} hedef onun emriyle düştü` : 'Savunma komutanı'}</small></p></div>`; }
const egri = L => { const n = L.length, m = max(3, ...L.map(q => q.dalga)); return `<div class="son10" role="img" aria-label="Son ${n} nöbet: ${L.map(q => q.dalga).join(', ')} dalga">${L.map((q, i) => `<i class="${i === n - 1 ? 'bu' : ''}" style="--h:${round(q.dalga / m * 100)}%"><b>${q.dalga}</b></i>`).join('')}</div>`; };
function nobetSon(r) {
const q = r.nobet, N = OPS.nobet; if (!q || !N) return ''; const L = N.son || [], g = q.gunluk && dene(() => N.gunluk(), null);
return `<div class="nbs"><div class="nbr"><b>${q.dalga}</b><span>dalga tuttun<small>${q.rekor ? q.eski ? `Yeni rekor! Eskisi ${q.eski} dalgaydı.` : 'Bu yerin ilk rekoru senin.' : q.eski ? `Rekorun ${q.eski} dalga.` : ''}</small></span></div>${L.length > 1 ? `<h3>Son ${L.length} nöbet</h3>${egri(L)}` : ''}${g && g.metin ? `<pre class="nbm">${esc(g.metin)}</pre><button class="tus" data-g="nobKop">${ic('defter')}Sonucu kopyala</button>${q.sayildi ? '' : '<p class="kk soluk">Günün ilk denemesi sayılır, bu tur kayda geçmedi.</p>'}` : ''}</div>`;
}
UI.kendiBaslar = () => { const K = KM(), D1 = K && K.gorevde && K.D; return D1 && D1.yetki && D1.yetki.devam && K.ADAY[D1.id] ? K.ADAY[D1.id].kisa : ''; };
EK.rapor.html = function (r) {
r = r || Object(OPS.end); const O = OPS.S || {}, k = r.kazandi !== undefined ? !!r.kazandi : true, y = r.yildiz !== undefined ? r.yildiz : k ? ist.carp ? ist.carp < 3 ? 2 : 1 : 3 : 0, top = ist.vur + ist.carp; this.k = k; this.y = y;
const yM = r.madalya || [], odul = yM.length || r.terfi, bl = Object.values(ist.bat).sort((a, b) => b.v - a.v).slice(0, 9), T0 = Object.entries(ist.tur).sort((a, b) => b[1].v - a[1].v), t1 = max(60, W.t || 60), hv = gunluk().filter(g => ['vurus', 'hasar'].includes(g.tur)), G = gecenler().slice(0, 5), film = has(REPLAY, 'var') ? dene(() => REPLAY.var(), []) || [] : [], kas = O.cfg && O.cfg.sefer && OPS.sefer && OPS.sefer.para !== undefined ? OPS.sefer.para : null, kyt = typeof KAYIT !== 'undefined' && has(KAYIT, 'rapor') ? dene(() => KAYIT.rapor(), '') || '' : '';
this.G = G; const imz = imzaH(k), bitti = k && OPS.sefer && OPS.sefer.liste.every(q => q.durum === 'bitti');
return `<div class="tam koyu"><div class="rps"><div class="rsc kay"><div class="kgt rpk kay"><div class="ust1 dkt"><span>GÖREV SONU RAPORU</span><span>Süre ${dk(W.t || 0)}</span></div><h2>${esc(r.baslik || (k ? 'Hat tutuldu' : 'Hat yarıldı'))}</h2>${yildiz(y)}<div class="rpo">${ozetL(r).map(t => `<p>${esc(t)}</p>`).join('')}</div>${kas !== null || r.odenek > 0 ? `<div class="rpp"><span>Kasan<b>${para(kas === null ? r.odenek : kas)}</b></span>${r.odenek > 0 ? `<span>Bu gecenin ödeneği<b>+${para(r.odenek)}</b></span>` : ''}</div>` : ''}${emirH()}${imz}<p class="rpt1">${esc(r.txt || '')}${r.odenek > 0 ? ' ' + (bitti ? 'Sefer bitti, kasandaki para artık onarıma gider.' : k ? '' : 'Ödenek kaybettiğin gece de gelir.') : ''}</p>
<details class="rpd"><summary>Bütün sayılar</summary><dl class="dkt">${[['Vurulan', ist.vur], ['Yere düşen', ist.carp], ['Önleme oranı', top ? yuzde(ist.vur / top) : 'yok'], ['Atılan füze', ist.atis], ['Atılan füzenin değeri', para(ist.harc)], ...(r.puan !== undefined ? [['Puan', nfmt(r.puan)]] : []), ...(r.satir || []).filter(q => !odul || !['Terfi', 'Madalya'].includes(q[0]))].map(q => `<dt>${esc(q[0])}</dt><dd>${esc(String(q[1]))}</dd>`).join('')}</dl>${bl.length ? `<table class="rpt"><tr><th>Batarya</th><th>Atış</th><th>İsabet</th></tr>${bl.map(b => `<tr><td>${esc(b.ad)}</td><td>${b.a}</td><td>${b.v}</td></tr>`).join('')}</table>` : ''}${T0.length ? `<table class="rpt"><tr><th>Gelen</th><th>Vurulan</th><th>Geçen</th></tr>${T0.map(([a, b]) => `<tr><td>${esc(a)}</td><td>${b.v}</td><td>${b.g}</td></tr>`).join('')}</table>` : ''}</details><span class="dmg ${k ? 'yes' : ''}">${k ? 'BAŞARILI' : 'BAŞARISIZ'}</span></div>
<div class="rpi kay">${nobetSon(r)}${odul ? `<div class="odl">${r.terfi ? `<div class="trf"><small>Terfi ettin</small><b>${esc(r.terfi)}</b></div>` : ''}${yM.map((m, i) => { const j = OPS.kariyer ? (OPS.kariyer.madalya || []).findIndex(q => q.id === m.id) : i; return `<div class="ymd">${madalya(max(0, j), 1, m.id)}<b>${esc(m.ad)}</b></div>`; }).join('')}</div>` : ''}${G.length ? `<h3>Neden geçti</h3><div class="gcl">${G.map((g, i) => { const q = g.q, ic1 = `${sil(q.sinif)}<div><b>${esc(q.ad)}${g.n > 1 ? ' ×' + g.n : ''}</b><em>${esc(buyuk(nereye(q)))}</em><span>${esc(noktali(q.neden))} <i>${esc(q.care)}</i></span></div>`; return film.length ? `<button class="gcr" data-g="rprIzle ${i}" aria-label="${esc(q.ad)}, bu anı izle">${ic1}${ic('film')}</button>` : `<div class="gcr">${ic1}</div>`; }).join('')}</div>` : top ? `<p class="gcy">${ic('tamam')}Hiçbir şey geçmedi. Eksiksiz bir savunma.</p>` : ''}${hv.length > 2 ? `<h3>Baskının seyri</h3><svg class="syrz" viewBox="0 0 400 54" preserveAspectRatio="none" role="img" aria-label="Zaman çizgisi"><path d="M0 27H400" stroke="rgba(198,226,214,.4)"/>${hv.map(g => { const x = (clamp(g.t / t1, 0, 1) * 396 + 2).toFixed(1); return g.tur === 'vurus' ? `<path d="M${x} 25V6" stroke="#8fd98a" stroke-width="2.500"/>` : `<path d="M${x} 29V48" stroke="#ff5a36" stroke-width="2.500"/>`; }).join('')}</svg><p class="kk soluk">Üstte vurduklarımız, altta kayıplar</p>` : ''}${ucusR()}${komFark(r)}${k || G.length ? '' : ogut()}${kyt}</div></div>
<div class="rpb">${film.length ? `<button class="tus" data-g="film">${ic('film')}En iyi anı izle</button>` : ''}<div class="yy"><button class="tus ${k ? '' : 'ana'}" data-g="yeniden">Yeniden oyna</button><button class="tus ${k ? 'ana' : ''}" data-g="cik">${raporDon(k)}</button></div></div></div></div>`;
};
{ const ac = EK.rapor.ac; EK.rapor.ac = function () { const r = ac.call(this); yuzler(); return r; }; }
ACT.rprIzle = i => {
const g = EK.rapor.G && EK.rapor.G[+i]; if (!g || !has(REPLAY, 'play')) return; const t = g.q.t + saatF, L = dene(() => REPLAY.var(), []) || [], m = L.map((q, j) => [abs(q.t - t), j]).sort((a, b) => a[0] - b[0])[0]; ses('sec');
if (has(REPLAY, 'olayVar') && dene(() => REPLAY.olayVar(t), false) && dene(() => REPLAY.play({ olay: t }), false)) return;
if (m && m[0] < 2.5 && dene(() => REPLAY.play(L[m[1]].i === undefined ? m[1] : L[m[1]].i), false)) return;
if (dene(() => REPLAY.play('tum'), false)) { const s = has(REPLAY, 'plan') && (REPLAY.plan() || []).find(q => q.T1 > t - 3); if (s) dene(() => REPLAY.git(s.f0 + clamp((t - 3 - s.T0) / max(.1, s.T1 - s.T0), 0, .95) * s.L) || 1); } else note('Bu an kayıtta yok.', 'bilgi');
};
const ORNEK = { balistik: 'balistik', doygun: 'balistik', iha: 'iha', karma: 'iha', hava: 'hava', arh: 'hava', seyir: 'seyir', gemi: 'seyir' };
const SOZ = {
nermin: { balistik: 'Uzun menzilliyi balistiğe saklayalım, küçüklere toplar yeter.', iha: 'Sürüye pahalı füze harcamayalım. Yakındaki toplar yeter.', hava: 'Radarların hepsi birden açık olmasın. Uçak sabırsızdır, biz değiliz.', seyir: 'Alçaktan gelecekler. İlk gördüğümüzde değil, emin olunca atalım.' },
cemal: { balistik: 'Her balistiğe iki füze. Sonrasını sonra düşünürüz.', iha: 'Uzakta başlayalım. Şehrin üstüne vardılar mı iş işten geçer.', hava: 'Uçağı menzilin ucunda karşılayalım, yaklaşmasına izin vermeyelim.', seyir: 'Gördüğümüz an ateş. Seyir füzesi ikinci şansı az verir.' },
selin: { balistik: 'Radarları sırayla açalım, balistik gelmeden önce hepsi yayında olsun.', iha: 'Kalabalık gözü yorar. Birkaç hedefi siz alırsanız gerisi bende.', hava: 'Radar avcıları bu gece burada. Yayını kesmeyi bilen kazanır.', seyir: 'Alçak uçuşu görmek için bir radar yüksekte olmalı.' },
rauf: { balistik: 'Rampalar dolu girsin. Balistik gelirken yükleme zor olur.', iha: 'Topların mermisi tam olsun, sürü uzun sürer.', hava: 'Yedek ekip hazır, arıza çıkarsa beklemeyiz.', seyir: 'Dalga arası kısa. Boşalan rampayı bekletmeden dolduralım.' }
};
UI.brif = {
ek(B, c) {
const K = KM(), A = c.sefer && K && K.D.id && K.ADAY[K.D.id] || null, b = B.bicim || [], U = (B.vurulan || []).find(t => /^Gerilim/.test(t)), V = (B.vurulan || []).filter(t => t !== U).slice(0, 3), L = []; if (U) L.push(`<p class="brb">${ic('uyari')}<span>${esc(U)}</span></p>`);
if (b.length) L.push(`<p class="brb">${ic('uyari')}<span>Beklenen baskın: <b>${b.map(esc).join('</b> ya da <b>')}</b></span></p>`);
if (V.length) L.push(`<div class="brv"><b>Vuruşlarının karşılığı</b>${V.map(t => `<span>${ic('tamam')}${esc(noktali(t))}</span>`).join('')}</div>`);
if (B.rakip) L.push(`<p class="gv brk"><b>Karşındaki:</b> ${esc(B.rakip.ad)}${B.rakip.huyAd ? `, ${esc(B.rakip.huyAd.toLocaleLowerCase('tr'))}` : ''}. ${esc(noktali(B.rakip.txt))}</p>`);
if (A) L.push(`<div class="imz brm">${yuzH(A.id)}<p>“${esc(SOZ[A.id][ORNEK[c.tur] || 'iha'])}”<b>${esc(A.kisa)}</b></p></div>`);
return L.join('');
},
ok(c, y, w, h, m) {
if (!w || !h) return ''; let D = []; if (c.tur !== 'gemi') { if (has(DUSMAN, 'yanlar')) D = dene(() => DUSMAN.yanlar(y), []) || []; else D = (has(DUSMAN, 'yollar') ? dene(() => DUSMAN.yollar(y, c.tur), []) || [] : []).map(q => atan2(q.yol[0][0] - y.x, -(q.yol[0][1] - y.z))); }
D = D.filter(isFinite).sort((a, b) => a - b); const U = []; for (const a of D) if (!U.some(b => abs(atan2(Math.sin(a - b), Math.cos(a - b))) < .42)) U.push(a); if (U.length > 3) U.splice(1, U.length - 2, U[U.length >> 1]);
const X = w / 2, Y = h / 2, r = min(w, h) * .205, s = w / m, YA = ['kuzeyden', 'kuzeydoğudan', 'doğudan', 'güneydoğudan', 'güneyden', 'güneybatıdan', 'batıdan', 'kuzeybatıdan'], yaz1 = new Set();
const ok = U.map((a, i) => { const dx = Math.sin(a), dy = -Math.cos(a), R1 = min((X - 16) / max(.01, abs(dx)), (Y - 16) / max(.01, abs(dy))), a0 = [X + dx * R1, Y + dy * R1], a1 = [X + dx * (r + 9), Y + dy * (r + 9)], nx = -dy, ny = dx, e = (i % 2 ? -1 : 1) * R1 * .13, q = [(a0[0] + a1[0]) / 2 + nx * e, (a0[1] + a1[1]) / 2 + ny * e], u = atan2(a1[1] - q[1], a1[0] - q[0]), u1 = u + 2.55, u2 = u - 2.55, ad = YA[round((a / 6.2832 + 2) * 8) % 8], t = yaz1.has(ad) ? '' : ad; yaz1.add(ad); const lx = clamp(a0[0] + nx * e * .5 - dx * 10, 52, w - 52), ly = clamp(a0[1] + ny * e * .5 - dy * 10 + (abs(dx) > .7 ? 24 : 4), 18, h - 8); return `<path class="o" style="--i:${i}" pathLength="1" d="M${a0.map(v => v.toFixed(1))}Q${q.map(v => v.toFixed(1))} ${a1.map(v => v.toFixed(1))}"/><path class="u" d="M${a1.map(v => v.toFixed(1))}L${(a1[0] + Math.cos(u1) * 15).toFixed(1)} ${(a1[1] + Math.sin(u1) * 15).toFixed(1)}M${a1.map(v => v.toFixed(1))}L${(a1[0] + Math.cos(u2) * 15).toFixed(1)} ${(a1[1] + Math.sin(u2) * 15).toFixed(1)}"/>${t ? `<text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}">${t}</text>` : ''}`; }).join('');
const bt = (c.bat || []).filter(b => isFinite(b[1]) && isFinite(b[2])).slice(0, 12).map(b => `<path class="b" d="M${(X + b[1] * s).toFixed(1)} ${(Y + b[2] * s - 5).toFixed(1)}l5 9h-10z"/>`).join('');
return `<svg class="bok" viewBox="0 0 ${w} ${h}" aria-hidden="true"><ellipse class="o" pathLength="1" cx="${X}" cy="${Y}" rx="${r}" ry="${r * .93}" transform="rotate(12 ${X} ${Y})"/>${bt}${ok}</svg>`;
},
sart: [], ac() { yuzler(); },
sartlar(c) { if (c.mod === 'nobet' || !has(OPS, 'sartlar') || !has(OPS, 'sartla')) return []; const g = c.sefer || c.gece, won = !g || OPS.sefer && (OPS.sefer.liste.find(q => q.id === g) || {}).yildiz > 0; return won ? dene(() => OPS.sartlar(c), []) || [] : []; },
sartH(c) {
const G = this.sart = [].concat(c.sart || []); if (c.mod === 'nobet') { const A = c.gunluk && OPS.nobet ? dene(() => OPS.nobet.gunluk().sartAd, []) : []; return A && A.length ? `<p class="gv"><b>Bugünün şartı:</b> ${A.map(esc).join(', ')}</p>` : ''; }
const L = this.sartlar(c); if (!L.length) return ''; return `<div class="srt"><p><b>Zor şart</b> <span>En çok üç tane seçebilirsin. Kazanırsan işareti siciline işlenir.</span></p><div class="srl">${L.map(q => `<button data-g="brifSart ${q.id}" aria-pressed="${G.includes(q.id)}" ${q.kilit ? `aria-disabled="true" title="${esc(q.kilit)}"` : ''}>${q.var ? ic('tamam') : ''}${esc(q.ad)}</button>`).join('')}</div><p class="srx" aria-live="polite"></p></div>`;
},
degisti(c) { return !!c && this.sartlar(c).length && [].concat(c.sart || []).slice().sort().join() !== this.sart.slice().sort().join(); }, yeni(c) { return dene(() => OPS.sartla(Object.assign({}, c), this.sart.slice()), c) || c; }
};
const sartTxt = (c, id) => { const q = UI.brif.sartlar(c).find(a => a.id === id); return q ? q.kilit || q.txt + (q.arti ? ` Puana yüzde ${round(q.arti * (q.arti > 3 ? 1 : 100))} eklenir.` : '') : ''; };
ACT.brifSart = id => { const B = UI.brif, c = UI.S.cfg || {}, q = B.sartlar(c).find(a => a.id === id); if (!q) return; const p = $('.srx', $('#yuk') || document); if (q.kilit) { if (p) p.textContent = q.kilit; return ses('hata'); } const i = B.sart.indexOf(id); if (i >= 0) B.sart.splice(i, 1); else if (B.sart.length > 2) { if (p) p.textContent = 'En çok üç şart seçilir.'; return ses('hata'); } else B.sart.push(id); ses('tik'); titre(12); if (p) p.textContent = i >= 0 ? '' : sartTxt(c, id); for (const e of document.querySelectorAll('[data-g^="brifSart "]')) e.setAttribute('aria-pressed', B.sart.includes(e.dataset.g.slice(9))); };
const kurC = UI.kit.kurC; let nbMod = '', nbSart = [], nbYer = '';
const NB = () => OPS.nobet || null;
UI.nobet = {
get mod() { return nbMod; }, sil() { nbMod = ''; },
kart() { const N = NB(); if (!N) return ''; const k = N.kilit, g = k ? null : dene(() => N.gunluk(), null), e = N.enIyi && N.enIyi[0]; return `<div class="nbk">${[['nobet', 'Bitmeyen gece', k || (e ? `En iyin ${esc(e.yer)}, ${e.dalga} dalga` : 'Tutabildiğin kadar dalga')], ['gunluk', 'Günün baskını', k ? '' : g && g.denendi ? `Bugün ${g.sonuc.dalga} dalga tuttun` : 'Bugün herkese aynı baskın']].map(q => `<button class="kv1 kvn" data-g="nobMod ${q[0]}" aria-pressed="${nbMod === q[0]}" ${k ? 'aria-disabled="true"' : ''}><span class="rsl">${ic(k ? 'kilit' : q[0] === 'nobet' ? 'ay' : 'takvim')}</span><b>${q[1]}</b><span class="k">${esc(q[2])}</span></button>`).join('')}</div>`; },
ozet() {
const N = NB(); if (!nbMod || !N || N.kilit) return ''; const g = nbMod === 'gunluk' ? N.gunluk() : null, Y = N.yerler(); if (!Y.some(q => q.id === nbYer)) nbYer = (Y.find(q => q.id === kurC.merkez) || Y[0]).id; const KL = UI.kit.KLIST(), ad = (k, v) => (KL[k].find(a => a[0] === v) || KL[k][0])[1];
const sec = (k, t, v, c = '') => `<div class="ad1 ${c}"><button class="cm" data-g="nobA ${k} -1" aria-label="${t}, önceki">${ic('onceki')}</button><div aria-live="polite"><small>${t}</small>${esc(v)}</div><button class="cm" data-g="nobA ${k} 1" aria-label="${t}, sonraki">${ic('sonraki')}</button></div>`;
if (g) return `<div class="shn"><canvas id="shc"></canvas><div><h2>Günün baskını</h2><p>${esc(g.tarih)}, ${esc(g.yer)}</p></div></div><p class="nbx">${esc(g.yer)}, saat ${esc(g.saat)}, hava ${esc(String(g.hava).toLocaleLowerCase('tr'))}. Şart: <b>${g.sartAd.map(esc).join(', ')}</b>. Aynı gün herkese aynı baskın gelir, ilk denemen sayılır.</p>${g.sonuc ? `<pre class="nbm">${esc(g.metin)}</pre><button class="tus" data-g="nobKop">${ic('defter')}Sonucu kopyala</button>` : ''}${g.son7 && g.son7.length > 1 ? `<h3>Son günler</h3>${egri(g.son7)}` : ''}<button class="tus ana" data-g="nobBasla">${g.denendi ? 'Alıştırma olarak oyna' : 'Bugünkü baskına gir'}</button>`;
const L = dene(() => OPS.sartlar({ mod: 'nobet', merkez: nbYer }), []) || [], r = dene(() => N.rekor(nbYer), null), son = N.son || [];
return `<div class="shn"><canvas id="shc"></canvas><div><h2>Bitmeyen gece</h2><p>${r ? `Buradaki rekorun ${r.dalga} dalga, ${r.vur} hedef` : 'Burada henüz nöbet tutmadın'}</p></div></div><div class="adg">${sec('yer', 'Korunacak yer', (Y.find(q => q.id === nbYer) || Y[0]).ad, 'gen')}${sec('tod', 'Vakit', ad('tod', kurC.tod))}${sec('wx', 'Hava', ad('wx', kurC.wx))}</div>${L.length ? `<div class="srl kys">${L.filter(q => !q.kilit).map(q => `<button data-g="nobSart ${q.id}" aria-pressed="${nbSart.includes(q.id)}" title="${esc(q.txt)}">${esc(q.ad)}</button>`).join('')}</div>` : ''}${son.length > 1 ? `<h3>Son ${son.length} nöbet</h3>${egri(son)}` : ''}<p class="nbx">Dalgalar durmaz, her biri öncekinden büyüktür. Her üçüncü dalgadan sonra üç hediyeden birini seçersin.</p><button class="tus ana" data-g="nobBasla">Nöbete başla</button>`;
},
/** place and hour of the picture on the page */ get yer() { const g = nbMod === 'gunluk' && NB() ? NB().gunluk() : null; return nbMod ? g ? { id: g.merkez, tod: g.tod, wx: g.wx } : { id: nbYer, tod: kurC.tod, wx: kurC.wx } : null; },
hediye() { const N = NB(), L = N && N.hediyeler; return L && L.length ? `<div class="arab"><h2>Bir hediye seç</h2><p class="soluk">${OPS.S.tuttu || OPS.S.n} dalgadır ayaktasın. Üçünden biri senin.</p></div><div class="hdy">${L.map((q, i) => `<button data-g="nobHed ${i}"><span class="hdi">${q.bat && SIS[q.bat] ? UI.kit.rs(UI.kit.aracOf(q.bat)) : ic({ para: 'hat', ekip: 'asker', muhimmat: 'tasi', ucus: 'ucak', onarim: 'ayar' }[q.id] || 'arti')}</span><b>${esc(q.ad)}</b>${q.ne ? `<em>${esc(q.ne)}</em>` : ''}<span>${esc(q.txt)}</span></button>`).join('')}</div>` : ''; },
/** the key that ends the watch, only between two raids */ birakTus: () => OPS.S && OPS.S.nobet && OPS.S.faz === 'ara' && NB() && has(NB(), 'birak') ? `<button class="tus" data-g="nobBirak">${ic('ay')}Nöbeti devret, ${OPS.S.tuttu} dalga kayda geçsin</button>` : ''
};
const kurYaz = () => { const k = $('.nbk'); if (k) k.outerHTML = UI.nobet.kart(); const o = $('#kro'); if (o) { o.innerHTML = EK.kur.ozet(); EK.kur.hizli(); } for (const q of $$('[data-g^="kurS kuvvet"]')) q.setAttribute('aria-pressed', !nbMod && q.dataset.g === 'kurS kuvvet ' + kurC.kuvvet); };
Object.assign(ACT, {
nobMod(k) { const N = NB(); if (!N) return; if (N.kilit) { ses('hata'); return note(N.kilit, 'bilgi'); } nbMod = k; ses('tik'); titre(12); kurYaz(); const o = $('#kro'); if (o && innerHeight > innerWidth && o.scrollIntoView) o.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); },
nobA(k, e, y) { ses('tik'); titre(8); if (k === 'yer') { const Y = NB().yerler(), i = Y.findIndex(q => q.id === nbYer); nbYer = Y[(i + +y + Y.length) % Y.length].id; } else { const Q = UI.kit.KLIST()[k], i = Q.findIndex(a => a[0] === kurC[k]); kurC[k] = Q[(i + +y + Q.length) % Q.length][0]; yaz('son', kurC); } kurYaz(); },
nobSart(id) { const i = nbSart.indexOf(id); if (i >= 0) nbSart.splice(i, 1); else if (nbSart.length > 2) return note('En çok üç şart seçilir.', 'bilgi'); else nbSart.push(id); ses('tik'); kurYaz(); const q = i < 0 && (dene(() => OPS.sartlar({ mod: 'nobet', merkez: nbYer }), []) || []).find(a => a.id === id); if (q) note(q.txt, 'bilgi'); },
nobBasla() { const N = NB(); if (!N) return; UI.kit.basla(Object.assign(N.basla(nbMod === 'gunluk' ? { gunluk: 1 } : { merkez: nbYer, tod: kurC.tod, wx: kurC.wx, sart: nbSart.slice() }), { zorluk: opt.zorluk })); },
nobHed(i) { const r = NB().hediye(+i); if (!r || typeof r === 'string') { ses('hata'); return note(r || 'Bu hediye alınamadı.', 'uyari'); } ses('takim'); titre([20, 40, 60]); if (UI.kendiBaslar()) UI.kit.perdeKapat(); else UI.kit.araSayfa(); note(`Hediye alındı: ${r.ad}${r.ne ? ', ' + r.ne : ''}.`, 'iyi'); },
nobBirak() { UI.kit.sor('Nöbet devredilsin mi?', `${OPS.S.tuttu} dalga kayda geçer, bu gece biter.`, 'Devret', () => { const r = NB().birak(); if (r !== true) note(r, 'uyari'); }, 'Nöbette kal'); },
async nobKop() { const g = dene(() => NB().gunluk(), null), t = g && g.metin; if (!t) return; let ok = false; try { await navigator.clipboard.writeText(t); ok = true; } catch (x) { const a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;left:-999px;opacity:0'; document.body.append(a); a.select(); try { ok = document.execCommand('copy'); } catch (y) { } a.remove(); } ses(ok ? 'tamam' : 'hata'); for (const e of document.querySelectorAll('[data-g=nobKop]')) e.lastChild.textContent = ok ? 'Kopyalandı' : 'Kopyalanamadı, metni elle seç'; }
});
{ const o = Object(oku('ayar', {})); opt.kamTehdit = typeof o.kamTehdit === 'boolean' ? o.kamTehdit : true; }
{ const { anahtar, secim } = UI.kit, A = EK.ayar, oyun = A.oyun, goruntu = A.goruntu, MN = () => typeof MAIN !== 'undefined' ? MAIN : {}; /* main.js is read after this file: look when the page opens */
const tamVar = () => has(MN(), 'tamEkran') && (!has(MN(), 'tamVar') || !!MN().tamVar()), ultra = () => has(MN(), 'guclu') && dene(() => MN().guclu(), 'hayir') !== 'hayir', tamda = () => !!(MN().tamda || document.fullscreenElement);
const tamH = () => tamVar() ? `<div class="sat"><div>Tam ekran<div class="k soluk">Tarayıcının çubukları gizlenir.${matchMedia('(pointer:coarse)').matches ? '' : ' Klavyede F tuşu.'}</div></div><button class="tus lam" role="switch" data-g="tamEkran" aria-pressed="${tamda()}" aria-label="Tam ekran"></button></div>` : '';
A.oyun = () => oyun().replace('<div class="sat"><div>Telsiz yazıları', anahtar('kamTehdit', 'Kamera tehdide dönsün', 'Dalga başlarken baskının geldiği yöne bakar. Elinle çevirirsen o dalgada karışmaz.') + '<div class="sat"><div>Telsiz yazıları');
A.goruntu = () => { const v = ultra(), t = v && has(MN(), 'ultraSoz') ? dene(() => MN().ultraSoz(), '') : '', L0 = { oto: 'Kendiliğinden', dusuk: 'Düşük', orta: 'Orta', yuksek: 'Yüksek' }; if (v) L0.ultra = 'Ultra'; const g = goruntu(), i = g.indexOf('data-k="sarsinti"'), j = g.lastIndexOf('<div class="sat', i); return tamH() + secim('kalite', 'Kalite', L0, v ? t || 'Ultra yalnız güçlü masaüstü ekran kartlarında akıcıdır.' : '') + g.slice(max(0, j)); };
ACT.tamEkran = () => { ses('tik'); dene(() => MN().tamEkran() || 1); }; BUS.on('tamekran', () => { const e = $('[data-g=tamEkran]'); if (e) e.setAttribute('aria-pressed', tamda()); }); }
})();