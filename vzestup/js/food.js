/* Jídelníček, nákupní seznam, úlovky ze slevového regálu, leták */
const AISLE={maso:'Maso a ryby',chl:'Mléčné a chlazené',mraz:'Mražené',zel:'Brambory a batáty',pec:'Tortilly a chléb',suche:'Trvanlivé',vilgain:'Mimo Lidl',jine:'Ostatní'};
const aisleOrd=()=>[...new Set([...(S.settings.aisles||[]),...Object.keys(AISLE)])].filter(a=>AISLE[a]);
/* m = na 100 g: kcal, bílkoviny, sacharidy, tuky · kg = obvyklá cena za kilo, hrubý odhad pro posouzení slevy */
const MEAT={kure:{n:'Kuřecí prsa',s:'Kuřecí',m:[108,23,0,1.6],kg:190},kruti:{n:'Krůtí prsa',s:'Krůtí',m:[110,24,0,1.5],kg:230},hovezi:{n:'Hovězí zadní',s:'Hovězí',m:[130,22,0,4.5],kg:330},mlete:{n:'Mleté hovězí',s:'Mleté',m:[200,19,0,14],kg:220},vepr:{n:'Vepřová kýta nebo panenka',s:'Vepřové',m:[130,21.5,0,5],kg:170},ryba:{n:'Treska nebo tilapie',s:'Bílá ryba',m:[82,18.5,0,.8],kg:300},losos:{n:'Losos',s:'Losos',m:[205,20,0,14],kg:480}};
/* pk = balení v g · ks = hmotnost kusu · ovoce a zelenina jen mražená, čerstvé jsou jen přílohy */
const ING={
brambory:{n:'Brambory',a:'zel',m:[77,2,17,.1],pk:1000},bataty:{n:'Batáty',a:'zel',m:[86,1.6,20,.1]},
chleb:{n:'Proteinový chléb',a:'pec',m:[250,22,10,11],pk:250},tortilla:{n:'Tortilly',a:'pec',m:[300,8,50,7],ks:62,pkks:6},
ryze:{n:'Vilgain minutková rýže',a:'vilgain',m:[150,3.5,30,1.7],pk:250},
vlocky:{n:'Ovesné vločky',a:'suche',m:[372,13.5,59,7],pk:500},testoviny:{n:'Těstoviny',a:'suche',m:[355,12,71,1.5],pk:500},passata:{n:'Passata',a:'suche',m:[35,1.5,6,.2],pk:500},fazole:{n:'Fazole v plechovce',a:'suche',m:[100,7,15,.6],pk:240},olej:{n:'Olivový olej',a:'suche',m:[884,0,0,100],pk:460,doma:1},majo:{n:'Chilli majonéza',a:'suche',m:[330,1,8,33],pk:250,doma:1},orechy:{n:'Ořechy',a:'suche',m:[610,18,14,52],pk:200},cokolada:{n:'Hořká čokoláda 70 %',a:'suche',m:[580,8.5,32,44],pk:100},
gnocchi:{n:'Gnocchi',a:'chl',m:[155,4,33,.5],pk:500},vejce:{n:'Vejce',a:'chl',m:[143,12.6,.7,9.5],ks:55,pkks:10},tvaroh:{n:'Polotučný tvaroh',a:'chl',m:[113,12,4,4.6],pk:250},skyr:{n:'Skyr bílý',a:'chl',m:[62,11,4,.2],pk:400},jogurt:{n:'Řecký jogurt 0 %',a:'chl',m:[57,10,4,.1],pk:400},cottage:{n:'Cottage',a:'chl',m:[98,11,3,4.3],pk:180},eidam:{n:'Eidam 30 %',a:'chl',m:[262,28,1,16],pk:100},mleko:{n:'Proteinové mléko',a:'chl',m:[60,8,5,1],ks:330},
brokolice:{n:'Brokolice',a:'mraz',m:[34,2.8,7,.4],pk:750},mix:{n:'Zelenina na pánev',a:'mraz',m:[45,2.5,7,.5],pk:750},mex:{n:'Mexická směs',a:'mraz',m:[75,3.5,12,1],pk:750},fazolky:{n:'Fazolové lusky',a:'mraz',m:[31,1.9,4.5,.2],pk:750},spenat:{n:'Špenát',a:'mraz',m:[25,2.9,2,.4],pk:450},boruvky:{n:'Borůvky',a:'mraz',m:[52,.7,12,.4],pk:300},maliny:{n:'Maliny',a:'mraz',m:[45,1.2,6,.6],pk:300}};
/* t = minut celkem, w = minut tvojí práce */
const DIN=[
{id:'tor',n:'Tortilly s masem',t:12,w:12,m:['kure','kruti','hovezi','mlete'],c:'tortilla',f:{mex:150,jogurt:50,majo:15},p:['Maso nakrájej a opeč na pánvi, 6 minut.','Přisyp mraženou mexickou směs, 3 minuty.','Zabal do tortilly s jogurtem a chilli majonézou.']},
{id:'ryz',n:'Maso, minutková rýže a zelenina',t:10,w:10,m:['kure','kruti','vepr','hovezi'],c:'ryze',f:{mix:200,olej:5},p:['Maso opeč na pánvi, 6 minut.','Na stejnou pánev mraženou zeleninu, 4 minuty.','Rýži dej na 2 minuty do mikrovlnky.']},
{id:'pec',n:'Maso a brambory z jednoho plechu',t:35,w:5,m:['kure','kruti','vepr'],c:'brambory',f:{fazolky:200,olej:8},p:['Brambory nakrájej a s masem a olejem dej na plech.','Peč 30 minut na 200 °C.','V půlce přisyp mražené fazolky.']},
{id:'tre',n:'Ryba, batáty a brokolice z plechu',t:30,w:5,m:['ryba','losos'],c:'bataty',f:{brokolice:200,olej:8},p:['Batáty nakrájej, s olejem na plech, 15 minut na 200 °C.','Přidej rybu a mraženou brokolici.','Peč dalších 12 minut.']},
{id:'chi',n:'Chilli z jednoho hrnce s rýží',t:20,w:8,m:['mlete','hovezi','kruti'],c:'ryze',f:{fazole:100,passata:150,mex:100},p:['Maso opeč v hrnci, 5 minut.','Přidej passatu, fazole a mexickou směs, vař 12 minut.','Rýži dej na 2 minuty do mikrovlnky.']},
{id:'gno',n:'Gnocchi s masem a špenátem',t:15,w:12,m:['kure','kruti','losos','vepr'],c:'gnocchi',f:{spenat:150,jogurt:50,olej:5},p:['Maso opeč na pánvi, 6 minut.','Přidej gnocchi a mražený špenát, 6 minut.','Mimo oheň vmíchej jogurt.']},
{id:'bol',n:'Těstoviny s mletým masem',t:20,w:8,m:['mlete','hovezi'],c:'testoviny',f:{passata:200,mix:100},p:['Dej vařit těstoviny.','Maso opeč, přidej passatu a mraženou zeleninu, 10 minut.','Smíchej.']},
{id:'que',n:'Quesadilla s masem a sýrem',t:12,w:12,m:['mlete','kure','hovezi'],c:'tortilla',f:{eidam:30,mex:100},p:['Maso opeč s mexickou směsí, 7 minut.','Dej s eidamem mezi tortilly.','Opeč nasucho z obou stran, 2 minuty.']},
{id:'bow',n:'Miska: rýže, maso a mexická směs',t:10,w:10,m:['kure','hovezi','mlete','kruti'],c:'ryze',f:{mex:200,jogurt:60,majo:10},p:['Maso opeč na pánvi, 6 minut.','Přisyp mexickou směs, 3 minuty.','Dej na ohřátou rýži, navrch jogurt s chilli majonézou.']},
{id:'los',n:'Ryba s rýží a špenátem',t:12,w:10,m:['losos','ryba'],c:'ryze',f:{spenat:200,olej:3},p:['Rybu opeč na pánvi, 4 minuty z každé strany.','Špenát ohřej vedle na pánvi.','Rýži dej na 2 minuty do mikrovlnky.']}];
const CR={tortilla:[62,186,62],ryze:[125,375,125],testoviny:[60,160,10],gnocchi:[150,450,10],brambory:[200,650,10],bataty:[200,600,10]};
const BRK=[{n:'Tvaroh s borůvkami a vločkami',f:{tvaroh:250,boruvky:100,vlocky:40}},{n:'Vejce na proteinovém chlebu',f:{vejce:165,chleb:80}},{n:'Skyr s malinami a vločkami',f:{skyr:300,maliny:100,vlocky:50}}];
const SNK=[{n:'Cottage a proteinový chléb',f:{cottage:180,chleb:40}},{n:'Skyr, ořechy a hořká čokoláda',f:{skyr:200,orechy:15,cokolada:20}},{n:'Proteinové mléko a hořká čokoláda',f:{mleko:330,cokolada:25}}];
const mac=f=>Object.entries(f).reduce((s,[k,g])=>(ING[k]||MEAT[k])?s.map((v,i)=>v+(ING[k]||MEAT[k]).m[i]*g/100):s,[0,0,0,0]);
const plus=(...a)=>a.reduce((s,x)=>s.map((v,i)=>v+x[i]),[0,0,0,0]);
const amt=(k,g)=>ING[k]?.ks?Math.round(g/ING[k].ks)+' ks':g+' g';
const OUTL=[750,45,75,28];
let LETAK={polozky:[]};
async function loadLetak(){try{const r=await fetch('data/letak.json',{cache:'no-cache'});if(r.ok){LETAK=await r.json();softRender()}}catch(e){}}
const deal=(k,d=today())=>LETAK.polozky.find(o=>o.k===k&&o.do>=d&&o.od<=addD(d,6));
/* porce: dopočítá maso a přílohu, aby jídlo trefilo kalorie i bílkoviny */
function portion(r,m,k,p){const F=mac(r.f),M=MEAT[m].m,C=ING[r.c].m,[lo,hi,st]=CR[r.c],P=p-F[1],K=k-F[0],D=M[1]*C[0]-C[1]*M[0];
 let a=clamp(Math.round((P*C[0]-C[1]*K)/D*10)*10,100,400),b=clamp(Math.round((K-M[0]*a/100)/C[0]*100/st)*st,lo,hi);
 a=clamp(Math.round((P-C[1]*b/100)/M[1]*10)*10,100,400);b=clamp(Math.round((K-M[0]*a/100)/C[0]*100/st)*st,lo,hi);a=clamp(Math.round((P-C[1]*b/100)/M[1]*10)*10,100,400);return{m:a,c:b}}
