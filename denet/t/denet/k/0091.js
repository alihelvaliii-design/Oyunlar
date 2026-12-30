yaz((await metin()).split('\n').filter(x=>!/^alet|^gorus/.test(x)).join('\n').slice(0,1500));
yaz(await ev(`JSON.stringify(SAHNE.T.aletler().filter(a=>/dudak|ruj/.test(a.id)).map(a=>[a.id,a.secenek.map(s=>[s.id,s.deger,(s.liste||[]).map(q=>q.ad)])]))`));
// outline on E8: lips corners (103/.9...) css = px/.9*... 
const f=([x,y])=>[(x-1053)/.9,y/.9];
const out=[[1153,363],[1175,355],[1200,350],[1215,347],[1230,351],[1245,347],[1262,350],[1285,356],[1307,362],[1295,385],[1275,405],[1250,415],[1230,418],[1210,415],[1185,405],[1165,385],[1153,363]].map(f);globalThis.dis=out;
await cek(d_(out),{px:4,son:false});await fr(1);await shot('F5');await S('touchEnd',[]);await bekle(.6);yaz(await st());
