// joined page: one person, JS variants separated by @@
module.exports=async({ev,fr,shot,bek})=>{const [is,k]=process.env.LIST.split(':');await ev(`SAHNE.isAc(KISILER.liste[${k}],'${is}',null,{tohum:1});0`);await fr(6,.05);await bek(1500);let n=0;for(const j of process.env.JS.split('@@')){if(j)await ev(j+';0');await fr(2,.05);await shot('v'+n++)}}
