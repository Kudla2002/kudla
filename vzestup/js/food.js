/* Jídelníček, nákupní seznam, úlovky ze slevového regálu, leták */
const AISLE={zel:'Ovoce a zelenina',pec:'Pečivo',suche:'Trvanlivé',maso:'Maso a ryby',chl:'Mléčné a chlazené',mraz:'Mražené',jine:'Ostatní'};
const MEAT={kure:{n:'Kuřecí prsa',s:'Kuřecí',m:[108,23,0,1.6]},kruti:{n:'Krůtí prsa',s:'Krůtí',m:[110,24,0,1.5]},hovezi:{n:'Hovězí zadní',s:'Hovězí',m:[130,22,0,4.5]},mlete:{n:'Mleté hovězí',s:'Mleté',m:[200,19,0,14]},vepr:{n:'Vepřová kýta nebo panenka',s:'Vepřové',m:[130,21.5,0,5]},ryba:{n:'Treska nebo tilapie',s:'Bílá ryba',m:[82,18.5,0,.8]},losos:{n:'Losos',s:'Losos',m:[205,20,0,14]}};
/* na 100 g: kcal, bílkoviny, sacharidy, tuky · pk = balení v g · ks = hmotnost kusu */
const ING={
brambory:{n:'Brambory',a:'zel',m:[77,2,17,.1],pk:1000},bataty:{n:'Batáty',a:'zel',m:[86,1.6,20,.1]},okurka:{n:'Okurka',a:'zel',m:[15,.7,3.6,.1],ks:350},paprika:{n:'Paprika',a:'zel',m:[30,1,6,.3],pk:500},rajcata:{n:'Cherry rajčata',a:'zel',m:[20,.9,3.9,.2],pk:500},cibule:{n:'Cibule',a:'zel',m:[40,1.1,9,.1],ks:100},cesnek:{n:'Česnek',a:'zel',m:[140,6,30,.5],ks:40},zampiony:{n:'Žampiony',a:'zel',m:[22,3,3.3,.3],pk:250},cuketa:{n:'Cuketa',a:'zel',m:[17,1.2,3.1,.3],ks:300},citron:{n:'Citron',a:'zel',m:[29,1,9,.3],ks:120},banan:{n:'Banány',a:'zel',m:[89,1.1,23,.3],ks:120},jablko:{n:'Jablka',a:'zel',m:[52,.3,14,.2],ks:170},
chleb:{n:'Proteinový chléb',a:'pec',m:[250,22,10,11],pk:250},tortilla:{n:'Tortilly',a:'pec',m:[300,8,50,7],pk:370},
vlocky:{n:'Ovesné vločky',a:'suche',m:[372,13.5,59,7],pk:500},testoviny:{n:'Těstoviny',a:'suche',m:[355,12,71,1.5],pk:500},passata:{n:'Passata',a:'suche',m:[35,1.5,6,.2],pk:500},fazole:{n:'Fazole v plechovce',a:'suche',m:[100,7,15,.6],pk:240},olej:{n:'Olivový olej',a:'suche',m:[884,0,0,100],pk:460,doma:1},majo:{n:'Chilli majonéza',a:'suche',m:[330,1,8,33],pk:250,doma:1},orechy:{n:'Ořechy',a:'suche',m:[610,18,14,52],pk:200},gnocchi:{n:'Gnocchi',a:'chl',m:[155,4,33,.5],pk:500},
vejce:{n:'Vejce',a:'chl',m:[143,12.6,.7,9.5],ks:55,pkks:10},tvaroh:{n:'Polotučný tvaroh',a:'chl',m:[113,12,4,4.6],pk:250},skyr:{n:'Skyr bílý',a:'chl',m:[62,11,4,.2],pk:400},jogurt:{n:'Řecký jogurt 0 %',a:'chl',m:[57,10,4,.1],pk:400},cottage:{n:'Cottage',a:'chl',m:[98,11,3,4.3],pk:180},eidam:{n:'Eidam 30 %',a:'chl',m:[262,28,1,16],pk:100},mleko:{n:'Proteinové mléko',a:'chl',m:[60,8,5,1],ks:330},
brokolice:{n:'Brokolice',a:'mraz',m:[34,2.8,7,.4],pk:750},mix:{n:'Zeleninová směs',a:'mraz',m:[45,2.5,7,.5],pk:750},spenat:{n:'Špenát',a:'mraz',m:[25,2.9,2,.4],pk:450},boruvky:{n:'Borůvky',a:'mraz',m:[52,.7,12,.4],pk:300}};
const DIN=[
{id:'pec',n:'Pečené brambory, maso a okurkový salát',t:35,m:['kure','kruti','vepr'],c:'brambory',f:{okurka:150,jogurt:80,olej:8,cesnek:5},p:'Brambory na 200 °C 30 minut, maso na pánev na poslední čtvrthodinu. Okurku s jogurtem a česnekem.'},
{id:'gno',n:'Gnocchi s paprikou a masem',t:20,m:['kure','kruti','vepr'],c:'gnocchi',f:{paprika:180,passata:150,olej:6},p:'Maso opéct, přidat papriku a passatu, pět minut dusit. Gnocchi opéct zvlášť do křupava.'},
{id:'chi',n:'Chilli s fazolemi a batátem',t:40,m:['mlete','hovezi','kruti'],c:'bataty',f:{fazole:100,passata:180,paprika:100,cibule:60},p:'Všechno do jednoho hrnce, půl hodiny. Druhý den je lepší.'},
{id:'tre',n:'Ryba s batáty a brokolicí',t:30,m:['ryba','losos'],c:'bataty',f:{brokolice:200,olej:10,citron:30},p:'Batáty do trouby na 25 minut, rybu na posledních 12. Nakonec citron.'},
{id:'ste',n:'Hovězí se zeleninou a bramborami',t:35,m:['hovezi','mlete'],c:'brambory',f:{mix:250,olej:8,cesnek:5},p:'Maso prudce opéct a nechat odpočinout. Zeleninu na stejné pánvi.'},
{id:'zam',n:'Vepřové na žampionech s bramborami',t:35,m:['vepr','kure','kruti'],c:'brambory',f:{zampiony:200,cibule:60,jogurt:60,olej:8},p:'Žampiony restovat, až pustí vodu, pak maso. Jogurt vmíchat mimo oheň.'},
{id:'bol',n:'Boloňské těstoviny s cuketou',t:30,m:['mlete','hovezi'],c:'testoviny',f:{passata:200,cibule:60,cuketa:150,olej:4},p:'Cuketu nastrouhat do omáčky. Přidá objem skoro bez kalorií.'},
{id:'tor',n:'Tortilly s masem a chilli majonézou',t:20,m:['kure','kruti','hovezi'],c:'tortilla',f:{paprika:100,rajcata:100,okurka:80,majo:15},p:'Na oběd vezmi náplň zvlášť a zabal až na místě.'},
{id:'fis',n:'Ryba a hranolky z trouby',t:35,m:['ryba'],c:'brambory',f:{jogurt:80,okurka:120,olej:10,citron:20},p:'Hranolky na 210 °C 25 minut, v půlce otočit. Rybu na posledních 12.'},
{id:'los',n:'Gnocchi se špenátem a lososem',t:20,m:['losos','ryba','kure'],c:'gnocchi',f:{spenat:200,jogurt:60,cesnek:5},p:'Špenát s česnekem, jogurt mimo oheň, rybu natrhat navrch.'}];
const BRK=[{n:'Tvaroh s borůvkami a vločkami',f:{tvaroh:250,boruvky:100,vlocky:40}},{n:'Vejce na proteinovém chlebu',f:{vejce:165,chleb:80,rajcata:100}},{n:'Skyr s banánem a vločkami',f:{skyr:300,banan:120,vlocky:40}}];
const SNK=[{n:'Cottage, paprika, chléb',f:{cottage:180,paprika:150,chleb:40}},{n:'Skyr a ořechy',f:{skyr:200,orechy:25}},{n:'Proteinové mléko a jablko',f:{mleko:330,jablko:170}}];
const mac=f=>Object.entries(f).reduce((s,[k,g])=>s.map((v,i)=>v+(ING[k]||MEAT[k]).m[i]*g/100),[0,0,0,0]);
const plus=(...a)=>a.reduce((s,x)=>s.map((v,i)=>v+x[i]),[0,0,0,0]);
const OUTL=[750,45,75,28];
let LETAK={polozky:[]};
async function loadLetak(){try{const r=await fetch('data/letak.json',{cache:'no-cache'});if(r.ok){LETAK=await r.json();softRender()}}catch(e){}}
const deal=(k,d=today())=>LETAK.polozky.find(o=>o.k===k&&o.do>=d&&o.od<=addD(d,6));
/* porce: dopočítá maso a přílohu, aby jídlo trefilo kalorie i bílkoviny */
function portion(r,m,k,p){const F=mac(r.f),M=MEAT[m].m,C=ING[r.c].m,P=p-F[1],K=k-F[0],D=M[1]*C[0]-C[1]*M[0];let a=(P*C[0]-C[1]*K)/D*100,b=(M[1]*K-M[0]*P)/D*100;a=clamp(Math.round(a/10)*10,100,350);b=(K-M[0]*a/100)/C[0]*100;b=clamp(Math.round(b/10)*10,r.c==='testoviny'||r.c==='tortilla'?60:60,650);return{m:a,c:b}}
const rnd=s=>{let t=s+0x6D2B79F5;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296};
const freeCatch=()=>S.catches.filter(c=>!c.done);
/* sestavení týdne: přednost má to, co už doma leží, pak leták, pak střídání */
function buildWeek(start,seed){
 const used={},pick=[],left=Object.fromEntries(freeCatch().map(c=>[c.id,c.g]));let prev='';
 for(let i=0;i<7;i++){const d=addD(start,i);let best=null;
  DIN.forEach((r,ri)=>r.m.forEach((m,mi)=>{const c=freeCatch().find(c=>c.k===m&&left[c.id]>=150&&(c.froz||c.exp>=d));
   const sc=(c?6+(c.froz?0:2):0)+(deal(m,d)?2.5:0)-(used[r.id]||0)*7-(m===prev?2:0)-(used['m'+m]||0)*1.1-mi*.8+rnd(seed*97+i*13+ri*3+mi)*2.2;
   if(!best||sc>best.sc)best={sc,r:r.id,m,c:c?.id}}));
  pick.push({r:best.r,m:best.m,c:best.c||null});used[best.r]=(used[best.r]||0)+1;used['m'+best.m]=(used['m'+best.m]||0)+1;prev=best.m;if(best.c)left[best.c]-=300}
 return pick}
