// Run with node tests/pitch.cjs. No microphone or browser required.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const html=fs.readFileSync(__dirname+'/../tuner.html','utf8');
const controls={};
const element=()=>({style:{setProperty(){}},classList:{toggle(){}},setAttribute(){},replaceChildren(){},append(){}});
const document={
  getElementById:id=>controls[id]??=element(),
  createElement:element,createElementNS:element
};
for(const [id,value] of Object.entries({count:'6',mode:'auto',tuning:'standard'})){
  document.getElementById(id).value=value;
}
const app=vm.runInNewContext(html.split('<script>')[1].split('</script>')[0]+
  '\n;({pitch,trackPitch,resetTracking,notes,freq,reset,guitarPluck})',
  {document,location:{search:''},URLSearchParams,Float32Array,Float64Array,Math});
let seed=41;
const noise=()=>((seed=seed*16807%2147483647)/2147483647-.5);
function signal(hz,sr,harmonics){
  return Float32Array.from({length:sr>64000?8192:4096},(_,i)=>{
    const phase=2*Math.PI*i*hz/sr;
    const sample=harmonics.reduce((s,v,k)=>s+v*Math.sin((k+1)*phase+.3*k),0);
    return .34*sample*Math.exp(-3*i/sr)+.005*noise()+.015;
  });
}
let cases=0,worst=0;
for(const sr of [44100,48000,96000]){
  for(const count of ['6','7','8'])for(const tuning of ['standard','drop']){
    controls.count.value=count;
    controls.tuning.value=tuning;
    app.reset();
    for(const [index,note] of app.notes().entries()){
      for(const partials of [[1],[.1,1],[.15,.1,1],[.6,1,.3,.15]]){
        for(const offset of [-25,0,25]){
          const hz=app.freq(index)*2**(offset/1200);
          const f=app.pitch(signal(hz,sr,partials),sr);
          const error=Math.abs(1200*Math.log2(f/hz));
          assert(error<2,JSON.stringify({sr,note,partials,offset,hz,f}));
          worst=Math.max(worst,error);
          app.resetTracking();
          for(let j=0;j<3;j++)app.trackPitch(f);
          assert.equal(controls.note.textContent,note.replace('Fs','F♯'));
          cases++;
        }
      }
    }
  }
}
controls.count.value='6';
controls.tuning.value='standard';
app.reset();
const read=f=>Array.from({length:3},()=>app.trackPitch(f)).pop();
assert(read(82.41));
assert(!app.trackPitch(146.83));
assert.equal(controls.note.textContent,'E2');
assert(!read(164.81));
assert(read(146.83));
assert.equal(controls.note.textContent,'D3');
controls.mode.value='manual';
assert(read(82.41));
assert.equal(controls.note.textContent,'D3');
assert.equal(app.pitch(new Float32Array(4096),48000),0);
assert.equal(app.pitch(Float32Array.from({length:4096},noise),48000),0);
console.log(cases,'pitch cases passed, worst error',worst.toFixed(2),'cents');

// The digital fields, drag gestures, step buttons and dial positions share state.
for(const [id,initial,limit,pixels] of [['a',440,460,6],['p',0,50,3],['r',50,100,3]]){
  const field=controls[id+'Val'],dial=controls[id+'Dial'];
  controls[id+'Reset'].onclick();
  assert.equal(field.value,initial);
  const before=controls[id+'Ptr'].style.transform;
  controls[id+'Plus'].onclick();
  assert.equal(field.value,initial+1);
  assert.notEqual(controls[id+'Ptr'].style.transform,before);
  controls[id+'Minus'].onclick();
  dial.focus=dial.setPointerCapture=()=>{};
  dial.onpointerdown({pointerId:1,button:0,clientX:0,clientY:100});
  dial.onpointermove({pointerId:1,clientX:0,clientY:100-5*pixels});
  dial.onlostpointercapture();
  assert.equal(field.value,initial+5);
  field.valueAsNumber=999;
  field.onblur();
  assert.equal(field.value,limit);
  controls[id+'Reset'].onclick();
  assert.equal(controls[id+'Ptr'].style.transform,before);
}
console.log('Control tests passed');

// Check rendered plucks, including all extra bass strings and both A4 limits.
let maxPluckError=0;
for(const a4 of [420,440,460]){
  for(const midi of [28,30,33,35,38,40,45,50,55,59,64]){
    const hz=a4*2**((midi-69)/12);
    const pcm=app.guitarPluck(hz);
    assert.equal(pcm[0],0);
    assert.equal(Math.abs(pcm.at(-1)),0);
    assert(pcm.every(v=>Number.isFinite(v)&&Math.abs(v)<.9));
    for(const start of [.05,.3,1,1.8]){
      const i=Math.round(start*32000);
      const measured=app.pitch(pcm.subarray(i,i+4096),32000);
      const error=Math.abs(1200*Math.log2(measured/hz));
      assert(error<2,JSON.stringify({a4,midi,start,hz,measured,error}));
      maxPluckError=Math.max(maxPluckError,error);
    }
  }
}
console.log('Guitar plucks passed, worst error',maxPluckError.toFixed(2),'cents');
