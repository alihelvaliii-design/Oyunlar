// control mesh for node: places, faces, expression deltas
const fs=require('fs'),vm=require('vm');const D=vm.runInNewContext(fs.readFileSync(__dirname+'/../../src/kafa_veri.js','utf8')+';KAFA_VERI');
const b8=s=>{const b=Buffer.from(s,'base64');return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)},i16=s=>new Int16Array(b8(s)),u16=s=>new Uint16Array(b8(s));
const NC=D.n,P0=Float32Array.from(i16(D.P),x=>x/D.olc),F=u16(D.F);module.exports={D,NC,P0,F,b8,i16,u16};
