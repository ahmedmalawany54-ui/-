const $=s=>document.querySelector(s);
const SES=JSON.parse(localStorage.getItem('dm_session')||'null'),KEY=SES?'dm_u_'+SES.email:'dm';
const CATS=['Tops','Bottoms','Dresses','Outerwear','Shoes','Bags'],FORM=['Everyday','Casual','Smart casual','Business','Evening'],
STY=['classic','minimal','casual','smart','elegant','sporty','cosy'],FITS=['fitted','regular','relaxed','oversized'],
COL={Cream:'#F0EADF',White:'#FFFFFF',Camel:'#BF9B6A',Tan:'#A9733F',Burgundy:'#6A2433',Navy:'#212B4A',Black:'#25262B',Grey:'#B5B5BA',Olive:'#666A4C',Sage:'#9DAE96',Blue:'#43628F',Beige:'#C4B7A0'},
NEU=['Cream','White','Camel','Beige','Navy','Black','Grey'],
CARE={'Machine wash 30°C':['Use cold water and a mild detergent to keep the fabric in perfect condition.','For coffee stains, use a mix of water and vinegar.'],
'Machine wash 40°C':['Wash with similar colours and turn the item inside out.','Treat stains early with a little detergent before washing.'],
'Hand wash only':['Soak in cool water with a little wool detergent for 10 minutes. Do not wring. Dry flat.','Blot stains gently. Rubbing damages knit fibers.'],
'Dry clean only':['Take it to a professional cleaner and store it on a padded hanger.','Do not treat stains at home. Point them out to the cleaner.'],
'Spot clean only':['Wipe with a damp cloth and a drop of mild soap, then air dry.','Blot, never rub, and test on a hidden spot first.']};
const DEF={items:[],fb:{skip:{},like:{}},prof:{styles:['classic'],colors:[],fits:['regular'],whose:'Everyone'},occ:[{n:'University',f:'Everyday'},{n:'Work',f:'Business'},{n:'Evening out',f:'Evening'}],tips:[],body:{h:'',w:'',sh:'',waist:'',hip:''}};
let st=Object.assign({},DEF,JSON.parse(localStorage.getItem(KEY)||'{}')),tab='home',catF='All',q='',oi=0,temp=null,seed=0,cid=null,draft=null,wx='Checking weather…';
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){toast('Storage is full')}};
const toast=m=>{const t=$('#toast');t.textContent=m;t.className='on';setTimeout(()=>t.className='',1800)};
const rnd=s=>{const x=Math.sin(s)*1e4;return x-Math.floor(x)},rk=f=>FORM.indexOf(f)+1;
const rgb=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16));
const nameOf=h=>{const c=rgb(h);let b,d=1e9;for(const n in COL){const e=rgb(COL[n]).reduce((s,x,i)=>s+(x-c[i])**2,0);if(e<d){d=e;b=n}}return b};
// ---- outfit engine
const sc=(i,k,f)=>{let s=rnd(k+i.id%997)*2-Math.abs(rk(i.formal)-rk(f))*1.5;const p=st.prof;
 if(p.colors.includes(i.colorName))s+=2;if(p.styles.some(x=>['classic','minimal'].includes(x))&&NEU.includes(i.colorName))s+=1;
 s+=st.fb.like[i.id]||0;if(G&&G.fits.includes(i.fit))s+=1;if(st.prof.fits.includes(i.fit))s+=1;if(st.prof.styles.some(x=>['streetwear','athleisure','cosy'].includes(x))&&['relaxed','oversized'].includes(i.fit))s+=1;if(st.prof.styles.some(x=>['old money','monochrome'].includes(x))&&NEU.includes(i.colorName))s+=1;if(Date.now()-(i.last||0)<2*864e5)s-=3;return s};
const pick=(c,k,f)=>st.items.filter(i=>i.cat===c).sort((a,b)=>sc(b,k,f)-sc(a,k,f))[0];
const cnt=c=>st.items.filter(i=>i.cat==c).length;
const build=(k,f)=>{const o=[];if(cnt('Dresses')&&(k%3==2||!cnt('Tops')))o.push(pick('Dresses',k,f));else{o.push(pick('Tops',k,f));o.push(pick('Bottoms',k,f))}
 if(temp==null?k%2==0:temp<18||(temp<24&&k%2))o.push(pick('Outerwear',k,f));o.push(pick('Shoes',k,f));if(k%2==0)o.push(pick('Bags',k,f));return o.filter(Boolean)};
const sugg=(oc,n)=>{const day=Math.floor(Date.now()/864e5),r=[],seen=new Set();
 for(let k=0;r.length<n&&k<40;k++){const o=build(day*7+seed*3+k,oc.f),key=o.map(i=>i.id).sort().join('-');if(o.length<2||seen.has(key)||st.fb.skip[key])continue;seen.add(key);r.push({o,key})}return r};