function newWeek(start=today(),seed=Date.now()%99991){const clear=Object.fromEntries(Object.keys(S.meal).filter(k=>k.startsWith('c:')).map(k=>[k,null]));setMeal({...clear,start,seed,late:start===today()&&new Date().getHours()>=13?1:0,pick:buildWeek(start,seed),out:S.meal.out||[],extra:(S.meal.extra||[]).filter(x=>!S.meal['c:x-'+x])})}
function week(){
 const M=S.meal;if(!M.start||!M.pick)return null;const T=targets(),left=Object.fromEntries(freeCatch().map(c=>[c.id,c.g]));
 const sz=clamp(Math.max(T.kcal/2090,T.protein/165),.8,1.5),SC=o=>({n:o.n,f:Object.fromEntries(Object.entries(o.f).map(([k,g])=>[k,k==='vejce'?Math.max(2,Math.round(g*sz/55))*55:ING[k].ks?g:Math.round(g*sz/10)*10]))});
 const D=M.pick.map((p,i)=>{const r=DIN.find(x=>x.id===p.r)||DIN[0],b=SC(BRK[(i+(M.seed||0))%3]),s=SC(SNK[(i+(M.seed||0))%3]),bm=mac(b.f),sm=mac(s.f);const q=portion(r,p.m,(T.kcal-bm[0]-sm[0])/2,(T.protein-bm[1]-sm[1])/2);
  return{i,d:addD(M.start,i),r,m:p.m,c:p.c,b,s,q,f:{...r.f,[r.c]:(r.f[r.c]||0)+q.c},mm:plus(mac(r.f),mac({[r.c]:q.c}),mac({[p.m]:q.m}))}});
 D.forEach((x,i)=>{x.out=(M.out||[]).includes(i);const past=!i&&M.late;if(past)x.out=true;x.lunch=past?{n:'Oběd už máš za sebou',mm:OUTL,out:1,past:1}:x.out?{n:'Oběd venku',mm:OUTL,out:1}:i?{n:D[i-1].r.n,mm:D[i-1].mm,left:1}:{n:x.r.n,mm:x.mm,first:1};
  x.sum=plus(mac(x.b.f),mac(x.s.f),x.lunch.mm,x.mm)});
 D.forEach((x,i)=>{x.por=1+(i===0&&!x.out?1:0)+(D[i+1]&&!D[i+1].out?1:0);x.need=x.q.m*x.por;const c=freeCatch().find(z=>z.id===x.c&&z.k===x.m&&(z.froz||z.exp>=x.d));x.from=c?Math.min(left[c.id],x.need):0;if(c)left[c.id]-=x.from;x.buy=x.need-x.from});
 return{D,left,end:addD(M.start,6)}}
