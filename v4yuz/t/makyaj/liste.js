module.exports=async({ev,yaz})=>{yaz(await ev('KISILER.liste.map((k,i)=>[i,k.id,k.ad,k.yas,k.cins,k.ten,k.ton||"",k.sakal?"s":""].join(" ")).join("\\n")'))}
