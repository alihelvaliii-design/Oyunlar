'use strict';
const MEKAN = (() => {
const V3 = THREE.Vector3, kay = (k, dt) => 1 - Math.exp(-k * dt), hash32 = t => { let h = 2166136261; for (const c of String(t)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; }, { sin, cos, tan, max, min } = Math, TIP = {}, a1 = new V3(), a2 = new V3(), a3 = new V3(), a4 = new V3();
const M = {
TIP, on: false, ad: '', scene: null, cam: null, yer: null, o: {}, L: [], t: 0, hata: 0, cek: 'genel', kim: null, cekT: 0, od: 4, fov: 40, p: new V3(), b: new V3(), fzK: 0,
ekle(ad, q) { TIP[ad] = q; },
ac(ad, o = {}) {
this.kapat(); const T = TIP[ad] || TIP.karargah || Object.values(TIP)[0]; if (!T) return false; const s = this.scene = new THREE.Scene(); if (!this.cam) this.cam = new THREE.PerspectiveCamera(40, 1, .05, 600);
this.ad = ad; this.o = o; this.t = 0; this.L = []; this.kim = null; this.cek = 'genel'; this.cekT = 0; this.kes = 1; s.background = new THREE.Color(0x0b1012);
const Y = this.yer = T.kur(this, o) || {}; if (Y.g) s.add(Y.g); const S = Y.yer || [[0, 0, 0]], K = o.kisiler || []; K.forEach((p, i) => this.kisiEkle(p, S[i % S.length], i >= S.length ? i : 0)); this.on = true; return true;
},
kisiEkle(p, s, kay) { let k = null; try { k = KISI.yap(Object.assign({}, p, { tohum: p.tohum || hash32(p.id), lod: V.q ? 0 : 1, otur: s[3] | 0 })); } catch (x) { console.error('KISI', x); return null; } k.id = p.id; k.p = p; k.s = s; k.g.position.set(s[0] + (kay ? .7 * (kay % 3) : 0), s[4] || 0, s[1]); k.g.rotation.y = (s[2] || 0) * D2R; this.scene.add(k.g); this.L.push(k); return k; },
kisi(id) { return this.L.find(k => k.id === id) || null; },
goz(k, v) { k.g.updateMatrixWorld(true); return k.kafa ? k.kafa.getWorldPosition(v) : v.copy(k.g.position).setY(1.6); },
konus(id, sn, duygu) { const k = this.kisi(id); if (!k) return; for (const q of this.L) { q.konus(q === k ? sn || 4 : 0); if (q !== k) q.bak(this.goz(k, a1)); } k.bak(this.sen(a2)); if (duygu) k.duygu(duygu); this.kim = k; this.kamera('konusan'); },
cevap() { for (const q of this.L) { q.konus(0); q.bak(this.sen(a2)); } this.kamera('dinleyen'); },
sen(v) { const s = this.yer && this.yer.sen || [0, 1.62, 3]; return v.set(s[0], s[1], s[2]); },
kamera(c) { if (this.cek === c && c !== 'konusan') return; this.cek = c; this.cekT = 0; this.kes = 1; this.sag = (this.sag || 1) * -1; },
tik(dt) { this.t += dt; this.cekT += dt; for (const k of this.L) try { k.tik(dt); } catch (x) { if (!this.hata++) console.error('KISI.tik', x); } if (this.yer && this.yer.tik) try { this.yer.tik(dt, this); } catch (x) { if (!this.hata++) console.error('MEKAN.tik', x); } },
kur(dt, fr) {
const c = this.cam, F = fr || MAIN.FRAME, w = V.w, h = V.h, fw = F.w > 1 ? F.w : w, fh = F.h > 1 ? F.h : h, Y = this.yer || {}, u = this.cekT; let fov = 38; const p = a3, b = a4;
const G = Y.genel || { p: [0, 2.2, 5], b: [0, 1.2, 0], fov: 46 }, k = this.kim;
if (this.cek === 'genel' || !this.L.length || (this.cek !== 'dinleyen' && !k)) { const s = sin(u * .09) * (G.gez || .35); p.set(G.p[0] + s, G.p[1], G.p[2] - u * .012); b.set(...G.b); fov = G.fov || 46; }
else if (this.cek === 'dinleyen') { const D = Y.dinle || G; p.set(D.p[0] - sin(u * .1) * .2, D.p[1], D.p[2] - min(u, 12) * .02); b.set(...D.b); fov = D.fov || 40; }
else { this.goz(k, b); const S = this.sen(a1), dx = S.x - b.x, dz = S.z - b.z, l = Math.hypot(dx, dz) || 1, d = min(l * .8, this.cek === 'omuz' ? 2.6 : 1.35), q = this.sag * .34; p.set(b.x + (dx * cos(q) - dz * sin(q)) / l * d, b.y + .04, b.z + (dz * cos(q) + dx * sin(q)) / l * d); b.y -= .1; p.addScaledVector(a2.set(dx / l, 0, dz / l), -min(u, 14) * .008); fov = 34; }
if (this.kes) { this.p.copy(p); this.b.copy(b); this.kes = 0; if (POST.kes) POST.kes(); } else { const a = kay(3, dt); this.p.lerp(p, a); this.b.lerp(b, a); }
const el = V.t * .6; c.position.copy(this.p); c.position.x += sin(el) * .004; c.position.y += sin(el * 1.7) * .003; c.lookAt(this.b); this.od = c.position.distanceTo(this.b);
const as = fw / fh, f2 = as < 1.15 ? 2 * Math.atan(tan(fov * D2R / 2) * min(1.75, 1.15 / as)) * R2D : fov; c.fov = f2; c.aspect = w / h; if (F.w > 1 && (fw < w - 2 || fh < h - 2)) { c.fov = 2 * Math.atan(tan(f2 * D2R / 2) * h / fh) * R2D; c.setViewOffset(w, h, -(F.x + fw / 2 - w / 2), -(F.y + fh / 2 - h / 2), w, h); } else c.clearViewOffset(); c.updateProjectionMatrix(); c.updateMatrixWorld();
},
kapat() { if (!this.scene) return; this.on = false; for (const k of this.L) if (k.at) try { k.at(); } catch (x) { } this.L = []; if (this.yer && this.yer.at) try { this.yer.at(); } catch (x) { } this.scene.traverse(q => { if (q.isLight && q.shadow && q.shadow.map) { q.shadow.map.dispose(); q.shadow.map = null; } if (q.geometry) q.geometry.dispose(); }); this.scene = null; this.yer = null; this.kim = null; }
};
return M;
})();