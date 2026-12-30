// a normal player through the days: node t/ui/denge.js [days] [seeds] [points]   per day: real minutes, level, new things, money, what was bought
const fs = require('fs'), path = require('path'), S = path.join(__dirname, '../../src/'), GUN = +(process.argv[2] || 14), TOH = +(process.argv[3] || 5), PU = +(process.argv[4] || 84), LS = {};
const T3 = `const THREE={Color:class{constructor(){}lerp(){return this}multiplyScalar(){return this}getHexString(){return 'aaaaaa'}}};const KAFA={tenler:[],anahtarlar:[],cift:()=>1};`;
const ctx = `const localStorage={getItem:k=>k in LS?LS[k]:null,setItem(k,v){LS[k]=String(v)},removeItem(k){delete LS[k]}};` + T3 + fs.readFileSync(S + 'core.js', 'utf8') + fs.readFileSync(S + 'kisiler.js', 'utf8') + `
const SAHNE={mod:'salon',T:null,M:null,isKapa(){this.mod='salon';this.T=null;this.M=null},isAc(k,id,istek,o){this.mod='is';this.M=k.kimlik?k:{kimlik:k,durum:()=>({x:1})};return this.T={id,istek,durum:()=>({}),kalici:()=>null}}};
for(const [id,u] of Object.entries({kas:0,kesim:0,sakal:'e',yikama:0,fon:0,makyaj:'k',tirnak:0,boya:0,cilt:0,topuz:'k'}))ISLER.ekle({id,ad:id,istek:()=>({baslik:id,soz:'',hedef:{}}),uygun:k=>!u||(u==='e'?k.cins==='e'&&!!k.sakal:k.cins==='k'),kur(){}});
` + fs.readFileSync(S + 'isletme.js', 'utf8') + ';return {ISLETME,SAHNE,rasgele}';
const SN = { kas: 100, kesim: 125, sakal: 100, yikama: 75, fon: 110, makyaj: 190, tirnak: 170, boya: 170, cilt: 130, topuz: 130 }, top = [];
for (let t = 1; t <= TOH; t++) {
  for (const k in LS) delete LS[k]; const { ISLETME: I, SAHNE: Q, rasgele } = new Function('LS', ctx)(LS), r = rasgele(t); I.yeni(); I.D.tohum = t * 7717; I.gordum(u => u.grup !== 'kucuk');
  for (let g = 1; g <= GUN; g++) {
    const yeni = I.yeniler().map(u => u.ad), sev0 = I.D.sev, para0 = I.D.para; I.gordum(); I.gunBasla(); let sn = 0, is = 0, ek = 0, seri = 0, hik = 0, eski = 0;
    while (!I.bitebilir()) {
      I.tik(.1); sn += .1; if (!I.sira.length) continue; for (let i = 0; i < 30; i++) { I.tik(.1); sn += .1; } const q = I.sira.slice().sort((a, b) => a.sabir - b.sabir)[0]; if (!q) continue; if (!q.cay && r() < .5) I.cay(q.no); if (q.hikaye) hik++; if (q.eski) eski++; I.al(q.no);
      while (I.A) { const id = I.A.m.isler[I.A.i].id, s = SN[id] * r.a(.75, 1.25); for (let i = 0; i < s * 10; i++) I.tik(.1); sn += s + 14; is++; const o = I.isBitti({ puan: Math.max(35, Math.min(100, Math.round(PU + r.g() * 7))) }); if (o.sonraki) I.isAc(); else { Q.isKapa(); sn += 3; } }
    }
    const R = I.gunBitir(), al = []; ek = R.ekip; for (let i = 0; i < 12; i++) { const D = I.D, L = I.raf().filter(u => u.alinir && u.fiyat < D.para - 1500 * (D.sev > 2) - 800 && (u.grup !== 'personel' || u.kisi.uzman.filter(z => I.IS[z].sev <= D.sev).length >= 1)); if (!L.length) break; const pu = u => ({ personel: 5, koltuk: 6, kucuk: 4, renk: 3, alet: 3, stil: 2 }[u.grup]) - u.fiyat / Math.max(4000, D.para) * 2; const u = L.sort((a, b) => pu(b) - pu(a))[0]; I.satinal(u.id); al.push(u.ad); }
    top.push([g, sn / 60]); if (t <= +(process.env.ACIK || 1)) console.log(`${g}. gün ${(sn / 60).toFixed(0)} dk, sev ${sev0}>${I.D.sev}, iş ${is}+${ek}, küsen ${R.kizan}, eski ${eski} hikâye ${hik}, para ${para0} > ${Math.round(R.net + para0)} net ${R.net}, itibar ${R.itibar.toFixed(1)} | YENİ ${yeni.join(', ')} | ALDI ${al.join(', ')}`);
  }
}
const o = {}; for (const [g, m] of top) (o[g] = o[g] || []).push(m); console.log(Object.entries(o).map(([g, L]) => g + ':' + (L.reduce((a, b) => a + b) / L.length).toFixed(0)).join(' '), 'dk');