const rnd=s=>{let t=s+0x6D2B79F5;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296};
const freeCatch=()=>S.catches.filter(c=>!c.done);
/* sestavení týdne: přednost má to, co už doma leží, pak leták, pak střídání */
function buildWeek(start,seed){
 const used={},pick=[],left=Object.fromEntries(freeCatch().map(c=>[c.id,c.g]));let prev='';
 for(let i=0;i<7;i++){const d=addD(start,i);let best=null;
  DIN.forEach((r,ri)=>r.m.forEach((m,mi)=>{const c=freeCatch().find(c=>c.k===m&&left[c.id]>=150&&(c.froz||c.exp>=d));
   const sc=(c?6+(c.froz?0:2):0)+(deal(m,d)?2.5:0)-(used[r.id]||0)*7-(m===prev?2:0)-(used['m'+m]||0)*1.1-mi*.8-r.w*.06+rnd(seed*97+i*13+ri*3+mi)*2.2;
   if(!best||sc>best.sc)best={sc,r:r.id,m,c:c?.id}}));
  pick.push({r:best.r,m:best.m,c:best.c||null});used[best.r]=(used[best.r]||0)+1;used['m'+best.m]=(used['m'+best.m]||0)+1;prev=best.m;if(best.c)left[best.c]-=300}
 return pick}
