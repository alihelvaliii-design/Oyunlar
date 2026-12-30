// stand-in people and a stand-in KISILER-free opening: window.AC(i, bench, look, opts)
window.KS=[
{id:'t0',ad:'A',yas:26,cins:'k',ten:'gk1',goz:'#5b3a1e',sekil:{kafa_oval:.6,ustDudak:.4,altDudak:.4},tohum:3},
{id:'t1',ad:'B',yas:31,cins:'k',ten:'gk3',goz:'#3d2a18',sekil:{kafa_oval:.3,ustDudak:.1,burunBoy:.2},tohum:4},
{id:'t2',ad:'C',yas:24,cins:'k',ten:'ak1',goz:'#2a1a10',sekil:{afrika:.7,ustDudak:.6,altDudak:.7},tohum:5},
{id:'t3',ad:'D',yas:64,cins:'k',ten:'yk2',goz:'#6b7a55',sekil:{yasli:.8,kilo:.3},tohum:8},
{id:'t4',ad:'E',yas:35,cins:'e',ten:'ge2',goz:'#4a2f1a',sekil:{erkek:1,ceneEn:.3},tohum:6},
{id:'t5',ad:'F',yas:45,cins:'k',ten:'ok2',goz:'#3a4a5a',sekil:{ustDudak:-.7,altDudak:-.4,kafa_yuvarlak:.5},tohum:7}];
window.AC=(i,is,b,o={})=>{const k=KS[i];let ist=null;if(b)ist=ISLER.L[is].bakisIstek(b,rasgele(o.tohum||2),k);SAHNE.isAc(k,is,ist,Object.assign({tohum:o.tohum||2},o));const H=SAHNE.M.kafa;H.canli=false;return SAHNE.T.istek};
window.BITIR=(n=900)=>{const T=SAHNE.T;let c=0;while(c++<n){const O=T.olcum(),i=T.isler.find(q=>O[q.id].kap<(q.iki||q.olc?.9:.985)&&!(q._n>60));if(!i)break;i._n=(i._n||0)+1;T.bir(i,10)}return [c,T.puan().puan,T.puan().kalem.map(k=>k.ad+':'+k.puan+' '+k.soz).join(' | ')]};

if(window.EXPO)0;
