/* Sampled reference instruments. FluidR3 by Frank Wen and contributors.
 Source: https://github.com/gleitz/midi-js-soundfonts (CC BY 3.0 as distributed).
 https://creativecommons.org/licenses/by/3.0/ . Samples are pitch-shifted to target pitch.
*/
window.VoltuneRecorded=(()=>{
 const names={guitar:'acoustic_guitar_steel',electric:'electric_guitar_clean',classical:'acoustic_guitar_nylon',bass:'electric_bass_finger',violin:'violin',viola:'viola',cello:'cello',doublebass:'contrabass',mandolin:'mandolin',banjo:'banjo',piano:'acoustic_grand_piano',sax:'alto_sax',trumpet:'trumpet',flute:'flute',clarinet:'clarinet',harp:'orchestral_harp',accordion:'accordion',baglama:'sitar',oud:'acoustic_guitar_nylon',qanun:'dulcimer',ney:'pan_flute',ukulele:'acoustic_guitar_nylon',drums:'synth_drum',darbuka:'taiko_drum'};
 const loads=new Map(), decoded=new Map();
 function load(name){
  if(!loads.has(name))loads.set(name,new Promise((resolve,reject)=>{
   window.MIDI=window.MIDI||{};window.MIDI.Soundfont=window.MIDI.Soundfont||{};
   const s=document.createElement('script');
   s.src='https://gleitz.github.io/midi-js-soundfonts/FluidR3_GM/'+name+'-mp3.js';
   s.onload=()=>window.MIDI.Soundfont[name]?resolve(window.MIDI.Soundfont[name]):reject(Error('Sample unavailable'));
   s.onerror=()=>reject(Error('Sample unavailable'));document.head.appendChild(s);
  }).catch(e=>{loads.delete(name);throw e}));
  return loads.get(name);
 }
 const labels=['C','Db','D','Eb','E','F','Gb','G','Ab','A','Bb','B'];
 async function get(ctx,inst,hz){
  const name=names[inst];if(!name)return null;
  const data=await load(name), target=69+12*Math.log2(hz/440);
  let best=null,dist=Infinity;
  for(let n=12;n<=119;n++){
   const key=labels[n%12]+(Math.floor(n/12)-1);
   if(data[key]&&Math.abs(n-target)<dist){best={key,n};dist=Math.abs(n-target)}
  }
  if(!best)throw Error('Note unavailable');
  const id=name+':'+best.key;
  if(!decoded.has(id))decoded.set(id,(async()=>{
   const raw=atob(data[best.key].split(',')[1]), bytes=Uint8Array.from(raw,c=>c.charCodeAt(0));
   return await ctx.decodeAudioData(bytes.buffer);
  })().catch(e=>{decoded.delete(id);throw e}));
  return {buffer:await decoded.get(id),rate:Math.pow(2,(target-best.n)/12)};
 }
 return {get,has:inst=>!!names[inst]};
})();