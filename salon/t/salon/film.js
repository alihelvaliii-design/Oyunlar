// walking, turning, working, sitting seen from near: one long strip of frames. Shop of size 4, own camera that goes with the person
module.exports = async ({ ev, yaz, pg }) => { const fs = require('fs'); await ev(`(async()=>{await HALK.isit();const s=document.createElement("style");s.textContent="body>*:not(canvas){display:none!important}";document.head.append(s);const D=ISLETME.D||ISLETME.yeni();D.stil.buyukluk=4;SALON.guncelle(D);SAHNE.mod='salon';SALON.mod('salon');HALK.temizle();window.TK=HALK.tik;
 window.KAM=(p,a,u,h,f)=>{const C=SAHNE.C;C.position.set(p.x+Math.sin(a)*u,h,p.z+Math.cos(a)*u);C.up.set(0,1,0);C.lookAt(p.x,h*.35+p.y+40,p.z);C.fov=f||30;C.aspect=V.w/V.h;C.near=5;C.far=5000;C.clearViewOffset();C.updateProjectionMatrix();C.updateMatrixWorld();C.matrixWorldInverse.copy(C.matrixWorld).invert()}})()`);
  const cek = async n => { await ev('SAHNE.ciz(.03)'); await pg.screenshot({ path: __dirname + '/../../o/film_' + n + '.png' }); };
  const adim = (s, k) => ev(`(async()=>{for(let i=0;i<${Math.round(s / .04)};i++){B1.tik(.04)}SALON.ayaklar([B1.g]);SALON.tik(0,12);${k}})()`);
  const [k0, is] = (process.env.KIM || '3 calisan').split(' '); await ev(`window.B1=BEDEN.kisi(KISILER.liste[${k0}],{kiyafet:${is ? "'calisan'" : 'undefined'}});SAHNE.S.add(B1.g);B1.g.position.set(-60,0,60);B1.g.rotation.y=Math.PI;B1.poz('ayakta',{hemen:1});void B1.tik(.03)`);
  const K = "KAM(B1.g.position,B1.g.rotation.y+(YN||0),330,120)"; await ev("window.YN=0"); await adim(.4, K); await cek(0);
  await ev("void B1.yuru([new THREE.Vector3(60,0,60),new THREE.Vector3(60,0,-60)],108,{son:2})"); for (let i = 1; i < 9; i++) { if (i === 4) await ev('YN=1.57'); await adim(.34, K); await cek(i); }
  await ev("void B1.poz('calis',{is:'kes'});YN=2.6"); await adim(.3, K); await cek(9); await adim(1, K); await cek(10); await ev("YN=1.57"); await adim(1.6, K); await cek(11);
  yaz(await ev('B1.ucgen')); };
