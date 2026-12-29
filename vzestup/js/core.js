/* Vzestup – data: pomocné funkce, ukládání s offline frontou, výpočty, import z Apple Health */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=(n,d=0)=>n==null||isNaN(n)?'–':Number(n).toLocaleString('cs-CZ',{minimumFractionDigits:d,maximumFractionDigits:d});
const fmx=n=>n==null?'–':fmt(n,n%1?(Math.round(n*100)%10?2:1):0);
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const today=()=>iso(new Date());
const pd=s=>new Date(s+'T12:00:00');
const addD=(s,n)=>{const d=pd(s);d.setDate(d.getDate()+n);return iso(d)};
const dix=s=>Math.round(pd(s).getTime()/864e5);
const dow=s=>(pd(s).getDay()+6)%7;
const monday=s=>addD(s,-dow(s));
const dS=s=>{const d=pd(s);return d.getDate()+'. '+(d.getMonth()+1)+'.'};
const dL=s=>pd(s).toLocaleDateString('cs-CZ',{weekday:'long',day:'numeric',month:'long'});
const num=v=>{if(v===''||v==null)return null;const n=Number(String(v).replace(/\s/g,'').replace(',','.'));return isFinite(n)?n:null};
const lastN=(n,to=today())=>Array.from({length:n},(_,i)=>addD(to,i-n+1));
const pl=(n,a,b,c)=>n===1?a:n>=2&&n<=4?b:c;
const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null;
const LS={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{v==null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};

/* ---------- výchozí hodnoty ---------- */
const DEF={heightCm:180,age:25,sex:'m',weight0:80,bf0:20,goalBf:15,shopDay:6,setup:0,act:1.45,deficit:.2,protKg:2,stepGoal:9000,waterGoal:3.3,sleepGoal:7.5,rest:120,planStart:null,week:['A',null,'N',null,'B',null,null]};
const x=(n,s,lo,hi,step,pic,rest,note)=>({n,s,lo,hi,step,pic,rest,note});
const PLAN0={
A:{n:'Vršek A',sub:'silový, nižší opakování',ex:[x('Incline bench 30° (multipres)',3,6,10,2.5,'bar',150),x('Pulldowny',3,8,12,2.5,'stack',120),x('Military press (stroj)',3,6,10,2.5,'stack',120),x('Preacher curls (stroj)',2,10,15,2.5,'stack',75),x('Tricep pulldown',2,10,15,2.5,'stack',75),x('Backrows vsedě (kladky)',3,8,12,2.5,'stack',120),x('Objímání vsedě na prsa',2,12,15,2.5,'stack',75),{n:'Břicho',abs:1}]},
N:{n:'Nohy',sub:'jednou týdně, tak naplno',ex:[x('Hacksquat',3,6,10,5,'bar',180),x('Zakopy vleže na břiše',3,10,15,2.5,'stack',90),x('Předkopy vsedě',3,10,15,2.5,'stack',90),x('Hip thrust',3,8,12,5,'bar',150)]},
B:{n:'Vršek B',sub:'objemový, vyšší opakování',ex:[x('Incline bench 30° (multipres)',3,8,12,2.5,'bar',120),x('Backrows vsedě (kladky)',3,10,15,2.5,'stack',90),x('Pulldowny',3,10,15,2.5,'stack',90),x('Military press (stroj)',2,10,15,2.5,'stack',90),x('Face pull (kladka)',3,12,20,2.5,'stack',60,'Přidal jsem kvůli zadním ramenům a držení těla. Nechceš? Smaž ho v úpravě plánu.'),x('Preacher curls (stroj)',2,12,15,2.5,'stack',60),x('Tricep pulldown',2,12,15,2.5,'stack',60),{n:'Břicho',abs:1}]}
};
const ABS=['Sedlehy do půlky','V-sedy','Crunches','Russian twists'];
const CYCLE=[{rir:3,t:'Rozjezd',p:'Nech si 3 opakování v rezervě. Hledáš váhy, ne limity.'},{rir:2,t:'Základ',p:'Dvě opakování v rezervě, čistá technika.'},{rir:2,t:'Přidávej',p:'Kde jsi trefil horní hranici, přidej váhu.'},{rir:1,t:'Tlak',p:'Jedno opakování v rezervě u hlavních cviků.'},{rir:2,t:'Nádech',p:'Trochu uber, ať ti dalších čtrnáct dní sedne.'},{rir:1,t:'Tlak',p:'Jedno opakování v rezervě, hlídej spánek.'},{rir:0,t:'Vrchol',p:'Poslední série hlavních cviků až na doraz, na stroji.'},{rir:4,t:'Odlehčení',p:'Poloviční počet sérií, stejné váhy. Tady rosteš, nevynechávej to.',half:1}];

/* ---------- stav a ukládání ----------
   Vše jsou malé dokumenty {id: tělo} v tomto zařízení, synchronizované přes soubor na Google Disku.
   Dokumenty typu kv mají čas změny u každého pole, takže se telefon a počítač nepřepíšou navzájem. */
let DOCS=LS.get('vz.docs',{});
const S={};
function derive(){
 Object.assign(S,{days:{},workouts:[],journal:{},tests:[],settings:{...DEF},plan:null,meal:{},catches:[]});
 for(const id in DOCS){const b=DOCS[id];if(!b||b.del)continue;
  if(b.type==='day')S.days[id.slice(2)]=b.v;
  else if(b.type==='workout')S.workouts.push({...b,id});
  else if(b.type==='journal')S.journal[b.date]=b;
  else if(b.type==='test')S.tests.push({...b,id});
  else if(b.type==='settings')S.settings={...DEF,...b.v};
  else if(b.type==='meal')S.meal=b.v;
  else if(b.type==='catch')S.catches.push({...b,id});
  else if(b.type==='plan')S.plan=b.t}
 S.workouts.sort((a,c)=>c.date.localeCompare(a.date)||(c.ts||0)-(a.ts||0));
 S.tests.sort((a,c)=>a.date.localeCompare(c.date));
 S.catches.sort((a,c)=>a.exp.localeCompare(c.exp));
}
derive();
const day=d=>S.days[d]||{},allDays=()=>S.days,plan=()=>S.plan||PLAN0;
function persist(){derive();LS.set('vz.docs',DOCS);Sync.soon()}
function setKV(id,type,patch,ts=Date.now()){const o=DOCS[id]&&!DOCS[id].del?DOCS[id]:{type,v:{},t:{}},v={...o.v},t={...o.t};for(const k in patch){v[k]=patch[k];t[k]=ts}DOCS[id]={type,v,t,u:ts}}
function put(id,b){DOCS[id]={...b,u:Date.now()}}
function mergeDocs(a,b){
 const o={...a};
 for(const id in b){const x=a[id],y=b[id];if(!y||typeof y!=='object')continue;
  if(!x){o[id]=y;continue}
  if(x.v&&y.v&&x.t&&y.t){const v={...x.v},t={...x.t};for(const k in y.t)if(!(t[k]>=y.t[k])){v[k]=y.v[k];t[k]=y.t[k]}o[id]={type:x.type,v,t,u:Math.max(x.u||0,y.u||0)}}
  else if((y.u||0)>(x.u||0))o[id]=y}
 return o}
function setDay(d,p){setKV('d-'+d,'day',p);persist()}
function setDays(m){const ts=Date.now();for(const d in m)setKV('d-'+d,'day',m[d],ts);persist()}
function setSettings(p){setKV('settings','settings',p);persist()}
function setMeal(p){setKV('meal','meal',p);persist()}
function setPlan(t){put('plan',{type:'plan',t});persist()}
function saveWorkout(w){const{id,...b}=w;put(id,{type:'workout',...b});persist()}
function delDoc(id){const old=DOCS[id];put(id,{del:1});persist();return()=>{DOCS[id]={...old,u:Date.now()};persist()}}
function setJournal(d,p){put('j-'+d,{...(DOCS['j-'+d]?.del?{}:DOCS['j-'+d]||{}),type:'journal',date:d,...p});persist()}
function saveTest(vals){const d=today();put('t-'+d,{type:'test',date:d,vals:{...(DOCS['t-'+d]?.vals||{}),...vals}});persist()}
function saveCatch(c){const{id,...b}=c;put(id,{type:'catch',...b});persist()}

/* ---------- Google Disk: přihlášení je společné s Kudlife (stejná doména i klient) ---------- */
const KL={get:k=>LS.get('kudlife.g.'+k,null),set:(k,v)=>LS.set('kudlife.g.'+k,v),del:k=>LS.set('kudlife.g.'+k,null)};
const G={
 cid:'1020263773048-jvti388ggupi0k7701mqsgj89fkb1c9h.apps.googleusercontent.com',
 scope:'https://www.googleapis.com/auth/drive.file https://www.googleapis.com/auth/userinfo.email',
 home:'https://kudla2002.github.io/kudla/',
 on:()=>location.origin==='https://kudla2002.github.io',
 token(){const t=KL.get('tok');return t&&t.exp>Date.now()+60000?t.at:null},
 signedIn:()=>!!KL.get('ok'),
 login(silent){
  const st=Date.now().toString(36)+Math.random().toString(36).slice(2,10);
  KL.set('state',st);KL.set('last',Date.now());KL.set('silent',!!silent);
  LS.set('kudlife.next',{url:location.pathname+(location.hash||''),t:Date.now()});
  const p=new URLSearchParams({client_id:G.cid,redirect_uri:G.home,response_type:'token',scope:G.scope,include_granted_scopes:'true',state:st}),h=KL.get('hint');
  if(h)p.set('login_hint',h);if(silent)p.set('prompt','none');else if(!h)p.set('prompt','select_account');
  location.assign('https://accounts.google.com/o/oauth2/v2/auth?'+p)},
 maybeRefresh(){if(!G.on()||!G.signedIn()||G.token()||!navigator.onLine||window.top!==window)return false;if(Date.now()-(KL.get('last')||0)<5*60000)return false;if($('.ov')||/^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName))return false;G.login(true);return true},
};
async function gfetch(u,o={}){const t=G.token();if(!t)throw Object.assign(Error('login'),{code:401});const r=await fetch(u,{...o,headers:{...o.headers,Authorization:'Bearer '+t}});if(r.status===401){KL.del('tok');throw Object.assign(Error('login'),{code:401})}if(!r.ok)throw Object.assign(Error('Google '+r.status),{code:r.status});return r}
const jget=async id=>{const t=await(await gfetch(DRV+'/'+id+'?alt=media')).text();return t.trim()?JSON.parse(t):null};
const DRV='https://www.googleapis.com/drive/v3/files',UPL='https://www.googleapis.com/upload/drive/v3/files',FILE='Vzestup – data.json';
const Sync={state:'out',busy:false,again:false,tm:null,
 label(){return{ok:'Uloženo na Google Disku',busy:'Ukládám na Disk',expired:'Přihlášení vypršelo, data jsou zatím v zařízení',err:'Disk neodpovídá, zkusím to znovu',out:'Jen v tomto zařízení'}[this.state]},
 set(s){this.state=s;const e=$('#syncdot');if(e){e.dataset.s=s;e.setAttribute('aria-label','Synchronizace: '+this.label())}const l=$('#synclab');if(l)l.textContent=this.label()},
 soon(){clearTimeout(this.tm);this.tm=setTimeout(()=>this.run(),1800)},
 async run(){
  if(!G.on()||!G.signedIn())return this.set('out');if(!G.token())return this.set('expired');
  if(this.busy){this.again=true;return}this.busy=true;this.set('busy');
  try{
   let fid=LS.get('vz.fid',null),rem=null;
   if(fid)try{rem=await jget(fid)}catch(e){if(e.code===404)fid=null;else throw e}
   if(!fid){const q=encodeURIComponent("name = '"+FILE+"' and trashed = false"),j=await(await gfetch(DRV+'?q='+q+'&spaces=drive&orderBy=modifiedTime%20desc&fields=files(id)')).json();
    if(j.files?.[0]){fid=j.files[0].id;rem=await jget(fid)}
    else fid=(await(await gfetch(DRV,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:FILE,mimeType:'application/json'})})).json()).id;
    LS.set('vz.fid',fid)}
   const R=rem?.docs||{},before=JSON.stringify(DOCS);DOCS=mergeDocs(DOCS,R);
   if(JSON.stringify(DOCS)!==before){derive();LS.set('vz.docs',DOCS);softRender()}
   if(JSON.stringify(sortK(DOCS))!==JSON.stringify(sortK(R)))await gfetch(UPL+'/'+fid+'?uploadType=media',{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({app:'vzestup',v:1,docs:DOCS})});
   LS.set('vz.synced',Date.now());this.set('ok')
  }catch(e){this.set(e.code===401?'expired':'err');if(e.code!==401){clearTimeout(this.tm);this.tm=setTimeout(()=>this.run(),30000)}}
  this.busy=false;if(this.again){this.again=false;this.soon()}
 }};
