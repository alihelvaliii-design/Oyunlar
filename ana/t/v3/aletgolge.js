// does the light on the face change when a tool shows up? tool hidden / finger down / finger down, tool without shadow / away again
module.exports=async({pg,ev,fr,shot,yaz})=>{const cd=await pg.context().newCDPSession(pg),tp=(t,x,y)=>cd.send('Input.dispatchTouchEvent',{type:t,touchPoints:t==='touchEnd'?[]:[{x,y,id:1}]});
await ev(`(()=>{SAHNE.isAc(KISILER.liste[5],'kas',null,{tohum:2,serbest:true});const H=window.H=SAHNE.M.kafa;H.canli=false;for(let i=0;i<40;i++)SAHNE.adim(.04)})();0`);await pg.waitForFunction('KAFA.hazirMi()',null,{timeout:60000});
await fr(6);await shot('1');await tp('touchStart',195,330);await fr(4);await tp('touchMove',197,333);await fr(5);yaz('imlec',await ev(`(()=>{const i=SAHNE.T.imlec();return i&&i.id})()`));await shot('2');
yaz(await ev(`(()=>{let s=[];SAHNE.S&&SAHNE.S.traverse(o=>{if(o.isMesh&&o.castShadow&&o.visible){let v=1,p=o;while(p){v=v&&p.visible;p=p.parent}if(v)s.push((o.name||o.parent.name||o.material.type)+':'+(o.material.type)+':'+!!o.customDepthMaterial)}});return s.join(' ')})()`).catch(e=>String(e).slice(0,80)));
await tp('touchEnd');await fr(6);await shot('3');await ev(`for(let i=0;i<60;i++)SAHNE.adim(.04)`);await fr(6);await shot('4')};