/* seznam: součet týdne, zaokrouhlení na balení, seřazení podle uliček */
function shopping(){
 const W=week();if(!W)return null;const need={},meat={};
 W.D.forEach(x=>{[x.b.f,x.s.f].forEach(f=>{for(const k in f)need[k]=(need[k]||0)+f[k]});for(const k in x.f)need[k]=(need[k]||0)+x.f[k]*x.por;if(x.buy>0)meat[x.m]=(meat[x.m]||0)+x.buy});
 const it=[];
 for(const k in need){const I=ING[k],g=need[k];let q;if(I.pkks)q=Math.ceil(g/I.ks/I.pkks)*I.pkks+' ks';else if(I.ks)q=Math.ceil(g/I.ks)+' ks';else if(I.pk){const n=Math.ceil(g/I.pk-.08)||1;q=(n>1?n+'× ':'')+(I.pk>=1000?I.pk/1000+' kg':I.pk+' g')}else q=fmt(Math.ceil(g/100)/10,1)+' kg';it.push({k,n:I.n,a:I.a,q,g,deal:deal(k),doma:I.doma})}
 for(const k in meat)it.push({k,n:MEAT[k].n,a:'maso',q:fmt(Math.ceil(meat[k]/50)*50)+' g',g:meat[k],deal:deal(k),meat:1});
 (S.meal.extra||[]).forEach(n=>it.push({k:'x-'+n,n,a:'jine',q:'',x:1}));
 const ord=S.settings.aisles||Object.keys(AISLE);
 return{it,by:ord.map(a=>({a,n:AISLE[a],it:it.filter(z=>z.a===a)})).filter(z=>z.it.length),meatG:Object.values(meat).reduce((a,b)=>a+b,0),done:it.filter(z=>S.meal['c:'+z.k]).length}}