const sortK=o=>Object.fromEntries(Object.keys(o).sort().map(k=>[k,o[k]]));
addEventListener('online',()=>Sync.run());
addEventListener('storage',e=>{if(e.key==='vz.docs'&&e.newValue){DOCS=mergeDocs(DOCS,LS.get('vz.docs',{}));derive();softRender()}});

/* ---------- výpočty ---------- */
const series=k=>{const D=allDays();return Object.keys(D).filter(d=>D[d][k]!=null).sort().map(d=>({d,x:dix(d),y:D[d][k]}))};
function trend(p,a=.2){let t=null,px;return p.map(o=>{t=t==null?o.y:t+(1-Math.pow(1-a,Math.max(1,o.x-px)))*(o.y-t);px=o.x;return{...o,t}})}
function slopeW(p,win=21){if(!p.length)return null;const L=p[p.length-1].x,w=p.filter(o=>o.x>L-win);if(w.length<5||w[w.length-1].x-w[0].x<9)return null;const mx=avg(w.map(o=>o.x)),my=avg(w.map(o=>o.y));let a=0,b=0;w.forEach(o=>{a+=(o.x-mx)*(o.y-my);b+=(o.x-mx)**2});return b?a/b*7:null}
const curW=()=>{const t=trend(series('weight'));return t.length?t[t.length-1].t:S.settings.weight0};
const curBf=()=>{const t=trend(series('bf'));return t.length?t[t.length-1].t:S.settings.bf0};
function tdee(){
 const s=S.settings,w=curW(),D=allDays(),sl=slopeW(series('weight'));
 const kc=lastN(21,addD(today(),-1)).map(d=>D[d]?.kcalIn).filter(v=>v>600);
 if(sl!=null&&kc.length>=14)return{v:clamp(avg(kc)-sl*7700/7,1400,5000),src:'z tvých dat',n:kc.length};
 const h=lastN(14,addD(today(),-1)).map(d=>D[d]).filter(o=>o?.kcalActive>0&&o?.kcalBasal>800);
 if(h.length>=7)return{v:avg(h.map(o=>o.kcalActive+o.kcalBasal)),src:'z Apple Health',n:h.length};
 return{v:(10*w+6.25*s.heightCm-5*s.age+(s.sex==='f'?-161:5))*s.act,src:'odhad ze vzorce'};
}
function targets(){const s=S.settings,t=tdee(),w=curW(),k=Math.round(t.v*(1-s.deficit)/10)*10,pk=s.deficit>=.15?2.2:s.deficit>=.05?2:1.8,p=Math.round(w*pk/5)*5,f=Math.round(w*.8/5)*5;return{kcal:k,protein:p,pk,fat:f,carbs:Math.max(0,Math.round((k-p*4-f*9)/4/5)*5),tdee:t,rate:t.v*s.deficit*7/7700}}
function goalEta(){const w=curW(),b=curBf()/100,g=S.settings.goalBf/100,lose=w-w*(1-b)/(1-g),r=targets().rate;return{lose,weeks:lose<=0?0:r>0?lose/r:null}}
const e1=(kg,r)=>kg>0&&r>0?(r===1?kg:kg*(1+Math.min(r,15)/30)):0;
const exHist=n=>S.workouts.filter(w=>w.ex?.some(e=>e.n===n&&e.sets?.length)).map(w=>({d:w.date,x:dix(w.date),id:w.id,tpl:w.t,sets:w.ex.find(e=>e.n===n).sets})).reverse().map(h=>({...h,y:Math.max(...h.sets.map(s=>e1(s.kg,s.r)))}));
function suggest(e,t){
 let h=exHist(e.n);const own=h.filter(z=>z.tpl===t);if(own.length)h=own;const l=h[h.length-1];if(!l)return{kg:null,r:e.lo,t:'První záznam: najdi váhu, se kterou dáš '+e.hi+' čistě.'};
 const kg=Math.max(...l.sets.map(s=>s.kg)),top=l.sets.filter(s=>s.kg===kg);
 if(h.length>=4){const b=h.slice(-4).map(z=>z.y);if(Math.max(...b.slice(1))<=b[0]){const k=Math.round(kg*.9/e.step)*e.step;return{kg:k,r:e.hi,t:'Tři tréninky bez posunu. Uber na '+fmx(k)+' kg a vyšvihni se znovu.'}}}
 if(top.length>=Math.min(2,e.s)&&top.every(s=>s.r>=e.hi))return{kg:kg+e.step,r:e.lo,t:'Minule všechno na '+e.hi+'. Přidej na '+fmx(kg+e.step)+' kg.',up:1};
 const lo=Math.min(...top.map(s=>s.r));return{kg,r:Math.min(e.hi,Math.max(e.lo,lo+1)),t:'Drž '+fmx(kg)+' kg a přidej opakování (minule '+top.map(s=>s.r).join(', ')+').'};
}
const planWeek=d=>{const st=S.settings.planStart;if(!st)return 0;return((Math.floor((dix(monday(d||today()))-dix(monday(st)))/7)%8)+8)%8};
const planned=d=>S.settings.week[dow(d)]||null;
const doneW=d=>S.workouts.find(w=>w.date===d);
const setsNow=(e,w=planWeek())=>CYCLE[w].half?Math.max(1,Math.ceil(e.s/2)):e.s;
/* skóre dne: vážený průměr toho, co se ten den počítá */
function pillars(d){
 const o=day(d),t=targets(),s=S.settings,j=S.journal[d],p=planned(d),w=doneW(d);
 const kd=o.kcalIn?o.kcalIn/t.kcal:0;
 return[
  {k:'sleep',n:'Spánek',w:1.5,v:o.sleep?clamp(o.sleep/s.sleepGoal,0,1):0},
  {k:'water',n:'Voda',w:.75,v:clamp((o.water||0)/s.waterGoal,0,1)},
  {k:'steps',n:'Kroky',w:1.5,v:clamp((o.steps||0)/s.stepGoal,0,1)},
  {k:'protein',n:'Bílkoviny',w:2,v:clamp((o.protein||0)/t.protein,0,1)},
  {k:'kcal',n:'Kalorie',w:2,v:!kd?0:kd<.85?kd/.85:kd<=1.05?1:clamp(1-(kd-1.05)*3,0,1)},
  {k:'train',n:'Trénink',w:p||w?3:0,v:w?1:0},
  {k:'mob',n:'Protažení',w:2,v:o.mob?.length?1:0},
  {k:'jour',n:'Deník',w:1,v:j&&(j.mood||j.good||j.text||j.better||j.tomorrow)?1:0}];
}
const score=d=>{const p=pillars(d),W=p.reduce((a,b)=>a+b.w,0);return Math.round(100*p.reduce((a,b)=>a+b.w*b.v,0)/W)};
function streak(){let d=today(),n=0;if(score(d)<60)d=addD(d,-1);while(n<400&&score(d)>=60){n++;d=addD(d,-1)}return n}
function insights(){
 const o=[],D=allDays(),L7=lastN(7,addD(today(),-1)),T=targets(),g=k=>L7.map(d=>D[d]?.[k]).filter(v=>v!=null);
 const used=Object.keys(D).length+S.workouts.length;
 if(used<4)return[{t:'Zatím nemám co hodnotit',p:'Appka ti nepomůže tím, že vypadá dobře. První cíl je nudný: sedm dní po sobě zapsat jídlo, váhu a protažení. Pak ti řeknu, co funguje a co ne.'}];
 const w=series('weight'),sl=slopeW(w),pc=sl==null?null:sl/curW()*100,kc=g('kcalIn'),pr=g('protein'),st=g('sleep'),sp=g('steps');
 if(pc!=null&&pc<-1)o.push({bad:1,t:'Hubneš moc rychle: '+fmt(-pc,1)+' % týdně',p:'Nad 1 % týdně začínáš riskovat svaly a sílu. Přidej asi '+fmt(Math.round((-sl-curW()*.0075)*7700/7/50)*50)+' kcal denně.'});
 if(pc!=null&&pc>-.2&&S.settings.deficit>.05&&kc.length>=5)o.push({bad:1,t:'Váha stojí',p:'Buď se něco nezapisuje (oleje, omáčky, pití), nebo je výdej nižší, než si myslíš. Než ubereš jídlo, týden važ opravdu všechno.'});
 if(kc.length<5)o.push({bad:1,t:'Jídlo máš zapsané '+kc.length+' ze 7 dní',p:'Bez toho je cut hádání. Zapiš i ošklivé dny, ty jsou na datech nejcennější.'});
 if(pr.length>=3&&avg(pr)<T.protein*.88)o.push({bad:1,t:'Chybí ti '+fmt(T.protein-avg(pr))+' g bílkovin denně',p:'Průměr je '+fmt(avg(pr))+' g, cíl '+T.protein+' g. V deficitu bílkoviny chrání svaly.'});
 const lg=S.workouts.find(z=>z.t==='N');if(S.workouts.length>=3&&(!lg||dix(today())-dix(lg.date)>9))o.push({bad:1,t:'Nohy jsi vynechal',p:'Máš je v plánu jen jednou týdně. Když vypadnou, netrénuješ půlku těla.'});
 const mb=L7.filter(d=>D[d]?.mob?.length).length;if(mb<4)o.push({bad:1,t:'Protažení '+mb+' ze 7 dní',p:'Postura se mění frekvencí, ne délkou. Čtyři minuty u stolu denně porazí hodinu v neděli.'});
 if(st.length>=4&&avg(st)<7)o.push({bad:1,t:'Spíš průměrně '+fmt(avg(st),1)+' h',p:'Málo spánku v deficitu zvyšuje hlad a zhoršuje regeneraci. Začni tím, kdy odkládáš telefon.'});
 if(sp.length>=4&&avg(sp)<S.settings.stepGoal*.7)o.push({bad:1,t:'Kroky: průměr '+fmt(avg(sp)),p:'Nejlevnější páka na výdej. Dvacet minut chůze po obědě je zhruba dva tisíce kroků.'});
 if(pc!=null&&pc<=-.4&&pc>=-1)o.push({t:'Tempo sedí: '+fmt(-pc,1)+' % týdně',p:'Přesně tak rychle, aby síla zůstala. Nic neměň.'});
 if(!o.length)o.push({t:'Tenhle týden držíš',p:'Nemám co vytknout. Zkus příští týden stejně, jen s jedním cvikem o váhu výš.'});
 return o.slice(0,3);
}

