// Acoustic guitar samples: University of Iowa Electronic Music Studios, via tonejs-instruments.
// CC BY 3.0 https://creativecommons.org/licenses/by/3.0/ ; source https://github.com/nbrosowsky/tonejs-instruments
// Samples are pitch-shifted to the requested reference frequency.
window.VoltuneSamples=(()=>{
 const notes=[['D2',38],['E2',40],['G2',43],['A2',45],['B2',47],['D3',50],['E3',52],['G3',55],['A3',57],['B3',59],['D4',62],['E4',64]];
 const cache=new Map();
 async function get(ctx,hz){
  const midi=69+12*Math.log2(hz/440);
  const [name,m]=notes.reduce((a,b)=>Math.abs(b[1]-midi)<Math.abs(a[1]-midi)?b:a);
  if(!cache.has(name)){
   const promise=(async()=>{
    const url='https://raw.githubusercontent.com/nbrosowsky/tonejs-instruments/master/samples/guitar-acoustic/'+name+'.mp3';
    const r=await fetch(url); if(!r.ok)throw Error('Sample unavailable');
    return await ctx.decodeAudioData(await r.arrayBuffer());
   })();
   cache.set(name,promise); promise.catch(()=>cache.delete(name));
  }
  const buffer=await cache.get(name);
  return {buffer,rate:hz/(440*2**((m-69)/12))};
 }
 return {get};
})();