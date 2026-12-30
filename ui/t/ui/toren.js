// the ceremony after the work in 8 pictures, longest blocks of the page while it runs
module.exports = async ({ pg, ev, fr, shot, yaz, bek }) => {
  await ev('window.__u=[];new PerformanceObserver(l=>{for(const e of l.getEntries())__u.push(Math.round(e.duration))}).observe({type:"longtask",buffered:false})');
  await fr(12, .05); await bek(700); await fr(3, .05); await bek(400); yaz('önce', await ev('SAHNE.M.kimlik.ad'), 'bloklar', await ev('__u.splice(0)'));
  await ev('de0=UI.de("aynı söz");UI.de("aynı söz");UI.de("aynı söz")').catch(() => 0); yaz('tost', await ev('document.querySelectorAll(".tost>div:not(.git)").length'));
  await pg.mouse.move(640, 300); const t0 = Date.now(); await pg.mouse.down(); await pg.mouse.up(); yaz('ilk basış ms', Date.now() - t0, await ev('__u.splice(0)'));
  const k = async () => { await pg.keyboard.press(' '); await fr(3, .05); return ev('SAHNE.T.kilavuz'); }; yaz('kılavuz', await ev('typeof SAHNE.T.kilavuz+SAHNE.T.kilavuz'), await k()); await shot('kil0'); yaz(await k()); if (process.env.YARDIM) await ev('(async()=>{for(let i=0;i<900&&SAHNE.T.yardim&&!SAHNE.T.adimlar().every(a=>a.bitti);i++){SAHNE.T.yardim(150);SAHNE.T.tik(.05)}})()');
  await pg.locator('.bitti').click(); for (let i = 0; i < 40 && await ev('UI.ekran') !== 'sonuc'; i++) { if (await ev('UI.sayfaAdi') === 'sor') await pg.locator('.say .dg').first().click(); await bek(300); } yaz('bitti', await ev('UI.ekran'), await ev('__u.splice(0)'));
  let t = 0; for (const [i, z] of [.15, .6, 1.2, 1.7, 2.2, 2.9, 3.4, 4.6].entries()) { await fr(Math.round((z - t) / .033), .033); t = z; await shot('t' + i); } await ev('for(let i=0;i<60;i++)SAHNE.adim(.033)'); await shot('t8');
};
