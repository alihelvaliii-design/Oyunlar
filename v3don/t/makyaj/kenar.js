module.exports=async({pg,ev,fr,shot,yaz})=>{await pg.addScriptTag({path:__dirname+'/../bos_is.js'});await ev(`SAHNE.isAc(SAHNE.ORNEK[0],'bos')`);await fr(2);
yaz(await ev(`(()=>{const mk=MAKYAJ.yap(SAHNE.M.kafa),t0=performance.now(),W=mk.W,o=['taban ms '+Math.round(performance.now()-t0),JSON.stringify(['y','g','d'].map(k=>[W[k].W,W[k].H]))];const w=W.g,p=(u,d)=>{const x=Math.floor((u-w.u0)/(w.u1-w.u0)*w.W),y=Math.floor((.498+d-w.v0)/(w.v1-w.v0)*w.H),e=(y*w.W+x);return w.Q[e]<0?null:[w.P[e*3],w.P[e*3+1],w.P[e*3+2]]};
const T=SAHNE.M.kafa.T;
for(let d=.030;d<.074;d+=.002){const r=[];let k=null,del=[];for(let u=.345;u<.386;u+=.001){const a=p(u,d),b=p(u+.001,d);if(!a||!b){r.push(u.toFixed(3)+'--');continue}const an=Math.atan2(-(b[2]-a[2]),-(b[1]-a[1]))*57.3;r.push(u.toFixed(3).slice(1)+':'+Math.round(an)+'/'+a[1].toFixed(1)+'/'+a[2].toFixed(1))}o.push(d.toFixed(3)+' '+r.filter((x,i)=>i%2==0).join(' '))}
return o.join('\\n')})()`))}