function newWeek(start=today(),seed=Date.now()%99991){const clear=Object.fromEntries(Object.keys(S.meal).filter(k=>k.startsWith('c:')).map(k=>[k,null]));setMeal({...clear,start,seed,late:start===today()&&new Date().getHours()>=13?1:0,pick:buildWeek(start,seed),out:S.meal.out||[],extra:(S.meal.extra||[]).filter(x=>!S.meal['c:x-'+x])})}
function week(){
 const M=S.meal;if(!M.start||!M.pick)return null;const T=targets(),left=Object.fromEntries(freeCatch().map(c=>[c.id,c.g]));
 const sz=clamp(Math.max(T.kcal/2090,T.protein/165),.8,1.5),SC=o=>({n:o.n,f:Object.fromEntries(Object.entries(o.f).map(([k,g])=>[k,k==='vejce'?Math.max(2,Math.round(g*sz/55))*55:ING[k].ks?g:Math.round(g*sz/(g<60?5:10))*(g<60?5:10)]))});
 const D=M.pick.map((p,i)=>{const r=DIN.find(x=>x.id===p.r)||DIN[i%DIN.length],m=MEAT[p.m]?p.m:r.m[0],b=SC(BRK[(i+(M.seed||0))%3]),s=SC(SNK[(i+(M.seed||0))%3]),bm=mac(b.f),sm=mac(s.f);const q=portion(r,m,(T.kcal-bm[0]-sm[0])/2,(T.protein-bm[1]-sm[1])/2);
  return{i,d:addD(M.start,i),r,m,c:p.c,b,s,q,f:{...r.f,[r.c]:q.c},mm:plus(mac(r.f),mac({[r.c]:q.c}),mac({[m]:q.m}))}});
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
 return{it,by:aisleOrd().map(a=>({a,n:AISLE[a],it:it.filter(z=>z.a===a)})).filter(z=>z.it.length),meatG:Object.values(meat).reduce((a,b)=>a+b,0),done:it.filter(z=>S.meal['c:'+z.k]).length}}
