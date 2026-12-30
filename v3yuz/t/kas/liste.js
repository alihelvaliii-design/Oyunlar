module.exports=async({ev,yaz})=>yaz(await ev("KISILER.liste.map((k,i)=>k.sakal?i+k.ad+JSON.stringify(k.sakal)+k.ten:0).filter(Boolean).join(\"\\n\")"))
