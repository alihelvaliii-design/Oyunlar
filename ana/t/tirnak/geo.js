// node t/tirnak/geo.js : looks for torn faces of the lifted hand mesh, without a browser
const fs=require('fs'),vm=require('vm');const g={console,atob:s=>Buffer.from(s,'base64').toString('latin1'),Math,window:{}};vm.createContext(g);
const THREE_SRC=[ '../../three.min.js','three.min.js'].map(f=>{try{return fs.readFileSync(f,'utf8')}catch(e){}}).find(Boolean);
vm.runInContext('var self=this,global=this;'+THREE_SRC,g);if(!vm.runInContext('typeof THREE!=="undefined"',g))throw 'three';
g.document={createElement:()=>({getContext:()=>({})})};
for(const f of ['src/core.js','src/tirnak_veri.js','src/tirnak.js'])vm.runInContext(fs.readFileSync(f,'utf8').replace(/^const (\w+)/mg,'var $1').replace('return { masa, elYap','return { kivrim, plakY, dipZ, masa, elYap'),g);
module.exports=g;
if(require.main===module){const r=vm.runInContext(`(()=>{const out=[];const L=[{cins:'k',yas:28,tohum:3},{cins:'e',yas:34,tohum:5,sekil:{erkek:1}},{cins:'k',yas:62,tohum:8,sekil:{yasli:.8,kilo:.3}},{cins:'k',yas:30,ten:'ak1',tohum:6},{cins:'k',yas:40,tohum:11,sekil:{zayif:.7}}];
for(const k of L){const E=TIRNAK.elYap(k),T=E.T,I=T.IX,P=E.geo.attributes.position.array,A=P.slice();
 for(let f=0;f<5;f++){E.kaldir(f,.1);let kotu=0,ornek=[],mx=0;for(let t=0;t<I.length;t+=3){for(let e=0;e<3;e++){const a=I[t+e]*3,b=I[t+(e+1)%3]*3,d=(X)=>Math.hypot(X[a]-X[b],X[a+1]-X[b+1],X[a+2]-X[b+2]),q=d(P)-d(A);if(q>mx)mx=q;if(q>.12){kotu++;if(ornek.length<3)ornek.push([A[a].toFixed(1),A[a+1].toFixed(1),A[a+2].toFixed(1),T.uvA[a/3*2].toFixed(3),T.uvA[a/3*2+1].toFixed(3),'w',T.W[T.rp[a/3]*5+f].toFixed(2),T.W[T.rp[b/3]*5+f].toFixed(2)].join(' '))}}}out.push(k.tohum+' f'+f+' kotu '+kotu+' max '+mx.toFixed(2)+' '+ornek.join(' | '));E.kaldir(f,0)}}
return out.join('\\n')})()`,g);console.log(r)}
