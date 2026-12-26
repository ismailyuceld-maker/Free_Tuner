// Spotify browser authorization (PKCE); no client secret in this repository.
(() => {
 const id='ea9ea92f927c49109d82895d2e36776f';
 const redirect='https://voltune.site/studio.html?spotify=callback';
 const key='voltune-spotify-tokens', pending='voltune-spotify-pkce';
 const $=id=>document.getElementById(id);
 const random=()=>Array.from(crypto.getRandomValues(new Uint8Array(32)),b=>b.toString(16).padStart(2,'0')).join('');
 const b64=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
 const read=()=>{try{return JSON.parse(sessionStorage.getItem(key)||'null')}catch{return null}};
 const save=t=>sessionStorage.setItem(key,JSON.stringify({...t,expires:Date.now()+t.expires_in*1000}));
 async function token(body){
  const r=await fetch('https://accounts.spotify.com/api/token',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({client_id:id,...body})});
  if(!r.ok)throw Error('Spotify token error ('+r.status+')');return r.json();
 }
 async function access(){
  let t=read();if(!t)return null;if(t.expires>Date.now()+30000)return t.access_token;
  if(!t.refresh_token){sessionStorage.removeItem(key);return null}
  try{let n=await token({grant_type:'refresh_token',refresh_token:t.refresh_token});save({...n,refresh_token:n.refresh_token||t.refresh_token});return n.access_token}
  catch{sessionStorage.removeItem(key);return null}
 }
 async function login(){
  const verifier=random(),state=random();const challenge=b64(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(verifier)));
  sessionStorage.setItem(pending,JSON.stringify({verifier,state}));
  const p=new URLSearchParams({client_id:id,response_type:'code',redirect_uri:redirect,state,code_challenge_method:'S256',code_challenge:challenge});
  location.assign('https://accounts.spotify.com/authorize?'+p);
 }
 async function callback(){
  const p=new URLSearchParams(location.search);if(p.get('spotify')!=='callback')return;
  const saved=sessionStorage.getItem(pending);sessionStorage.removeItem(pending);
  history.replaceState(null,'','/studio.html');
  try{
   if(p.has('error'))throw Error('Spotify izni verilmedi.');
   const v=JSON.parse(saved||'null');if(!v||!p.get('state')||p.get('state')!==v.state||!p.get('code'))throw Error('Spotify giriş doğrulaması başarısız.');
   save(await token({grant_type:'authorization_code',code:p.get('code'),redirect_uri:redirect,code_verifier:v.verifier}));
   sessionStorage.setItem('voltune-spotify-status','Spotify bağlantısı kuruldu.');
  }catch(e){sessionStorage.setItem('voltune-spotify-status',e.message)}
  if(typeof workspace==='function')workspace('Ayarlar');
 }
 function panel(){
  const w=$('workspace');if(!w||w.querySelector('#spotify-panel'))return;
  const box=document.createElement('section');box.id='spotify-panel';box.style.cssText='margin:24px 0;padding:20px;border:1px solid #ffffff40;border-radius:16px';
  const title=document.createElement('h2');title.textContent='Spotify';box.append(title);
  const status=document.createElement('p');status.textContent=sessionStorage.getItem('voltune-spotify-status')||(read()?'Spotify bağlı.':'Spotify bağlı değil.');sessionStorage.removeItem('voltune-spotify-status');box.append(status);
  const btn=document.createElement('button');btn.className='primary';btn.textContent=read()?'Spotify bağlantısını kaldır':'Spotify ile bağlan';
  btn.onclick=async()=>{if(read()){sessionStorage.removeItem(key);box.remove();panel();return}try{btn.disabled=true;await login()}catch(e){status.textContent=e.message;btn.disabled=false}};box.append(btn);
  if(read()){
   const form=document.createElement('form');form.className='row';const input=document.createElement('input');input.placeholder='Spotify’da şarkı ara';input.required=true;
   const go=document.createElement('button');go.textContent='Ara';form.append(input,go);box.append(form);
   const results=document.createElement('div');box.append(results);
   form.onsubmit=async e=>{e.preventDefault();results.textContent='Aranıyor…';try{const t=await access();if(!t)throw Error('Tekrar bağlanman gerekiyor.');
    const r=await fetch('https://api.spotify.com/v1/search?'+new URLSearchParams({q:input.value.trim(),type:'track',limit:'10'}),{headers:{Authorization:'Bearer '+t}});
    if(!r.ok)throw Error('Spotify arama hatası ('+r.status+').');const data=await r.json();results.replaceChildren();
    for(const track of data.tracks?.items||[]){const a=document.createElement('a');a.href=track.external_urls.spotify;a.target='_blank';a.rel='noopener noreferrer';a.textContent=track.name+' — '+track.artists.map(x=>x.name).join(', ');a.style.display='block';results.append(a)}
    if(!results.children.length)results.textContent='Sonuç bulunamadı.';
   }catch(e){results.textContent=e.message}};
  }
  w.append(box);
 }
 const old=window.workspace;
 if(typeof old==='function')window.workspace=function(name){const r=old.apply(this,arguments);if(name==='Ayarlar')panel();return r};
 callback();
})();