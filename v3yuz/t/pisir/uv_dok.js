// node uv_dok.js out.json : control-mesh edges in picture places (skin island) + template places, for authoring the areas
const fs=require('fs'),vm=require('vm'),R=__dirname+'/../../src/';
const c=vm.createContext({console,atob,KDOKU:{},THREE:{}});for(const f of['core','kafa_veri','kafa'])vm.runInContext(fs.readFileSync(R+f+'.js','utf8').replace(/^const (KAFA|KAFA_VERI)\b/m,'var $1'),c);
const T=vm.runInContext('KAFA.duzey(0)',c),E=[];const sira=[...Array(T.nq).keys()].sort((a,b)=>T.ada[a]-T.ada[b]||a-b);sira.forEach((q,s)=>{const k=[0,1,2,5].map(i=>T.IX[s*6+i]);E.push([T.ada[q],...k.flatMap(r=>[T.uvA[r*2],T.uvA[r*2+1],T.aP0[r*3],T.aP0[r*3+1],T.aP0[r*3+2]])])});
fs.writeFileSync(process.argv[2],JSON.stringify(E));