/* ---------- import: Zkratka (klíč|datum|hodnota|jednotka), Health Auto Export JSON, CSV ---------- */
const norm=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'_').replace(/^_|_$/g,'');
const ALIAS={weight:['weight','weight_body_mass','body_mass','vaha','hmotnost'],bf:['bf','body_fat_percentage','body_fat','tuk','telesny_tuk'],kcalIn:['kcal','kcal_in','dietary_energy','dietary_energy_consumed','kalorie','energie_ve_strave'],protein:['protein','dietary_protein','bilkoviny'],carbs:['carbs','carbohydrates','dietary_carbohydrates','sacharidy'],fat:['fat','total_fat','dietary_fat_total','tuky'],kcalActive:['active','active_energy','active_energy_burned','aktivni_energie'],kcalBasal:['resting','basal','basal_energy_burned','resting_energy','klidova_energie'],steps:['steps','step_count','kroky'],water:['water','dietary_water','voda'],sleep:['sleep','sleep_analysis','spanek']};
const FIELD={};for(const k in ALIAS)ALIAS[k].forEach(a=>FIELD[a]=k);
const FN={weight:'váha',bf:'tělesný tuk',kcalIn:'kalorie',protein:'bílkoviny',carbs:'sacharidy',fat:'tuky',kcalActive:'aktivní energie',kcalBasal:'klidová energie',steps:'kroky',water:'voda',sleep:'spánek'};
const SUM=new Set(['kcalIn','protein','carbs','fat','kcalActive','kcalBasal','steps','water']);
const LIM={weight:[30,300],bf:[3,60],kcalIn:[0,20000],protein:[0,800],carbs:[0,1500],fat:[0,600],kcalActive:[0,8000],kcalBasal:[300,5000],steps:[0,120000],water:[0,15],sleep:[0,20]};
function toIso(s){s=String(s).trim();let m=s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);if(m)return m[1]+'-'+m[2].padStart(2,'0')+'-'+m[3].padStart(2,'0');m=s.match(/^(\d{1,2})[.\/]\s?(\d{1,2})[.\/]\s?(\d{4})/);return m?m[3]+'-'+m[2].padStart(2,'0')+'-'+m[1].padStart(2,'0'):null}
function conv(k,v,u){u=norm(u||'');if(k==='weight'&&/^(lb|lbs|pound)/.test(u))return v*.45359237;if(/^kcal/.test(k)&&u==='kj')return v/4.184;if(/^kcal/.test(k)&&u==='j')return v/4184;if(k==='bf'&&v>0&&v<1)return v*100;if(k==='water'&&(u==='ml'||(!u&&v>20)))return v/1000;if(k==='sleep'&&(u==='min'||(!u&&v>24)))return v/60;return v}
function parseHealth(text){
 text=text.trim();if(!text)throw Error('Pole je prázdné.');
 const A={};const add=(d,k,v,u,at)=>{v=conv(k,v,u);if(!d||!k||!isFinite(v))return;const c=((A[d]??={})[k]??={s:0,at:'',l:0});c.s+=v;if(at>=c.at){c.at=at;c.l=v}};
 let j=null;try{j=JSON.parse(text)}catch(e){}
 if(j){const M=j.data?.metrics||j.metrics;if(!Array.isArray(M))throw Error('Tenhle JSON neznám. Čekám export z Health Auto Export.');
  M.forEach(m=>{const k=FIELD[norm(m.name||'')];if(k)(m.data||[]).forEach(p=>{const v=k==='sleep'?(p.totalSleep??p.asleep??p.qty):(p.qty??p.Avg??p.avg);if(v!=null)add(toIso(p.date||''),k,Number(v),m.units,String(p.date))})})}
 else if(/^[^|\n;]+\|[^|\n]+\|/m.test(text))text.split(/\r?\n/).forEach((l,i)=>{const[a,b,c,u]=l.split('|');if(c!=null)add(toIso(b),FIELD[norm(a)],num(String(c).replace(/[^\d,.\-\s\u00a0]/g,'')),u||String(c).replace(/[\d,.\-\s\u00a0]/g,''),String(i).padStart(6,'0'))});
 else{const ls=text.split(/\r?\n/).filter(l=>l.trim()),c=q=>ls[0].split(q).length,dl=c(';')>c(',')?';':c('\t')>c(',')?'\t':',',sp=l=>l.split(dl).map(z=>z.trim().replace(/^"|"$/g,'')),h=sp(ls[0]).map(norm),di=h.findIndex(z=>['date','datum','day','den'].includes(z));
  if(di<0)throw Error('Nepoznal jsem formát. Čekám text ze Zkratky, JSON z Health Auto Export nebo CSV se sloupcem datum.');
  ls.slice(1).forEach((l,i)=>{const r=sp(l);h.forEach((k,q)=>{if(FIELD[k]&&r[q])add(toIso(r[di]),FIELD[k],num(r[q]),'',String(i).padStart(6,'0'))})})}
 const days={},f=new Set();let drop=0;
 for(const d in A)for(const k in A[d]){let v=SUM.has(k)?A[d][k].s:A[d][k].l;const[a,b]=LIM[k];if(v<a||v>b){drop++;continue}v=k==='steps'||/^kcal/.test(k)?Math.round(v):Math.round(v*10)/10;(days[d]??={})[k]=v;f.add(k)}
 const ds=Object.keys(days).sort();if(!ds.length)throw Error('Nenašel jsem žádný použitelný den. Zkontroluj, že každý řádek má klíč, datum a hodnotu.');
 return{days,n:ds.length,from:ds[0],to:ds[ds.length-1],f:[...f].map(k=>FN[k]),drop};
}
