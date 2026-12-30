// the lesson by touch: the hair the hand shows is pulled, the step goes on; then turning and two fingers
module.exports = async o => { const { pg, ev, fr, shot, yaz, bek, bas } = o, A = require('./arac.js')(o); try {
  await ev('localStorage.clear();ISLETME.yeni();UI.salon()'); await A.bekle('ISLETME.sira.length'); await bas('.mk:not(.dar) [data-b^="al:"]'); await A.bekle('UI.ekran==="is"'); await A.sure(1); await bek(600); await A.sure(.4); await A.git('[data-b=dersIleri]'); await A.git('[data-b=dersIleri]'); await A.sure(.6);
  const P = () => ev('UI.ders'); yaz('adım', await P()); yaz('çekilen', await A.sil(4), 'adım', await P(), await ev('SAHNE.T.adimlar().map(a=>+a.oran.toFixed(2))')); await A.sure(1); yaz('adım', await P()); await fr(1); await shot('don');
  const c = await pg.context().newCDPSession(pg), d = (type, ...t) => c.send('Input.dispatchTouchEvent', { type, touchPoints: t.map(([x, y], id) => ({ x, y, id })) });
  if (await P() === 3) { await d('touchStart', [90, 240]); for (let i = 1; i < 9; i++) { await d('touchMove', [90 + i * 16, 240]); await A.kare(1); } await d('touchEnd'); await A.sure(1); yaz('döndü', await P()); await fr(1); await shot('iki'); }
  if (await P() === 4) { await d('touchStart', [170, 300], [220, 300]); for (let i = 1; i < 9; i++) { await d('touchMove', [170 - i * 9, 300], [220 + i * 9, 300]); await A.kare(1); } await d('touchEnd'); await A.sure(1); yaz('yaklaştı', await P()); await fr(1); await A.kontrol('geri'); await shot('geri'); }
} finally { A.ozet(); } };
