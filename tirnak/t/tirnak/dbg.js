module.exports=async({pg,ev,fr,shot,yaz})=>{const fs=require('fs');await pg.addScriptTag({content:fs.readFileSync('o/deneme.js','utf8')+';window.TIRNAK=TIRNAK'});yaz(await ev(process.env.X))};