const why=(o,oc)=>{const p=st.prof,a=[];if(p.colors.length&&o.every(i=>p.colors.includes(i.colorName)))a.push('every piece sits in the colours you saved');a.push('pitched right for '+oc.n.toLowerCase());if(p.styles[0])a.push('matches your '+p.styles[0]+' style');if(G&&o.some(i=>G.fits.includes(i.fit)))a.push('cuts that suit your proportions');return a.join(' · ')};
const ids=k=>k.split('-').map(Number);
const wear=k=>{st.items.forEach(i=>{if(ids(k).includes(i.id)){i.worn=(i.worn||0)+1;i.last=Date.now()}});save();toast('Enjoy your look!');render()};
const like=k=>{ids(k).forEach(id=>st.fb.like[id]=(st.fb.like[id]||0)+1);save();toast('Liked')};
const skip=k=>{st.fb.skip[k]=1;save();render()};

// ---- body fit guide + style ideas
let G=null;
const STYX={monochrome:'One colour family head to toe looks tall and polished.',layered:'Light layers add depth and work in any weather.',streetwear:'Relaxed fits, sneakers and bold basics.','old money':'Neutral tones, clean cuts and quality basics.',boho:'Flowy pieces, earthy tones and soft textures.',athleisure:'Comfortable sporty pieces you can wear all day.',modest:'Longer lengths and fuller cuts with elegant layering.'};
const ALLSTY=[...STY,...Object.keys(STYX)];
const ideas=()=>{const pri=G?G.styles:[];return Object.keys(STYX).filter(x=>!st.prof.styles.includes(x)).sort((a,b)=>pri.includes(b)-pri.includes(a)).slice(0,3)};
const fitGuide=()=>{const b=st.body,h=+b.h,sh=+b.sh,wa=+b.waist,hi=+b.hip,wt=+b.w;if(!h)return null;
 const g={fits:['regular'],styles:[],tips:[],label:'Your proportions'};
 if(h<160){g.tips.push('High-waisted bottoms and cropped jackets lengthen the leg line.','Keeping top and bottom in one colour family makes a longer line.');g.styles.push('monochrome')}
 else if(h>178){g.tips.push('Longer coats, midi lengths and wide-leg trousers suit your height.','Layering adds balance.');g.styles.push('layered')}
 else g.tips.push('Most lengths work for you. Try both cropped and full-length pieces.');
 if(sh&&wa&&hi){const sr=sh/h,r=wa/hi;g.fits=[];
  if(sr>.265){g.label='Broad shoulders';g.fits.push('regular','relaxed');g.tips.push('Soft necklines and straight or wide bottoms balance broad shoulders.')}
  else if(sr<.225){g.label='Narrow shoulders';g.fits.push('regular','oversized');g.tips.push('Structured shoulders and layers add width on top.')}
  else if(r<.75){g.label='Defined waist';g.fits.push('fitted','regular');g.tips.push('Belted pieces and wrap styles highlight your waist.');g.styles.push('elegant')}
  else if(r>.88){g.label='Straight proportions';g.fits.push('regular','relaxed');g.tips.push('Layers and textured fabrics add shape.')}
  else{g.label='Balanced proportions';g.fits.push('regular','fitted');g.tips.push('Your proportions are balanced, so most cuts work.')}
  g.styles.push('old money')}
 if(wt){const k=wt/((h/100)**2);g.size=k<19?'S':k<24?'M':k<29?'L':'XL'}
 return g};
const sil=()=>{const b=st.body,s=(+b.sh||42)*1.1,w=(+b.waist||75)*.42,h=(+b.hip||98)*.45;
 return `<svg viewBox="0 0 200 300" width="110"><circle cx="100" cy="28" r="18" fill="#B9A4AA"/><path d="M${100-s} 62 Q100 50 ${100+s} 62 L${100+w} 130 L${100+h} 190 L${100+h-6} 290 L104 290 L100 215 L96 290 L${100-h+6} 290 L${100-h} 190 L${100-w} 130Z" fill="#6E2438" opacity=".85"/></svg>`};
const saveBody=()=>{st.body={h:$('#mh').value,w:$('#mw').value,sh:$('#msh').value,waist:$('#mwa').value,hip:$('#mhi').value};save();render();toast('Measurements saved')};
const bodyCard=()=>{const b=st.body,g=G,f=(id,l,k,u)=>`<label>${l} (${u})<input id="${id}" type="number" inputmode="decimal" value="${b[k]}"></label>`;
 return `<div class="card"><h2>Your measurements</h2><p class="sub">Used to suggest cuts and sizes that suit you. Stored only on this device.</p>
 ${f('mh','Height','h','cm')}${f('mw','Weight','w','kg')}${f('msh','Shoulder width','sh','cm')}${f('mwa','Waist','waist','cm')}${f('mhi','Hips','hip','cm')}
 <button class="btn" onclick="saveBody()">Save measurements</button>
 ${g?`<div class="row" style="margin-top:14px"><div>${sil()}</div><div><b>${g.label}</b>${g.size?`<p class="sub">Likely size: ${g.size}. Check each brand's size chart.</p>`:''}<p class="sub">Cuts that suit you: ${g.fits.join(', ')}</p></div></div>${g.tips.map(t=>`<p class="why">✦ ${t}</p>`).join('')}<small>The sketch is approximate.</small>`:''}</div>`};
