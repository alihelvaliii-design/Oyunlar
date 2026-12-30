// upper lip from the first step to the last, pictures of every stage
module.exports=async a=>{const{ev,fr,shot,yaz}=a,o=await require('./ortak.js')(a);const R=!process.env.AZ;await ev('for(let i=0;i<70;i++)SAHNE.adim(.033)');yaz(await o.say());if(R)await shot('0');
const D=[[-2,.485],[-1,.468],[0,.463],[1,.468],[2,.485]],C=[[-1.8,.56],[0,.556],[1.8,.56],[1.4,.575],[-1.4,.575]];
await o.sur(D,5,{ara:R?()=>shot('1_losyon'):0});await o.sur(C,4);await o.sur(D,5);yaz(await o.say());
await o.al('pudra');await o.adim(2);await o.sur(D,5,{ara:R?()=>shot('2_pudra'):0});await o.sur(C,4);await o.sur(D,5);await o.sur(C,4);yaz(await o.say());
await o.al('agda');await o.adim(4);if(R)await shot('3a');await o.isit();yaz(await o.say());
for(const y of [-1,1]){await o.sur([[y*.2,.468],[y*.9,.465],[y*1.7,.478]],7);await o.sur([[y*.3,.475],[y*1,.472],[y*1.9,.487]],7,{ara:R&&y<0?()=>shot('3b_agda'):0});if(R&&y<0)await shot('3c');yaz(await o.say());
await o.al('bant');const p=await o.px(y*1,.471);await o.bas(...p);await o.adim(1);await o.birak();await o.adim(8);if(R&&y<0)await shot('4_bant');await o.cek(4,0,R&&y<0?'5':'');yaz(await o.say());if(R)await shot('6_'+(y<0?'a':'b'));await o.al('agda')}
};
