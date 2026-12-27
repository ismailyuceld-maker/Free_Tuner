// Voltune: non-guitar model catalog
function otherInstrumentCatalog(en,id){
 const data={
 ukulele:'Kala|KA-15S,KA-C,KA-T;Luna|High Tide;Flight|NUS310;Fender|Grace VanderWaal',
 violin:'Yamaha|V5,V7,V10,YVN500S;Stentor|Student I,Student II;Eastman|VL80,VL100',
 viola:'Yamaha|VA5,VA7;Stentor|Student I,Student II;Eastman|VA80,VA100',
 cello:'Yamaha|VC5,VC7,SVC210;Stentor|Student I,Student II;Eastman|VC80,VC100',
 doublebass:'Yamaha|Yamaha YCB-621;Stentor|Student I,Student II;Cremona|SB-2',
 baglama:'Aria|Saz;Yissi|Kısa sap,Uzun sap',
 oud:'Sukkar|Arabic Oud;Zeryab|Arabic Oud;Yissi|Ud',
 mandolin:'Eastman|MD305,MD315,MD515;Fender|FM-52,FM-53;Ibanez|M510',
 banjo:'Deering|Goodtime,Goodtime Two;Gold Tone|CC-100R;Fender|FB-54',
 piano:'Yamaha|U1,U3,C3X,C7X,P-125,P-145,CLP-775;Roland|FP-30X,FP-90X;Kawai|K300,GL-10;Casio|CDP-S110,PX-S1100;Korg|B2',
 qanun:'Sala|Kanun;Yissi|Kanun',
 ney:'Gürkan|Ney;Yissi|Ney',
 sax:'Yamaha|YAS-280,YAS-480,YAS-62,YTS-62;Selmer Paris|Supreme,Series III;Yanagisawa|A-WO1,T-WO1;Jupiter|JAS700',
 trumpet:'Bach|TR300H2,Stradivarius 180S37;Yamaha|YTR-2330,YTR-4335GII;Jupiter|JTR700',
 flute:'Yamaha|YFL-222,YFL-272,YFL-372;Pearl|PF-505;Gemeinhardt|2SP',
 clarinet:'Buffet Crampon|E11,R13;Yamaha|YCL-255,YCL-450;Selmer|CL201',
 drums:'Pearl|Export,Decade Maple;Yamaha|Stage Custom,Recording Custom;Tama|Imperialstar,Starclassic;Roland|TD-07,TD-17',
 darbuka:'Gawharet El Fan|Darbuka;Meinl|HE-114,HE-107;Alexandria|Darbuka',
 harp:'Lyon & Healy|Style 23,Salzedo;Salvi|Daphne,Minerva;Camac|Hermine',
 accordion:'Hohner|Bravo III,Corona II;Roland|FR-4x,FR-8x;Scandalli|Super VI'
 };
 const names={ukulele:'Ukulele',violin:'Keman',viola:'Viyola',cello:'Çello',doublebass:'Kontrbas',baglama:'Bağlama',oud:'Ud',mandolin:'Mandolin',banjo:'Banjo',piano:'Piyano',qanun:'Kanun',ney:'Ney',sax:'Saksafon',trumpet:'Trompet',flute:'Flüt',clarinet:'Klarnet',drums:'Bateri',darbuka:'Darbuka',harp:'Arp',accordion:'Akordeon'};
 if(!data[id])return document.createElement('div');
 const all=data[id].split(';').flatMap(g=>{const [brand,models]=g.split('|');return models.split(',').map(model=>({brand,model}))});
 const root=document.createElement('section');root.className='guitar-catalog';
 const h=document.createElement('h3');h.textContent=en?'Instrument model catalog':names[id]+' marka ve model kataloğu';root.append(h);
 const input=document.createElement('input');input.placeholder=en?'Search brand or model':'Marka veya model ara';input.style.cssText='width:100%;padding:12px;margin:8px 0;border-radius:10px';root.append(input);
 const list=document.createElement('div');list.className='catalog-grid';root.append(list);
 const detail=document.createElement('section');detail.hidden=true;root.append(detail);
 const norm=s=>s.toLocaleLowerCase('tr').replace(/ı/g,'i').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 function open(x,brandOnly=false){
 input.hidden=true;list.hidden=true;detail.hidden=false;detail.replaceChildren();
 const back=document.createElement('button');back.textContent=en?'← Back to catalog':'← Kataloğa dön';back.onclick=()=>{detail.hidden=true;input.hidden=false;list.hidden=false};detail.append(back);
 const title=document.createElement('h2');title.textContent=x.brand+(brandOnly?'':' '+x.model);detail.append(title);
 const img=document.createElement('img');img.alt=title.textContent;img.style.cssText='max-width:100%;max-height:300px;object-fit:contain';detail.append(img);catalogImage(img,title.textContent+' '+names[id],id);
 const p=document.createElement('p');p.textContent=(en?'Instrument: ':'Enstrüman: ')+names[id]+' · '+(en?'Brand: ':'Marka: ')+x.brand;detail.append(p);
 const a=document.createElement('a');a.href='https://www.google.com/search?q='+encodeURIComponent(title.textContent+' '+names[id]+' specifications');a.target='_blank';a.rel='noopener';a.textContent=en?'Research specifications':'Teknik özellikleri araştır';detail.append(a);
 const summary=document.createElement('p');summary.textContent=en?'Loading biography…':'Biyografi yükleniyor…';detail.append(summary);
 const query=title.textContent+' '+names[id];const code=en?'en':'tr';
 fetch('https://'+code+'.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch='+encodeURIComponent(query)+'&gsrlimit=1&prop=extracts&exintro=1&explaintext=1&format=json&origin=*').then(r=>r.json()).then(d=>{const page=Object.values(d.query?.pages||{})[0];if(!page?.extract)throw Error();summary.textContent=page.extract.slice(0,1600);const source=document.createElement('a');source.href='https://'+code+'.wikipedia.org/wiki/'+encodeURIComponent(page.title.replace(/ /g,'_'));source.target='_blank';source.rel='noopener';source.textContent='Wikipedia';detail.append(source)}).catch(()=>{summary.textContent=en?'Biography unavailable.':'Biyografi bulunamadı.'});
 if(brandOnly){all.filter(v=>v.brand===x.brand).forEach(v=>{const b=document.createElement('button');b.textContent=v.model;b.onclick=()=>open(v);detail.append(b)})}
 else{const b=document.createElement('button');b.textContent=x.brand;b.onclick=()=>open(x,true);detail.append(b)}
 detail.scrollIntoView({block:'start'});
 }
 function render(){list.replaceChildren();const q=norm(input.value.trim());const matches=all.filter(x=>norm(x.brand+' '+x.model).includes(q));if(!matches.length){list.textContent=en?'No results':'Sonuç bulunamadı';return}
 matches.forEach(x=>{const card=document.createElement('article');card.className='catalog-card';const b=document.createElement('button');b.textContent=x.brand+' '+x.model;b.onclick=()=>open(x);const img=document.createElement('img');img.alt=b.textContent;img.loading='lazy';catalogImage(img,b.textContent+' '+names[id],id);const brand=document.createElement('button');brand.textContent=x.brand;brand.onclick=()=>open(x,true);card.append(img,b,brand);list.append(card)})}
 input.oninput=render;render();return root;
}
function catalogImage(img,query,id){
 const icons={ukulele:'🎸',violin:'🎻',viola:'🎻',cello:'🎻',doublebass:'🎻',baglama:'🪕',oud:'🪕',mandolin:'🪕',banjo:'🪕',piano:'🎹',qanun:'🎶',ney:'🪈',sax:'🎷',trumpet:'🎺',flute:'🪈',clarinet:'🎶',drums:'🥁',darbuka:'🥁',harp:'🎶',accordion:'🪗'};
 const glyph=icons[id]||'🎵';
 const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 160"><rect width="240" height="160" rx="14" fill="#282039"/><text x="120" y="105" text-anchor="middle" font-size="76">'+glyph+'</text></svg>';
 img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);img.hidden=false;
 photo(query).then(url=>{if(!url)return;const probe=new Image();probe.onload=()=>{img.src=url;img.dataset.imageKind='photo'};probe.onerror=()=>{};probe.src=url;});
}