const ideasCard=()=>`<div class="card"><h2>Styles picked for you</h2><p class="sub">New looks to try, based on your profile${G?' and proportions':''}.</p>${ideas().map(k=>`<div class="row line"><div><b>${k}</b><br><small>${STYX[k]}</small></div><button class="chip" onclick="tg1('${k}')">Add</button></div>`).join('')||'<p class="sub">You have added every style idea.</p>'}${st.items.some(i=>i.demo)?'<button class="btn ghost full" onclick="removeDemo()">Remove sample items</button>':''}</div>`;
// ---- sample wardrobe (drawn illustrations, no photos needed)
const SEED=[['Cream cable-knit sweater','Tops','Cream','Everyday','relaxed','Hand wash only'],['White shirt','Tops','White','Business','regular','Machine wash 40°C'],['Burgundy sweater','Tops','Burgundy','Smart casual','regular','Hand wash only'],['Black tee','Tops','Black','Casual','regular','Machine wash 30°C'],
['Blue jeans','Bottoms','Blue','Casual','regular','Machine wash 30°C'],['Black trousers','Bottoms','Black','Business','regular','Machine wash 40°C'],['Beige wide-leg pants','Bottoms','Beige','Smart casual','relaxed','Machine wash 30°C'],
['Navy wrap dress','Dresses','Navy','Evening','fitted','Hand wash only'],['Camel trench coat','Outerwear','Camel','Smart casual','regular','Dry clean only'],['Black blazer','Outerwear','Black','Business','fitted','Dry clean only'],['Denim jacket','Outerwear','Blue','Casual','regular','Machine wash 30°C'],
['White sneakers','Shoes','White','Everyday','regular','Spot clean only'],['Black loafers','Shoes','Black','Business','regular','Spot clean only'],['Tan leather tote','Bags','Tan','Smart casual','regular','Spot clean only']];
const mix=(h,t)=>'#'+rgb(h).map(v=>Math.round(t>0?v+(255-v)*t:v*(1+t)).toString(16).padStart(2,'0')).join('');
const ST='fill="none" stroke="rgba(0,0,0,.3)" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"',DS=ST+' stroke-dasharray="2 2"';
const dots=(x,ys,r)=>ys.map(y=>`<circle cx="${x}" cy="${y}" r="${r||1.4}" fill="rgba(0,0,0,.4)"/>`).join('');
const JEAN='M31 10H69L74 114H55L50 46L45 114H26Z';
const T={
sweater:['M30 18L42 12Q50 22 58 12L70 18L90 50L78 58L70 48V104H30V48L22 58L10 50Z',`<path d="M30 97H70M30 104H70M42 12Q50 22 58 12M14 52L24 58M86 52L76 58" ${ST}/><path d="M42 36V97M50 32V97M58 36V97" ${DS}/>`],
shirt:['M30 18L42 12L50 22L58 12L70 18L90 52L78 60L70 50V106H30V50L22 60L10 52Z',`<path d="M50 26V106" ${ST}/><path d="M42 12L50 26L46 29L37 17ZM58 12L50 26L54 29L63 17Z" fill="rgba(255,255,255,.6)" stroke="rgba(0,0,0,.3)" stroke-width="1"/>${dots(50,[40,54,68,82])}<path d="M30 98H70" ${ST}/>`],
tee:['M32 18L42 13Q50 22 58 13L68 18L88 38L78 48L70 41V104H30V41L22 48L12 38Z',`<path d="M42 13Q50 22 58 13M30 98H70M14 40L24 46M86 40L76 46" ${ST}/>`],
jeans:[JEAN,`<path d="M31 19H69M50 19V46M32 19Q35 33 44 25M68 19Q65 33 56 25M50 46L45 114M50 46L55 114" ${ST}/><path d="M33 26L29 112M67 26L71 112" ${DS}/>${dots(37,[27],1.2)}${dots(63,[27],1.2)}`],
trousers:[JEAN,`<path d="M31 19H69M50 19V44M37 18V23M63 18V23M50 19V30" ${ST}/><path d="M38 40L35 112M62 40L65 112" ${ST}/><path d="M33 26Q37 36 44 28M67 26Q63 36 56 28" ${ST}/>`],
wide:['M30 10H70L86 114H56L50 44L44 114H14Z',`<path d="M30 19H70M44 19L39 56M56 19L61 56M36 60L24 112M64 60L76 112" ${ST}/>`],
wrap:['M38 8L50 24L62 8L66 20L60 44L86 116H14L40 44L34 20Z',`<path d="M38 8L58 46M62 8L42 46M36 46H64M50 24V46M58 46L74 116M42 46L26 116" ${ST}/>${dots(46,[44],1.3)}`],
trench:['M27 12L42 8L50 26L58 8L73 12L92 52L82 60L74 48L76 118H24L26 48L18 60L8 52Z',`<path d="M42 8L50 26L38 42M58 8L50 26L62 42M50 26V118M26 72H74M26 76H74M30 90H42V104H30ZM58 90H70V104H58Z" ${ST}/>${dots(44,[48,60,86])}${dots(56,[48,60,86])}`],
blazer:['M28 14L42 9L50 32L58 9L72 14L90 50L80 58L73 46L74 100H26L27 46L20 58L10 50Z',`<path d="M42 9L50 34L38 46M58 9L50 34L62 46M50 34V100M29 82H43M57 82H71" ${ST}/>${dots(48,[62,78])}<path d="M27 46Q36 50 40 60M73 46Q64 50 60 60" ${ST}/>`],
denim:['M28 16L42 10L50 28L58 10L72 16L90 52L80 60L73 48L74 98H26L27 48L20 60L10 52Z',`<path d="M42 10L50 28L58 10M26 90H74M32 40H44V53H32ZM56 40H68V53H56Z" ${ST}/><path d="M50 28V98M27 50L30 90M73 50L70 90" ${DS}/>${dots(50,[40,56,72])}`],
sneakers:['M6 84Q6 62 24 60L40 68Q56 70 66 62L90 74Q98 80 96 90H8Z',`<path d="M8 88H98V96Q98 98 96 98H10Q8 98 8 96Z" fill="#f4f1ea" stroke="rgba(0,0,0,.3)" stroke-width="1"/><path d="M34 66L42 61M40 70L48 65M46 73L54 68M10 84Q16 74 28 74" ${ST}/>`],
loafers:['M6 82Q10 64 34 62L58 64Q82 66 96 80V90H8Z',`<path d="M8 88H98V96H10Z" fill="#2a2326" stroke="rgba(0,0,0,.3)" stroke-width="1"/><path d="M30 66Q42 76 58 66M40 78H52" ${ST}/>`],
tote:['M20 44H80L86 108H14Z',`<path d="M34 44Q34 18 50 18Q66 18 66 44M38 44Q38 24 50 24Q62 24 62 44" fill="none" stroke="rgba(0,0,0,.35)" stroke-width="2.4" stroke-linecap="round"/><path d="M21 52H79" ${DS}/><rect x="44" y="64" width="12" height="9" rx="1.5" fill="rgba(255,255,255,.55)" stroke="rgba(0,0,0,.3)"/>`]};
const kind=n=>[['sweater',/sweater/],['shirt',/shirt/],['tee',/tee/],['jeans',/jeans/],['trousers',/trousers/],['wide',/wide/],['wrap',/dress/],['trench',/trench/],['blazer',/blazer/],['denim',/denim/],['sneakers',/sneaker/],['loafers',/loafer/],['tote',/tote/]].find(x=>x[1].test(n.toLowerCase()))[0];
const art=(c,n,name)=>{const f=COL[n]||'#999',[P,D]=T[kind(name)];
 return 'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 125"><defs><linearGradient id="s" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".3"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".24"/></linearGradient></defs><ellipse cx="50" cy="119" rx="34" ry="3.5" fill="rgba(0,0,0,.13)"/><path d="${P}" fill="${f}"/><path d="${P}" fill="url(#s)"/>${D}<path d="${P}" fill="none" stroke="rgba(0,0,0,.3)" stroke-width="1.4" stroke-linejoin="round"/></svg>`)};
if(!st.seeded&&!st.items.length){st.items=SEED.map((a,i)=>({id:Date.now()+i,demo:1,name:a[0],cat:a[1],colorName:a[2],formal:a[3],fit:a[4],care:a[5],img:art(a[1],a[2],a[0]),worn:0,last:0}));st.seeded=1;save()}
st.items.forEach(i=>{if(i.demo)i.img=art(i.cat,i.colorName,i.name)});
const removeDemo=()=>{st.items=st.items.filter(i=>!i.demo);save();render();toast('Sample items removed')};
// ---- smart shopping + reuse (from the Dolaby sheet)
const COMP={Tops:'Bottoms',Bottoms:'Tops',Dresses:'Shoes',Outerwear:'Tops',Shoes:'Bottoms',Bags:'Tops'};
const buyCard=()=>`<div class="card"><b>Before you buy</b><p class="sub">Check what you already own first.</p><select id="bc">${CATS.map(c=>`<option>${c}</option>`).join('')}</select><select id="bk">${Object.keys(COL).map(c=>`<option>${c}</option>`).join('')}</select><button class="btn" onclick="buyCheck()">Check</button><div id="br"></div><button class="btn ghost full" onclick="addList($('#bc').value,$('#bk').value)">Add to shopping list</button></div>`;
const buyCheck=()=>{const c=$('#bc').value,k=$('#bk').value,sim=st.items.filter(i=>i.cat==c&&i.colorName==k),tb=cnt('Tops')*cnt('Bottoms'),
 u=c=='Tops'?cnt('Bottoms'):c=='Bottoms'?cnt('Tops'):c=='Dresses'?Math.max(cnt('Shoes'),1):c=='Outerwear'?tb:tb+cnt('Dresses');
 $('#br').innerHTML=sim.length?`<p class="sub">You already own ${sim.length} ${k.toLowerCase()} ${c.toLowerCase()}. Wear ${sim.length>1?'them':'it'} before buying more.</p><div class="strip">${sim.map(i=>`<img class="t" src="${i.img}">`).join('')}</div>`
 :`<p class="sub">Nothing like this in your wardrobe. It would unlock about ${u} new outfit${u==1?'':'s'}.${cnt(c)>=6?' You already have plenty of '+c.toLowerCase()+', so be sure you need it.':''}</p>`};
const reuseCard=()=>{const L=st.items.filter(i=>!i.worn).slice(0,3).map(i=>{const m=st.items.filter(x=>x.cat==COMP[i.cat]).sort((a,b)=>Math.abs(rk(a.formal)-rk(i.formal))-Math.abs(rk(b.formal)-rk(i.formal)))[0];
 return m?`<p class="sub">• Wear <b>${i.name||i.cat}</b> with <b>${m.name||m.cat}</b></p>`:''}).join('');
 return L?`<div class="card"><b>Reuse ideas</b>${L}<small>Every re-wear avoids buying something new.</small></div>`:''};
// ---- AI (Anthropic API called from the browser with the user's own key) + shopping list
const aiKey=()=>localStorage.getItem('dm_key')||'';
async function ai(content,max){const r=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'content-type':'application/json','x-api-key':aiKey(),'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},body:JSON.stringify({model:'claude-haiku-5-5',max_tokens:max||500,messages:[{role:'user',content}]})});
 const j=await r.json();if(!r.ok)throw new Error((j.error&&j.error.message)||'request failed');return j.content.map(c=>c.text||'').join('')}
const jparse=t=>JSON.parse(t.slice(t.search(/[\[{]/),Math.max(t.lastIndexOf(']'),t.lastIndexOf('}'))+1));
async function suggestCategory(img){if(!aiKey())return;toast('AI is analysing the photo…');
 try{const t=await ai([{type:'image',source:{type:'base64',media_type:'image/jpeg',data:img.split(',')[1]}},{type:'text',text:'Identify this clothing item. Reply with JSON only: {"category":"'+CATS.join('|')+'","color":"'+Object.keys(COL).join('|')+'","name":"short name","formality":"'+FORM.join('|')+'","fit":"'+FITS.join('|')+'"} choosing exactly one option for each field.'}],300);
  const r=jparse(t);if(CATS.includes(r.category))$('#fc').value=r.category;if(COL[r.color])$('#fk').value=r.color;if(r.name&&!$('#fn').value)$('#fn').value=r.name;if(FORM.includes(r.formality))$('#ff').value=r.formality;if(FITS.includes(r.fit))$('#ffit').value=r.fit;toast('AI filled the details. Please check them.')}
 catch(e){toast('AI failed: '+e.message)}}
async function stylist(){if(!aiKey())return toast('Add your AI key in Profile first');const oc=st.occ[oi]||st.occ[0]||{n:'Any day',f:'Everyday'},box=$('#ais');box.innerHTML='<p class="sub">Thinking…</p>';
 const W=st.items.map(i=>[i.id,i.name||i.cat,i.cat,i.colorName,i.formal,i.fit||''].join('|')).join('\n'),g=G?`Body: ${G.label}, cuts that suit: ${G.fits.join('/')}. `:'';
 try{const t=await ai(`You are a fashion stylist. Wardrobe (id|name|category|colour|formality|fit):\n${W}\nOccasion: ${oc.n} (${oc.f}). Weather: ${temp==null?'unknown':Math.round(temp)+'°C'}. Liked styles: ${st.prof.styles.join(', ')}. ${g}Pick 3 different outfits using only these ids. Reply with JSON only: [{"ids":[1,2],"why":"one short sentence"}]`,700);
  box.innerHTML=jparse(t).map(o=>{const it=o.ids.map(id=>st.items.find(i=>i.id==id)).filter(Boolean);return it.length?`<div class="card"><div class="pics">${it.map(i=>`<img src="${i.img}">`).join('')}</div><p><b>${it.map(i=>i.name||i.cat).join(' + ')}</b></p><p class="why">✦ ${o.why}</p><button class="btn" onclick="wear('${it.map(i=>i.id).join('-')}')">Wore it</button></div>`:''}).join('')}
 catch(e){box.innerHTML='<p class="sub">AI failed: '+e.message+'</p>'}}
const aiCard=()=>`<div class="card"><h2>AI assistant</h2><p class="sub">Paste your Anthropic API key to turn on photo recognition and the AI stylist. It is stored only in this browser. Do not publish the app with a key inside.</p><input id="ak" type="password" placeholder="sk-ant-…" value="${aiKey()}"><button class="btn" onclick="localStorage.setItem('dm_key',$('#ak').value.trim());toast('Key saved')">Save key</button></div>`;
const addList=(c,k)=>{(st.list=st.list||[]).push({c,k});save();render();toast('Added to your list')};
const listCard=()=>st.list&&st.list.length?`<div class="card"><b>Shopping list</b>${st.list.map((x,i)=>`<div class="row line"><span>${x.k} ${x.c.toLowerCase()}</span><button class="chip" onclick="st.list.splice(${i},1);save();render()">Remove</button></div>`).join('')}</div>`:'';
// ---- ui helpers
const IC={home:'M3 11l9-8 9 8v10h-6v-6H9v6H3z',outfits:'M12 8a2.5 2.5 0 1 0-2.5-2.5M12 8v3l9 6H3l9-6',care:'M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z',shop:'M5 8h14l-1 12H6zM9 8V6a3 3 0 0 1 6 0v2',profile:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 4-6 8-6s8 2 8 6'};
const ico=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${IC[k]}"/></svg>`;
const go=t=>{tab=t;render();scrollTo(0,0)};
const chips=(a,on,fn)=>`<div class="chips">${a.map(x=>`<button class="chip ${on(x)?'on':''}" onclick="${fn}('${x}')">${x}</button>`).join('')}</div>`;
const setCat=x=>{catF=x;render()};
const tg=(a,x)=>{const i=a.indexOf(x);i<0?a.push(x):a.splice(i,1);save();render()};
const tg1=x=>tg(st.prof.styles,x),tg2=x=>tg(st.prof.colors,x),tg3=x=>tg(st.prof.fits,x),whose=x=>{st.prof.whose=x;save();render()};
const setT=(t,l)=>{if(t==null)weather();else{temp=t;wx='Weather: '+l}render()};
// ---- screens
const wgrid=()=>st.items.filter(i=>(catF=='All'||i.cat==catF)&&((i.name||'')+i.cat+i.colorName).toLowerCase().includes(q))
 .map(i=>`<img class="t" src="${i.img}" onclick="item(${i.id})">`).join('')+'<button class="t add" onclick="addSheet()">+<br>Add item</button>';
const home=()=>{const oc=st.occ[oi]||st.occ[0]||{n:'Any day',f:'Everyday'},p=sugg(oc,1)[0],done=Math.round(CATS.filter(c=>cnt(c)).length/CATS.length*100);
 return `<h1>Hello ${SES&&SES.name!='Guest'?SES.name:'there'} ♡</h1><p class="sub">Your wardrobe, smarter.</p>
 <input class="search" placeholder="Search your wardrobe…" value="${q}" oninput="q=this.value.toLowerCase();$('#wg').innerHTML=wgrid()">
 ${chips(['All',...CATS],x=>x==catF,'setCat')}
 <div class="row"><h2>My Wardrobe</h2><span class="sub">${st.items.length} pieces</span></div><div class="strip" id="wg">${wgrid()}</div>
 <div class="card warm"><div class="row"><b>Today's pick</b><span class="sub" onclick="go('outfits')">All looks</span></div><p class="sub">${oc.n} · ${temp==null?'—':Math.round(temp)+'°C'}</p>
 ${p?`<div class="strip">${p.o.map(i=>`<div class="pc"><img class="t" src="${i.img}"><small>${i.name||i.cat}</small></div>`).join('')}</div><p class="why">✦ ${why(p.o,oc)}</p>
 <div class="two"><button class="btn" onclick="wear('${p.key}')">Wear this today</button><button class="btn ghost" onclick="go('outfits')">Open studio</button></div>`:'<p class="sub">Add a top, a bottom and shoes to see your first pick.</p>'}</div>
 <div class="banner"><b>Your wardrobe is ${done}% complete!</b><div class="bar"><i style="width:${done}%"></i></div></div>
 <h2>Quick Actions</h2><div class="qa">${[['Plan Outfit',"go('outfits')"],['Add Photo','addSheet()'],['Shop Smart',"go('shop')"],['Go Green',"go('profile')"]].map(a=>`<button onclick="${a[1]}">${a[0]}</button>`).join('')}</div>
 <p class="sub">Suggestions are scored from your style profile, the occasion you pick, today's temperature and what you already own.</p>`};
const outfits=()=>{const oc=st.occ[oi]||st.occ[0]||{n:'Any day',f:'Everyday'},L=sugg(oc,3);
 return `<h1>Outfit Suggestions</h1><p class="sub">${wx}</p>
 <div class="chips">${st.occ.map((o,i)=>`<button class="chip ${i==oi?'on':''}" onclick="oi=${i};render()">${o.n}</button>`).join('')}</div>
 <div class="chips">${[['Auto',null],['Cold',5],['Mild',18],['Hot',30]].map(a=>`<button class="chip" onclick="setT(${a[1]},'${a[0]}')">${a[0]}</button>`).join('')}</div>
 ${L.length?L.map(({o,key})=>`<div class="card"><div class="pics">${o.map(i=>`<img src="${i.img}">`).join('')}</div><p><b>${o.map(i=>i.name||i.cat).join(' + ')}</b></p><p class="why">✦ ${why(o,oc)}</p>
 <div class="three"><button class="btn ghost" onclick="like('${key}')">Like</button><button class="btn ghost" onclick="skip('${key}')">Skip</button><button class="btn" onclick="wear('${key}')">Wore it</button></div></div>`).join(''):'<p class="empty">Add more pieces to get suggestions.</p>'}
 <button class="btn" onclick="seed++;render()">Suggest again</button><button class="btn ghost" onclick="stylist()">✦ Ask AI stylist</button><div id="ais"></div>`};
const care=()=>{const c=st.items.find(i=>i.id==cid)||st.items[0];if(!c)return '<h1>Care Tips</h1><p class="empty">Add an item to see its care instructions.</p>';
 const t=CARE[c.care]||CARE['Spot clean only'],sv=st.tips.includes(c.id);
 return `<h1>Care Tips</h1><div class="strip">${st.items.map(i=>`<img class="t ${i.id==c.id?'sel':''}" src="${i.img}" onclick="cid=${i.id};render()">`).join('')}</div>
 <div class="hero"><img src="${c.labelImg||c.img}"><span class="badge">✓ ${c.care}</span></div>
 <h2>✦ Care Instructions</h2><p class="sub">${t[0]}</p><div class="card warm"><b>Stain Removal Tip</b><p class="sub">${t[1]}</p></div>
 <select onchange="setCare(${c.id},this.value)">${Object.keys(CARE).map(k=>`<option ${k==c.care?'selected':''}>${k}</option>`).join('')}</select>
 <button class="btn" onclick="saveTip(${c.id})">${sv?'Saved to My Tips ✓':'Save to My Tips'}</button>
 <label class="btn ghost full">Scan the care label<input type="file" accept="image/*" capture="environment" hidden onchange="label(${c.id},this.files[0])"></label>`};
const setCare=(id,v)=>{st.items.find(i=>i.id==id).care=v;save();render()};
const saveTip=id=>{const a=st.tips,i=a.indexOf(id);i<0?a.push(id):a.splice(i,1);save();render()};
const label=(id,f)=>shrink(f,c=>{st.items.find(i=>i.id==id).labelImg=c.toDataURL('image/jpeg',.7);save();render();toast('Label saved')});
const shop=()=>{const gaps=CATS.filter(c=>cnt(c)<(c=='Tops'||c=='Bottoms'?3:1)),old=st.items.filter(i=>!i.worn);
 return `<h1>Shop Smart</h1><p class="sub">Know what you really need before you buy.</p>
 <div class="card"><b>Gaps in your wardrobe</b>${gaps.length?gaps.map(c=>`<p class="sub">• Add ${c=='Tops'||c=='Bottoms'?'more ':'a '}${c.toLowerCase()} (you have ${cnt(c)})</p>`).join(''):'<p class="sub">Nothing missing. Your wardrobe is balanced.</p>'}</div>
 ${buyCard()}${listCard()}<div class="card"><b>Wear these before buying new</b>${old.length?`<div class="strip">${old.map(i=>`<img class="t" src="${i.img}">`).join('')}</div>`:'<p class="sub">You have worn everything you own.</p>'}</div>${reuseCard()}`};
const addOcc=()=>{const n=$('#on').value.trim();if(!n)return;st.occ.push({n,f:$('#of').value});save();render()};
const prof=()=>{const p=st.prof,w=st.items.reduce((s,i)=>s+(i.worn||0),0),combos=cnt('Tops')*cnt('Bottoms')+cnt('Dresses');
 return `<h1>Profile</h1><p class="sub">Your impact so far</p>
 <div class="stats">${[[st.items.length,'items in your wardrobe'],[combos,'possible combinations'],[w*4+' min','saved getting dressed'],[(w*2.7).toFixed(1)+' kg','CO₂ avoided by reusing']].map(a=>`<div class="card"><div class="num">${a[0]}</div><small>${a[1]}</small></div>`).join('')}</div>
 <div class="card"><h2>Your style profile</h2><p class="sub">These answers steer every suggestion.</p><b>Styles you like</b>${chips(ALLSTY,x=>p.styles.includes(x),'tg1')}
 <b>Colours you wear</b><div class="sw">${Object.keys(COL).map(n=>`<button class="${p.colors.includes(n)?'on':''}" style="background:${COL[n]}" title="${n}" onclick="tg2('${n}')"></button>`).join('')}</div>
 <b>Fits you reach for</b>${chips(FITS,x=>p.fits.includes(x),'tg3')}<b>Whose wardrobe</b>${chips(['Everyone','Women','Men'],x=>p.whose==x,'whose')}</div>
 <div class="card"><h2>Planned occasions</h2><p class="sub">Outfits are matched to the formality of the occasion you pick.</p>
 ${st.occ.map((o,i)=>`<div class="row line"><div><b>${o.n}</b><br><small>${o.f}</small></div><button class="chip" onclick="st.occ.splice(${i},1);save();oi=0;render()">Remove</button></div>`).join('')}
 <input id="on" placeholder="Occasion name"><select id="of">${FORM.map(f=>`<option>${f}</option>`).join('')}</select><button class="btn ghost full" onclick="addOcc()">Add an occasion</button></div>
 ${aiCard()}${bodyCard()}${ideasCard()}<div class="card"><h2>The goals behind Dressmind</h2><p class="sub">Save time choosing outfits, wear what you already own, and buy only what you need.</p></div><button class="btn ghost full" onclick="logout()">Sign out${SES?' ('+SES.name+')':''}</button>`};
// ---- add / view item
function shrink(f,cb){if(!f)return;const im=new Image();im.onload=()=>{const r=Math.min(1,480/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*r;c.height=im.height*r;const x=c.getContext('2d');x.drawImage(im,0,0,c.width,c.height);cb(c,x)};im.src=URL.createObjectURL(f)}
const closeS=()=>{$('#sheet').hidden=true};
const addSheet=()=>{draft={img:''};$('#sheet').hidden=false;$('#sheet').innerHTML=`<div class="sh"><div class="row"><h2>Add item</h2><button class="chip" onclick="closeS()">Close</button></div>
 <label class="shot"><input type="file" accept="image/*" capture="environment" hidden onchange="pic(this.files[0])"><img id="pv"><span id="pt">Take a photo</span></label>
 <label class="btn ghost full">Choose from gallery<input type="file" accept="image/*" hidden onchange="pic(this.files[0])"></label>
 <label>Name<input id="fn" placeholder="e.g. cream knit sweater"></label>
 <label>Category<select id="fc">${CATS.map(c=>`<option>${c}</option>`).join('')}</select></label>
 <label>Colour (detected, you can change it)<select id="fk">${Object.keys(COL).map(c=>`<option>${c}</option>`).join('')}</select></label>
 <label>Formality<select id="ff">${FORM.map(f=>`<option>${f}</option>`).join('')}</select></label>
 <label>Fit<select id="ffit">${FITS.map(f=>`<option>${f}</option>`).join('')}</select></label>
 <label>Washing method (from the label)<select id="fw">${Object.keys(CARE).map(c=>`<option>${c}</option>`).join('')}</select></label>
 <button class="btn" onclick="saveItem()">Save to wardrobe</button></div>`};
const pic=f=>shrink(f,(c,x)=>{const w=Math.max(4,c.width>>2),h=Math.max(4,c.height>>2),d=x.getImageData((c.width-w)>>1,(c.height-h)>>1,w,h).data;let R=0,G=0,B=0;const n=d.length/4;
 for(let i=0;i<d.length;i+=4){R+=d[i];G+=d[i+1];B+=d[i+2]}
 $('#fk').value=nameOf('#'+[R,G,B].map(v=>Math.round(v/n).toString(16).padStart(2,'0')).join(''));
 draft.img=c.toDataURL('image/jpeg',.7);$('#pv').src=draft.img;$('#pv').style.display='block';$('#pt').style.display='none';suggestCategory(draft.img)});
const saveItem=()=>{if(!draft.img)return toast('Take or choose a photo first');
 st.items.push({id:Date.now(),img:draft.img,name:$('#fn').value.trim(),cat:$('#fc').value,colorName:$('#fk').value,formal:$('#ff').value,fit:$('#ffit').value,care:$('#fw').value,worn:0,last:0});
 save();closeS();go('home')};
const item=id=>{const i=st.items.find(x=>x.id==id);$('#sheet').hidden=false;$('#sheet').innerHTML=`<div class="sh"><div class="hero" style="height:320px"><img src="${i.img}"></div>
 <h2>${i.name||i.cat}</h2><p class="sub">${i.cat} · ${i.colorName} · ${i.formal}${i.fit?' · '+i.fit:''}<br>${i.care}<br>Worn ${i.worn||0} times</p>
 <button class="btn" onclick="if(confirm('Delete this item?')){st.items=st.items.filter(x=>x.id!=${id});save();closeS();render()}">Delete</button><button class="btn ghost" onclick="closeS()">Close</button></div>`};
// ---- weather + render
function weather(){if(!navigator.geolocation){wx='Weather: choose below';return}
 navigator.geolocation.getCurrentPosition(async p=>{try{const r=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${p.coords.latitude}&longitude=${p.coords.longitude}&current=temperature_2m`);temp=(await r.json()).current.temperature_2m;wx='Weather: '+Math.round(temp)+'°C'}catch(e){wx='Weather: choose below'}render()},()=>{wx='Weather: choose below';render()})}
function render(){G=fitGuide();$('#app').innerHTML=({home,outfits,care,shop,profile:prof})[tab]();$('#nav').innerHTML=['home','outfits','care','shop','profile'].map(t=>`<button class="${t==tab?'on':''}" onclick="go('${t}')">${ico(t)}<span>${t[0].toUpperCase()+t.slice(1)}</span></button>`).join('')}
// ---- login (local accounts stored on this device)
const sha=async t=>crypto.subtle?[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t)))].map(b=>b.toString(16).padStart(2,'0')).join(''):btoa(unescape(encodeURIComponent(t)));
const users=()=>JSON.parse(localStorage.getItem('dm_users')||'{}');
let lmode='in';
const start=s=>{localStorage.setItem('dm_session',JSON.stringify(s));location.reload()};
const guest=()=>start({email:'guest',name:'Guest'});
const logout=()=>{localStorage.removeItem('dm_session');location.reload()};
const lm=m=>{lmode=m;$('#ti').className=m=='in'?'on':'';$('#tu').className=m=='up'?'on':'';$('#ln').style.display=m=='up'?'':'none';$('#lgo').textContent=m=='in'?'Sign in':'Create account';$('#lerr').textContent=''};
async function auth(){const e=$('#le').value.trim().toLowerCase(),p=$('#lp').value,n=$('#ln').value.trim(),U=users(),er=m=>$('#lerr').textContent=m;
 if(!/^\S+@\S+\.\S+$/.test(e))return er('Enter a valid email');if(p.length<6)return er('Password must be at least 6 characters');
 const h=await sha(e+p);
 if(lmode=='up'){if(U[e])return er('This email already has an account');if(!n)return er('Enter your name');U[e]={name:n,h};localStorage.setItem('dm_users',JSON.stringify(U))}
 else if(!U[e]||U[e].h!=h)return er('Wrong email or password');
 start({email:e,name:U[e].name})}
function loginUI(){document.querySelectorAll('#app,#nav').forEach(e=>e.style.display='none');
 document.body.insertAdjacentHTML('beforeend',`<div id="login"><div class="bgword">DRESSMIND<br>DRESSMIND<br>DRESSMIND</div><div class="lbox"><div class="mark">✦</div><div class="brand">DRESSMIND</div><div class="tag">STYLE SMARTER</div>
 <div class="tabs"><button id="ti" class="on" onclick="lm('in')">Sign in</button><button id="tu" onclick="lm('up')">Create account</button></div>
 <input id="ln" placeholder="Your name" style="display:none"><input id="le" type="email" placeholder="Email"><input id="lp" type="password" placeholder="Password">
 <p id="lerr"></p><button class="lbtn" id="lgo" onclick="auth()">Sign in</button><button class="lg" onclick="guest()">Continue as guest</button></div></div>`)}
SES?(render(),weather()):loginUI();

