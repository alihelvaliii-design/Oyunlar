// free script: AD='[["e","code"],["t",seconds],["s","picture"],["b","selector"]]' ; e = run (print result), t = step without drawing, s = picture, b = tap a button, w = wait ms
module.exports = async ({ ev, shot, yaz, bas, bek, pg }) => {
  for (const [k, x, y] of eval(process.env.AD)) {
    if (k === 'e') { const r = await ev(`(async()=>{${x}})()`); if (r !== undefined && r !== null) yaz(typeof r === 'string' ? r : JSON.stringify(r)); }
    else if (k === 't') await ev(`(async()=>{const n=Math.round(${x}/${y || .05});for(let i=0;i<n;i++){SAHNE.adim(${y || .05});if(i%3===0)await new Promise(r=>setTimeout(r,0))}})()`);
    else if (k === 's') await shot(x); else if (k === 'b') await bas(x); else if (k === 'w') await bek(x);
  }
};
