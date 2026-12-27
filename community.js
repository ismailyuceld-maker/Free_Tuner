// Local profile and navigation prototype. Cross-device social features require a backend.
(()=>{
const $=id=>document.getElementById(id), tr=(a,b)=>lang==='en'?b:a;
const read=()=>{try{return JSON.parse(localStorage.getItem('voltune-community')||'{}')}catch{return {}}};
const write=v=>localStorage.setItem('voltune-community',JSON.stringify(v));
const me=profile?.email||'guest';
let db=read();db.users??={};db.follows??={};db.artists??={};
db.users[me]??={name:profile?.name||'Voltune',nick:(profile?.name||'Voltune').replace(/\s+/g,'_'),bio:'',photo:''};
if(!db.users[me].photo && profile?.photo)db.users[me].photo=profile.photo;
db.users[me].active=Date.now();write(db);
const header=document.querySelector('header'),brand=header.querySelector('.brand');
brand.setAttribute('role','button');brand.tabIndex=0;brand.style.cursor='pointer';brand.onclick=dashboard;brand.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();dashboard()}};
const controls=header.querySelector('.controls');controls.hidden=true;controls.style.display='none';
const wrap=document.createElement('div');wrap.style.cssText='position:relative;z-index:10000;flex-shrink:0';
header.style.zIndex='2147483647';header.style.overflow='visible';header.style.isolation='isolate';
const toggle=document.createElement('button');toggle.textContent='⋯';toggle.setAttribute('aria-label',tr('Menü','Menu'));toggle.setAttribute('aria-expanded','false');toggle.style.fontSize='24px';toggle.type='button';toggle.style.cssText+=';position:relative;z-index:2;cursor:pointer;min-width:48px';
const menu=document.createElement('div');menu.hidden=true;menu.style.cssText='position:absolute;right:0;top:100%;width:240px;background:#211a30;border:1px solid #ffffff40;border-radius:14px;padding:8px;box-shadow:0 12px 35px #0008;max-height:75vh;overflow:auto;z-index:2147483647;isolation:isolate';
wrap.append(toggle,menu);
const avatar=document.createElement('button');avatar.type='button';avatar.setAttribute('aria-label',tr('Hesabım','My account'));avatar.style.cssText='width:64px;height:64px;padding:0;border-radius:50%;overflow:hidden;display:grid;place-items:center;flex-shrink:0;background:#342648';
function refreshAvatar(){avatar.replaceChildren();const photo=db.users[me].photo||profile?.photo;if(photo){const im=document.createElement('img');im.src=photo;im.alt='';im.style.cssText='width:100%;height:100%;object-fit:cover';im.onerror=()=>{avatar.textContent='👤'};avatar.append(im)}else avatar.textContent='👤'}
avatar.onclick=()=>profileView();refreshAvatar();header.append(avatar,wrap);
function close(){menu.hidden=true;toggle.setAttribute('aria-expanded','false')}
toggle.onclick=()=>{menu.hidden=!menu.hidden;toggle.setAttribute('aria-expanded',String(!menu.hidden))};
document.addEventListener('click',e=>{if(!wrap.contains(e.target))close()});document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
function el(tag,text,parent){let n=document.createElement(tag);if(text!==null)n.textContent=text;if(parent)parent.append(n);return n}
function btn(parent,label,fn){let b=el('button',label,parent);b.onclick=fn;return b}
function page(title){show('workspace');let w=$('workspace');w.replaceChildren();el('h1',title,w);return w}
function save(){write(db)}
function follow(kind,id){let map=kind==='artist'?db.artists:db.follows;map[me]??=[];let a=map[me];if(a.includes(id))map[me]=a.filter(x=>x!==id);else a.push(id);save()}
function followButton(w,kind,id){let map=kind==='artist'?db.artists:db.follows;let b=btn(w,'',()=>{follow(kind,id);update()});function update(){b.textContent=(map[me]||[]).includes(id)?tr('Takibi bırak','Unfollow'):tr('Takip et','Follow')}update()}
function profileView(id=me){let w=page(id===me?tr('Hesabım','My account'):tr('Kullanıcı profili','User profile'));let u=db.users[id];if(!u)return;
if(u.photo){let im=el('img',null,w);im.src=u.photo;im.alt='';im.style.cssText='width:96px;height:96px;object-fit:cover;border-radius:50%'}
el('h2',u.nick,w);el('p',u.bio||'',w);el('p',tr('Son aktif: ','Last active: ')+new Date(u.active).toLocaleString(),w);
if(id!==me){followButton(w,'user',id);btn(w,tr('Takip isteği gönder','Send follow request'),()=>{db.requests??=[];if(!db.requests.some(r=>r.from===me&&r.to===id))db.requests.push({from:me,to:id});save()});return}
let form=el('form',null,w);form.style.cssText='display:grid;gap:12px;max-width:500px';
function field(label,val,tag='input'){let l=el('label',label,form),i=el(tag,null,l);i.value=val;i.style.cssText='display:block;width:100%;color:inherit;background:#211a30;padding:10px;border:1px solid #ffffff40;border-radius:8px';return i}
let nick=field('Nickname',u.nick);nick.required=true;nick.maxLength=40;let bio=field(tr('Açıklama','Bio'),u.bio,'textarea');bio.maxLength=300;
let label=el('label',tr('Profil fotoğrafı','Profile photo'),form),file=el('input',null,label);file.type='file';file.accept='image/*';
let saveBtn=el('button',tr('Profili kaydet','Save profile'),form);saveBtn.type='submit';
form.onsubmit=async e=>{e.preventDefault();let photo=u.photo;if(file.files[0]){if(!file.files[0].type.startsWith('image/'))return;let bitmap=await createImageBitmap(file.files[0]);let c=document.createElement('canvas');c.width=c.height=256;let x=c.getContext('2d'),side=Math.min(bitmap.width,bitmap.height);x.drawImage(bitmap,(bitmap.width-side)/2,(bitmap.height-side)/2,side,side,0,0,256,256);photo=c.toDataURL('image/jpeg',.8);bitmap.close()}Object.assign(u,{nick:nick.value.trim()||u.nick,bio:bio.value,photo,active:Date.now()});save();refreshAvatar();profileView()};
btn(w,tr('Müzisyen bilgilerini düzenle','Edit musician details'),profilePage);
btn(w,tr('Kullanıcıları keşfet','Discover users'),users);
btn(w,tr('Takip ettiklerim','Following'),following);
let panel=el('aside',null,null);panel.style.cssText='display:grid;gap:12px;align-content:start;padding:18px;border:1px solid #ffffff30;border-radius:16px;background:#211a30;min-width:0';
let layout=el('div',null,null);layout.style.cssText='display:grid;grid-template-columns:minmax(0,1fr) minmax(240px,32%);gap:24px;align-items:start';
let main=el('section',null,null);while(w.firstChild)main.append(w.firstChild);w.append(layout);layout.append(main,panel);main.className='voltune-profile-main';
if(!document.getElementById('voltune-profile-compact')){
 const css=document.createElement('style');css.id='voltune-profile-compact';
 css.textContent=`.voltune-profile-main{min-width:0;display:flex;flex-direction:column;align-items:flex-start;gap:8px}
 .voltune-profile-main h1,.voltune-profile-main h2,.voltune-profile-main p{margin:0}
 .voltune-profile-main form{gap:8px!important;width:100%;max-width:420px!important}
 .voltune-profile-main form input,.voltune-profile-main form textarea{box-sizing:border-box;padding:7px!important}
 .voltune-profile-main form textarea{min-height:48px;height:48px;resize:vertical}
 .voltune-profile-main>button{padding:7px 12px}
 @media(max-width:720px){.voltune-profile-main{gap:6px}.voltune-profile-main form{max-width:100%!important}}
 `;document.head.append(css);
}layout.className='voltune-profile-layout';if(!document.getElementById('voltune-profile-responsive')){const css=document.createElement('style');css.id='voltune-profile-responsive';css.textContent='@media(max-width:720px){.voltune-profile-layout{grid-template-columns:minmax(0,1fr)!important;gap:12px!important}.voltune-profile-layout aside{padding:12px!important}}.voltune-profile-layout aside input,.voltune-profile-layout aside select{box-sizing:border-box;min-width:0;max-width:100%}';document.head.append(css)}
el('h2',tr('Kullanıcı ara','Search users'),panel);let search=el('input',null,panel);search.placeholder=tr('Kullanıcı adı ara...','Search username...');search.style.cssText='width:100%;padding:10px;color:inherit;background:#342648;border-radius:8px';
let results=el('div',null,panel);function normalize(s){return String(s||'').toLocaleLowerCase('tr-TR').replace(/ı/g,'i').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/^@/,'').trim()}
function searchUsers(){results.replaceChildren();let q=normalize(search.value);if(!q)return;let current=read();db.users=current.users||db.users;let matches=Object.keys(db.users).filter(id=>id!==me&&[db.users[id].nick,db.users[id].name].some(v=>normalize(v).includes(q)));if(!matches.length){el('p',tr('Bu tarayıcıda eşleşen kullanıcı bulunamadı.','No matching user in this browser.'),results);return}matches.forEach(id=>btn(results,db.users[id].nick+' · '+(db.users[id].name||''),()=>profileView(id)))}
search.oninput=searchUsers;search.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();searchUsers()}};
el('h2',tr('Takip istekleri','Follow requests'),panel);db.requests??=[];let incoming=db.requests.filter(r=>r.to===me);if(!incoming.length)el('p',tr('Bekleyen istek yok.','No pending requests.'),panel);incoming.forEach(r=>{btn(panel,tr('Kabul et','Accept')+' · '+(db.users[r.from]?.nick||r.from),()=>{db.follows[me]??=[];if(!db.follows[me].includes(r.from))db.follows[me].push(r.from);db.requests=db.requests.filter(x=>x!==r);save();profileView()})});
const messageBox=el('details',null,panel);messageBox.style.cssText='min-width:0;border:1px solid #ffffff30;border-radius:10px;padding:10px';const summary=el('summary',tr('Mesajlaşmalar','Messages'),messageBox);summary.style.cssText='cursor:pointer;font-weight:600;';const messageList=el('div',null,messageBox);messageList.style.cssText='max-height:220px;overflow-y:auto;overflow-wrap:anywhere;';const composer=el('div',null,messageBox);composer.style.cssText='display:grid;gap:8px;margin-top:8px;min-width:0';db.messages??=[];let msgs=db.messages.filter(m=>m.from===me||m.to===me);if(!msgs.length)el('p',tr('Henüz mesaj yok.','No messages yet.'),messageList);msgs.forEach(m=>el('p',(db.users[m.from]?.nick||m.from)+': '+m.text,messageList));
let to=el('select',null,composer);let opt=el('option',tr('Kullanıcı seç','Select user'),to);opt.value='';Object.keys(db.users).filter(id=>id!==me).forEach(id=>{let o=el('option',db.users[id].nick,to);o.value=id});let msg=el('input',null,composer);msg.placeholder=tr('Mesaj yaz...','Write a message...');btn(composer,tr('Gönder','Send'),()=>{if(to.value&&msg.value.trim()){db.messages.push({from:me,to:to.value,text:msg.value.trim()});save();profileView()}});
// On phones, open messages in the workspace; keep the desktop panel unchanged.
const mobileMessages=window.matchMedia('(max-width: 720px)');
const mobileTile=el('button',tr('Mesajlaşmalar','Messages'),panel);
mobileTile.type='button';mobileTile.style.cssText='width:100%;text-align:left;padding:12px;border:1px solid #ffffff40;border-radius:10px;cursor:pointer';
const messageHome=document.createComment('messages position');messageBox.before(messageHome);
function syncMessages(){
 if(mobileMessages.matches){messageBox.hidden=true;messageBox.style.display='none';mobileTile.hidden=false;mobileTile.style.display='block'}
 else {messageBox.hidden=false;messageBox.style.display='';mobileTile.hidden=true;mobileTile.style.display='none'}
}
mobileTile.onclick=()=>{const w=page(tr('Mesajlaşmalar','Messages'));btn(w,tr('← Hesabıma dön','← Back to my account'),()=>profileView());messageBox.hidden=false;messageBox.style.display='block';messageBox.open=true;w.append(messageBox)};
syncMessages();
const observer=new MutationObserver(()=>{if(!panel.isConnected){mobileMessages.removeEventListener('change',syncMessages);observer.disconnect()}});
observer.observe(document.getElementById('workspace'),{childList:true,subtree:true});
mobileMessages.addEventListener('change',syncMessages);
el('small',tr('Sosyal veriler şimdilik bu tarayıcıda saklanır.','Social data is currently stored in this browser.'),panel);
}
function users(){let w=page(tr('Kullanıcılar','Users'));let ids=Object.keys(db.users).filter(x=>x!==me);if(!ids.length)el('p',tr('Bu tarayıcıda başka profil yok. Kullanıcılar arası çevrimiçi takip için sunucu gerekiyor.','No other local profiles. Online following requires a server.'),w);ids.forEach(id=>btn(w,db.users[id].nick,()=>profileView(id)))}
function following(){let w=page(tr('Takip ettiklerim','Following'));el('h2',tr('Kullanıcılar','Users'),w);(db.follows[me]||[]).forEach(id=>{if(db.users[id])btn(w,db.users[id].nick,()=>profileView(id))});el('h2',tr('Sanatçılar','Artists'),w);(db.artists[me]||[]).forEach(id=>btn(w,id,()=>artistPage(id)))}
function feedback(){let w=page(tr('Geri bildirim gönder','Send feedback'));let p=el('p',tr('Geri bildirimin bu cihazda taslak olarak saklanır.','Feedback is saved locally as a draft.'),w);let t=el('textarea',null,w);t.placeholder=tr('Mesajın','Your message');t.style.width='100%';btn(w,tr('Taslağı kaydet','Save draft'),()=>{if(t.value.trim()){localStorage.setItem('voltune-feedback',t.value);p.textContent=tr('Taslak kaydedildi.','Draft saved.')}});t.value=localStorage.getItem('voltune-feedback')||''}
const items=[
[tr('Ana sayfa','Home'),dashboard],
[tr('Favorilerim','Favorites'),()=>{music('');showSongFavorites()}],
[tr('Sanatçılar','Artists'),()=>artistList()],
[tr('Hesabım','My account'),()=>profileView()],
[tr('Enstrümanlar','Instruments'),()=>workspace('Enstrümanlar')],
[tr('Şarkılar ve tablar','Songs and tabs'),()=>music('')],
[tr('Geri bildirim gönder','Send feedback'),feedback],
['Songsterr',()=>window.open('https://www.songsterr.com/','_blank','noopener')],
['Spotify',()=>window.open('https://open.spotify.com/','_blank','noopener')],
[tr('Ayarlar','Settings'),()=>workspace('Ayarlar')],
[tr('Oturumu kapat','Sign out'),()=>{localStorage.removeItem('voltune-profile');location.href='index.html'}]
];
items.forEach(([name,fn])=>{let b=btn(menu,name,()=>{close();fn()});b.style.cssText='display:block;width:100%;text-align:left;border:0;background:transparent;padding:10px 12px'});
// Keep the profile form inside the viewport on narrow screens.
const profileFix=document.createElement('style');
profileFix.textContent=`
.voltune-profile-layout,.voltune-profile-main,.voltune-profile-main form,.voltune-profile-main form label{box-sizing:border-box;min-width:0;max-width:100%}
.voltune-profile-main form label{display:block;width:100%}
.voltune-profile-main form input,.voltune-profile-main form textarea,.voltune-profile-main form button{box-sizing:border-box!important;width:100%!important;max-width:100%!important;min-width:0!important}
.voltune-profile-main form input[type=file]{font-size:14px;overflow:hidden}
.voltune-profile-main{overflow-wrap:anywhere}
@media(max-width:720px){
 .voltune-profile-layout{grid-template-columns:minmax(0,1fr)!important}
 .voltune-profile-main form{width:100%!important}
 .voltune-profile-main>button{max-width:100%;white-space:normal;text-align:left}
}
`;
document.head.append(profileFix);
window.VoltuneCommunity={followButton,profileView,users};
})();