/* úlovek: najde nejbližší večeři, kam se maso hodí, a řekne, co zamrazit */
function addCatch(c){
 const id='c-'+Date.now().toString(36);saveCatch({id,...c});
 const W=week();if(!W)return{id,t:'Uloženo. Až sestavíš týden, začnu tímhle.'};
 const P=S.meal.pick.map(p=>({...p}));let rest=c.g;const on=[];
 for(let i=0;i<7&&rest>=150;i++){const d=addD(S.meal.start,i);if(d<today()||(!c.froz&&d>c.exp)||P[i].c)continue;
  const cur=DIN.find(r=>r.id===P[i].r)||DIN[0],r=cur.m.includes(c.k)?cur:DIN.find(r=>r.m.includes(c.k)&&!P.some((p,j)=>j!==i&&p.r===r.id))||DIN.find(r=>r.m.includes(c.k));
  P[i]={r:r.id,m:c.k,c:id};on.push(d);rest-=300}
 if(on.length)setMeal({pick:P});
 const w=week(),l=Math.max(0,Math.round((w.left[id]||0)/10)*10);
 return{id,l,t:on.length?'Jídelníček upraven: '+on.map(d=>d===today()?'dnes':d===addD(today(),1)?'zítra':dS(d)).join(' a ')+'.'+(l>=100?' Zbylých '+l+' g zamraz nejpozději '+(c.exp===today()?'dnes':dS(c.exp))+'.':''):'Do data spotřeby se do plánu nevejde. Zamraz to '+(c.exp===today()?'ještě dnes':'do '+dS(c.exp))+' a zařadím to dál.'}}
function freeze(id){const c=S.catches.find(z=>z.id===id);if(!c)return;saveCatch({...c,froz:1});const W=week();if(!W)return;const P=S.meal.pick.map(p=>({...p}));let rest=W.left[id]??c.g;for(let i=0;i<7&&rest>=150;i++){const d=addD(S.meal.start,i);if(d<=today()||P[i].c)continue;const r=DIN.find(r=>r.id===P[i].r);if(r?.m.includes(c.k)){P[i]={...P[i],m:c.k,c:id};rest-=300}}setMeal({pick:P})}
function swapDin(i){const P=S.meal.pick.map(p=>({...p})),cur=DIN.findIndex(r=>r.id===P[i].r);for(let n=1;n<=DIN.length;n++){const r=DIN[(cur+n)%DIN.length];if(P.some((p,j)=>j!==i&&p.r===r.id))continue;P[i]={r:r.id,m:r.m.find(m=>deal(m))||r.m[0],c:null};break}setMeal({pick:P})}
