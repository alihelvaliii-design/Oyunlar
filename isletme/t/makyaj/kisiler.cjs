// list of people without a browser: index id age sex skin
const fs=require('fs'),v=require('vm');const c=fs.readFileSync('src/core.js','utf8')+'\nconst KAFA={cift:()=>true,anahtarlar:[],tenler:{}};\n'+fs.readFileSync('src/kisiler.js','utf8')+'\n;KISILER.liste.map((k,i)=>[i,k.id,k.yas,k.cins,k.ten,k.ton||""].join(":")).join("  ")';
console.log(v.runInNewContext(c,{console,Math,localStorage:{},document:{},window:{},performance}));
