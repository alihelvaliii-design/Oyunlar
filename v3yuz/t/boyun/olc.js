module.exports=async({ev,yaz})=>{for(const n of ['zeynep','emre'])yaz(n,await ev(`(()=>{const k=KISILER.bul('${n}')||KISILER.liste[${n==='emre'?17:5}];const q=KAFA.sekillen(k.sekil),K=q,o=[];
const m=SAHNE.M,H=m.kafa,P=H.P,P0=H.geo.attributes.aP0.array;o.push('kafa '+H.kimlik.id+' kafaYeri '+m.beden.kafaYeri.position.toArray().map(v=>v.toFixed(1))+' gogusQ '+m.beden.s.q[m.beden.s.q.length>5?5:0].toArray().map(v=>v.toFixed(2)));
const IX=H.geo.index.array,prof=(ax,s)=>{const L=[];for(let y=4;y>=-10;y-=1){let b=-99;for(let t=0;t<IX.length;t+=3)for(let e=0;e<3;e++){const a=IX[t+e],c=IX[t+(e+1)%3],ya=P[a*3+1]-y,yc=P[c*3+1]-y;if(ya*yc>0||ya===yc)continue;const u=ya/(ya-yc),x=P[a*3]+(P[c*3]-P[a*3])*u,z=P[a*3+2]+(P[c*3+2]-P[a*3+2])*u;if(ax==='z'){if(Math.abs(x)<.6)b=Math.max(b,s*z)}else if(Math.abs(z+(${0}))<1)b=Math.max(b,x)}L.push(y+':'+b.toFixed(1))}return L.join(' ')};
o.push('on z  '+prof('z',1));o.push('arka -z '+prof('z',-1));o.push('yan x '+prof('x',1));
return o.join('\\n')})()`))};
