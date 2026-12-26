// Browser-only Google profile session; not a server-side authorization system.
(() => {
 const id = x => document.getElementById(x);
 const tr = (a,b) => document.documentElement.lang === 'en' ? b : a;
 const dialog = id('accountDialog');
 const clientId = '1088844989-jtl3qbbdlbuub6mfbpcjsb3gtk6kqaqs.apps.googleusercontent.com';
 let profile = null, busy = false, sdk;
 try { profile=JSON.parse(localStorage.getItem('voltune-profile')||'null'); } catch {}
 function enter(p){
  profile=p;
  localStorage.setItem('voltune-profile',JSON.stringify(p));
  location.href='studio.html';
 }
 function render(message = '') {
  const active = !!profile;
  id('accountLabel').textContent = active ? tr('Hesabım','My account') : tr('Giriş yap','Sign in');
  id('accountTitle').textContent = active ? tr('Hesabım','My account') : tr('Free Tuner’a giriş yap','Sign in to Free Tuner');
  id('guest').hidden = active; id('member').hidden = !active;
  id('profileIcon').hidden = !active;
  id('accountMessage').textContent = message;
  id('profileDetails').textContent = active ? profile.name + ' · ' + profile.email : '';
  id('googleDemo').disabled = busy;
 }
 function load() {
  if(window.google?.accounts?.oauth2) return Promise.resolve();
  if(!sdk) sdk = new Promise((resolve,reject)=>{
   const script = document.createElement('script');
   script.src='https://accounts.google.com/gsi/client'; script.async=true;
   script.onload=()=>window.google?.accounts?.oauth2 ? resolve() : reject();
   script.onerror=()=>reject(); document.head.append(script);
  }).catch(e=>{sdk=null; throw e;});
  return sdk;
 }
 function error() {
  busy=false; render();
  id('demoNotice').textContent=tr('Giriş tamamlanamadı. Tekrar dene.','Sign-in could not be completed. Try again.');
 }
 id('accountButton').onclick=()=>{if(profile){location.href='studio.html';return;}render();dialog.showModal();load().catch(error);};
 id('googleDemo').onclick=async()=>{
  if(busy)return; busy=true;render();
  try {
   await load();
   const client=google.accounts.oauth2.initTokenClient({
    client_id:clientId,scope:'openid email profile',
    error_callback:error,
    callback:async response=>{
     try{
      if(response.error || !response.access_token) throw Error();
      const res=await fetch('https://openidconnect.googleapis.com/v1/userinfo',{headers:{Authorization:'Bearer '+response.access_token}});
      if(!res.ok)throw Error();
      const p=await res.json();
      if(!p.email_verified || !/^[^@]+@gmail\.com$/i.test(p.email||'')) {
       busy=false;render();id('demoNotice').textContent=tr('Doğrulanmış bir Gmail hesabı kullanmalısın.','A verified Gmail account is required.');return;
      }
      enter({name:p.name||p.email,email:p.email,photo:p.picture||''});busy=false;render(tr('Giriş başarılı.','Signed in.'));
      id('demoNotice').textContent=tr('Oturum bu sayfa yenilenene kadar açık kalır.','Session lasts until this page is refreshed.');
     }catch{error();}
    }
   });
   client.requestAccessToken({prompt:'select_account'});
  }catch{error();}
 };
 id('logout').onclick=()=>{profile=null;localStorage.removeItem('voltune-profile');render();dialog.close();};
 id('language').addEventListener('click',()=>render());
 render();
 // Returning members skip the welcome screen; guests stay here.
 if(profile && typeof profile.email==='string' && profile.email.trim()){
  location.replace('studio.html');
 }
})();