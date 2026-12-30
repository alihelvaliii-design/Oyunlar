module.exports=async({ev,yaz})=>{yaz(await ev(`KISILER.liste.map((k,i)=>i+' '+k.ad+' '+k.cins+k.yas+' '+JSON.stringify(k.sac)).join('\\n')`));yaz(await ev('KISILER.liste.length'))};
