module.exports=async({ev,yaz})=>yaz(await ev("KISILER.liste.map((k,i)=>i+k.ad+k.yas+k.cins+k.ten+JSON.stringify(k.kas)).join(\"\\n\")"))