const p10=(price,g,p)=>g*p/100/price*10;
/* úlovek: najde nejbližší večeři, kam se maso hodí, a řekne, co zamrazit */
function addCatch(c){
 const id='c-'+Date.now().toString(36);saveCatch({id,...c});
 const W=week();if(!W)return{id,t:'Uloženo. Až sestavíš týden, začnu tímhle.'};
 const P=S.meal.pick.map(p=>({...p}));let rest=c.g;const on=[];
 for(let i=0;i<7&&rest>=150;i++){const d=addD(S.meal.start,i);if(d<today()||(!c.froz&&d>c.exp)||P[i].c)continue;
  const cur=DIN.find(r=>r.id===P[i].r),r=cur.m.includes(c.k)?cur:DIN.find(r=>r.m.includes(c.k)&&!P.some((p,j)=>j!==i&&p.r===r.id))||DIN.find(r=>r.m.includes(c.k));
  P[i]={r:r.id,m:c.k,c:id};on.push(d);rest-=300}
 if(on.length)setMeal({pick:P});
 const w=week(),l=Math.max(0,Math.round((w.left[id]||0)/10)*10);
 return{id,l,t:on.length?'Jídelníček upraven: '+on.map(d=>d===today()?'dnes':d===addD(today(),1)?'zítra':dS(d)).join(' a ')+'.'+(l>=100?' Zbylých '+l+' g zamraz nejpozději '+(c.exp===today()?'dnes':dS(c.exp))+'.':''):'Do data spotřeby se do plánu nevejde. Zamraz to '+(c.exp===today()?'ještě dnes':'do '+dS(c.exp))+' a zařadím to dál.'}}
function freeze(id){const c=S.catches.find(z=>z.id===id);if(!c)return;saveCatch({...c,froz:1});const W=week();if(!W)return;const P=S.meal.pick.map(p=>({...p}));let rest=W.left[id]??c.g;for(let i=0;i<7&&rest>=150;i++){const d=addD(S.meal.start,i);if(d<=today()||P[i].c)continue;const r=DIN.find(r=>r.id===P[i].r);if(r.m.includes(c.k)){P[i]={...P[i],m:c.k,c:id};rest-=300}}setMeal({pick:P})}
function swapDin(i){const P=S.meal.pick.map(p=>({...p})),cur=DIN.findIndex(r=>r.id===P[i].r);for(let n=1;n<=DIN.length;n++){const r=DIN[(cur+n)%DIN.length];if(P.some((p,j)=>j!==i&&p.r===r.id))continue;P[i]={r:r.id,m:r.m.find(m=>deal(m))||r.m[0],c:null};break}setMeal({pick:P})}
