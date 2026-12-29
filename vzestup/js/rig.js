/* Postavička a cviky: převzato z appky Rovně, doplněno o mobilitu kyčlí, kotníků a ramen. */
const RD=Math.PI/180;
const dv=(a,l)=>[l*Math.sin(a*RD),-l*Math.cos(a*RD)];
const ad=(p,q)=>[p[0]+q[0],p[1]+q[1]];
const lp=(p,q,u)=>[p[0]+(q[0]-p[0])*u,p[1]+(q[1]-p[1])*u];
const ease=u=>u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2;

/* ---------- pózy ---------- */
const STAND={v:'s',x:150,y:172,t1:0,t2:0,nk:0,f:90,lf:[155,268],rf:[147,268],lhr:[4,64],rhr:[-3,64],fd:90};
const FRONT={v:'f',x:150,y:172,t1:0,t2:0,nk:0,f:90,lf:[139,268],rf:[161,268],lh:[122,175],rh:[178,175]};
const SEAT={v:'s',x:122,y:212,t1:0,t2:0,nk:0,f:90,lf:[172,266],rf:[166,266],lh:[150,206],rh:[146,206],fd:90};
const SUP={v:'s',x:95,y:258,t1:90,t2:90,nk:90,f:0,lh:[92,264],rh:[96,264],lf:[50,266],rf:[55,266],fd:270,b:{ll:1,rl:1}};
const PRONE={v:'s',x:110,y:258,t1:90,t2:88,nk:90,f:180,lh:[236,264],rh:[232,264],lf:[14,266],rf:[18,266],fd:180};
const QUAD={v:'s',x:100,y:218,t1:76,t2:76,nk:76,f:150,lh:[161,267],rh:[157,267],lf:[52,268],rf:[56,268],fd:270};
const TUCK=[[{t2:8,nk:30,f:90},900,800],[{t2:0,nk:-4,f:97},2600,800]];

const EX={
hero:{n:'Z hrbení rovně',base:STAND,pr:['plumb'],k:[[{t1:-6,t2:22,nk:38,f:96,lhr:[14,60],rhr:[10,60]},1400,1600],[{},2400,1600]]},
chin:{n:'Zasunutí brady (chin tuck)',a:'krk',d:'10× · drž 3 s',s:40,tg:'neck',base:STAND,k:TUCK,c:['Stůj rovně, pohled vpřed.','Zasuň bradu rovně dozadu, jako bys dělal dvojitou bradu. Hlavu nekývej dolů.','Drž 3 s, ucítíš tah na zátylku a práci vpředu na krku. Povol a opakuj.'],e:'Bradu netlač k hrudníku. Hlava jede dozadu po vodorovné čáře, ucho nad rameno.'},
chinSeat:{n:'Chin tuck vsedě',a:'krk',d:'10× · drž 3 s',s:40,tg:'neck',base:SEAT,pr:['chair'],k:TUCK,c:['Sedni zpříma, zadek až u opěradla.','Zasuň bradu dozadu, temeno táhni ke stropu.','Drž 3 s a povol. Nenápadné, jde to i na poradě.'],e:'Nezakláněj hlavu a nezvedej ramena.'},
dnf:{n:'Chin tuck vleže s nadzvednutím',a:'krk',d:'8× · drž 5–10 s',s:60,tg:'neck',bk:1,base:SUP,k:[[{},1000,700],[{nk:68,f:-28},3200,700]],c:['Lehni na záda, kolena pokrčená.','Nejdřív zasuň bradu, pak hlavu nadzvedni o 1–2 cm nad podložku.','Drž 5–10 s, dýchej, pomalu polož. Posiluje hluboké flexory krku, které při předsunuté hlavě ochabují.'],e:'Když se brada vysune dopředu nebo se ti klepe krk, zkrať výdrž.'},
trap:{n:'Protažení trapézu',a:'krk',d:'30 s na stranu',s:30,sd:2,tg:'trap',base:{...FRONT,b:{ra:1}},k:[[{},700,1100],[{nk:28,rh:[152,78],lh:[116,190]},3500,1100]],c:['Stůj nebo sedni rovně.','Ukloň hlavu uchem k rameni, ruka jen lehce dotáhne.','Druhou ruku natáhni k zemi, rameno tlač dolů.'],e:'Netahej rukou silou a nekruť hlavou. Tah má být příjemný, po straně krku.'},
pec:{n:'Prsní svaly ve dveřích',a:'zada',d:'30–40 s na stranu',s:40,sd:2,tg:'chest',pr:['door'],base:{...STAND,lh:[120,72],b:{la:-1}},k:[[{x:150,t1:2,t2:4},800,1300],[{x:164,t1:6,t2:14,lf:[172,268]},3200,1300]],c:['Předloktí opři o zárubeň, loket zhruba v úrovni ramene.','Udělej krok vpřed, dokud neucítíš tah přes prsa.','Ramena drž dole od uší, dýchej.'],e:'Neprohýbej se v bedrech. Píchání v přední části ramene znamená, že jsi moc daleko.'},
angel:{n:'Anděl u zdi',a:'zada',d:'10 pomalých opakování',s:60,tg:'upback',pr:['wall'],base:{...FRONT,b:{la:-1,ra:1}},k:[[{lh:[106,96],rh:[194,96]},500,1500],[{lh:[100,24],rh:[200,24]},500,1500]],c:['Hýždě, lopatky a zátylek u zdi, žebra stáhni dolů.','Paže ve tvaru W, lokty a hřbety rukou u zdi.','Pomalu vysuň paže do Y a zpět, jen tak vysoko, aby zůstaly u zdi.'],e:'Když se odlepí bedra nebo zápěstí, zkrať rozsah. Kvalita je víc než výška.'},
thor:{n:'Záklon přes opěradlo',a:'zada',d:'8× · drž 2–3 s',s:45,tg:'tspine',pr:['chair'],base:{...SEAT,lh:'head',rh:'head'},k:[[{t2:2,nk:4,f:92},900,1400],[{t2:-30,nk:-28,f:52},2200,1400]],c:['Sedni až dozadu, hrana opěradla končí pod lopatkami.','Ruce za hlavu, lokty míří vpřed.','S výdechem se zakloň přes hranu, drž a vrať se.'],e:'Pohyb je v hrudní páteři. Bedra a pánev zůstávají na místě.'},
scap:{n:'Stažení lopatek',a:'zada',d:'12× · drž 2 s',s:40,tg:'upback',pr:['chair'],base:SEAT,k:[[{lh:[176,150],rh:[172,152]},700,900],[{lh:[118,178],rh:[114,180]},1800,900]],c:['Natáhni paže před sebe.','Přitáhni lokty dozadu, lopatky k sobě a dolů do zadních kapes.','Drž 2 s, vrať se.'],e:'Nekrč ramena k uším a nevystrkuj bradu.'},
proneY:{n:'Y zdvih vleže',a:'zada',d:'10× · drž 2 s',s:50,tg:'upback',base:PRONE,k:[[{},900,800],[{t2:84,nk:86,f:176,lh:[232,236],rh:[228,238]},2200,800]],c:['Lehni na břicho, paže nad hlavou do tvaru Y, palce nahoru.','Lopatky stáhni dolů a k sobě, paže zvedni pár centimetrů.','Čelo zůstává nad podložkou, krk prodloužený.'],e:'Hlavu nezakláněj. Výška zdvihu nehraje roli, rozhodují lopatky.'},
cat:{n:'Kočka–kráva',a:'zada',d:'8–10 pomalých cyklů',s:60,tg:'tspine',base:QUAD,k:[[{t1:66,t2:92,nk:125,f:205},1300,1700],[{t1:92,t2:62,nk:52,f:95},1300,1700]],c:['Dlaně pod rameny, kolena pod kyčlemi.','S výdechem zakulat páteř obratel po obratli, brada k hrudníku.','S nádechem prohni, hrudník vpřed, pohled mírně nahoru.'],e:'Nedělej pohyb jen krkem a bedry. Snaž se rozhýbat hlavně střed zad.'},
hip:{n:'Flexory kyčle v kleku',a:'kycle',d:'30–40 s na stranu',s:40,sd:2,tg:'hipflex',base:{...STAND,x:140,y:220,lf:[192,268],rf:[78,268],lhr:[5,56],rhr:[2,56],fdr:180},k:[[{},800,1500],[{x:150,y:224,t1:-6,t2:-2},3500,1500]],c:['Zadní koleno na zemi, přední nad kotníkem.','Podsaď pánev a stáhni hýždi zadní nohy.','Posuň se mírně vpřed, tah cítíš vpředu na kyčli zadní nohy.'],e:'Prohnutí v bedrech znamená, že tah jde do zad, ne do kyčle. Sezení tyhle svaly zkracuje a tahá pánev do předklonu.'},
bridge:{n:'Hýžďový most',a:'kycle',d:'12× · drž 2 s',s:60,tg:'glute',bk:1,base:{...SUP,lf:[52,266],rf:[57,266]},k:[[{},800,1000],[{x:100,y:222,t1:123,t2:123},2200,1000]],c:['Lehni na záda, chodidla na šířku pánve.','Vytlač pánev přes paty nahoru a stiskni hýždě.','Nahoře rovná čára kolena–ramena, drž 2 s.'],e:'Nepřeprohýbej bedra. Když to cítíš v zadních stehnech, dej chodidla blíž k zadku.'},
hang:{n:'Vis na hrazdě',a:'zada',d:'20–45 s',s:30,tg:'spine',pr:['bar'],base:{v:'f',x:150,y:158,t1:0,t2:0,nk:0,f:90,lh:[128,26],rh:[172,26],lfr:[-2,96],rfr:[2,96],b:{la:1,ra:-1}},k:[[{y:158},2800,900],[{y:154},1600,900]],c:['Nadhmat na šířku ramen.','Nejdřív pasivní vis, celé tělo volně.','Pak jemně stáhni lopatky dolů, lokty zůstávají rovné. Dýchej do břicha.'],e:'Když bolí rameno, nech špičky na zemi a ulev si. Odlehčení páteře je dočasné, nečekej trvalé centimetry.'},
sphinx:{n:'Sfinga',a:'zada',d:'60 s, nebo 10× 5 s',s:60,tg:'lowback',base:{...PRONE,lh:[190,266],rh:[186,266]},k:[[{},1000,1400],[{t1:88,t2:36,nk:30,f:100},3500,1400]],c:['Lehni na břicho.','Vzepři se na předloktí, lokty pod rameny.','Pánev zůstává na zemi, hýždě povol, dýchej.'],e:'Ramena nevytahuj k uším. Jako protiváha celodennímu sezení v předklonu.'},
child:{n:'Dětská pozice',a:'zada',d:'45–60 s',s:60,tg:'lowback',base:{v:'s',x:104,y:237,t1:8,t2:4,nk:0,f:90,lh:[150,250],rh:[146,250],lf:[97,268],rf:[101,268],fd:270},k:[[{},1000,2000],[{t1:105,t2:105,nk:100,f:180,lh:[228,266],rh:[224,266]},4000,2000]],c:['Klekni a sedni na paty, kolena mírně od sebe.','Předkloň se a natáhni paže daleko před sebe.','Dýchej do spodních žeber a zad, s každým výdechem povol víc.'],e:'Když tě tlačí kolena, dej si pod ně složenou deku.'},
ham:{n:'Zadní stehna vleže',a:'kycle',d:'30–40 s na stranu',s:40,sd:2,tg:'ham',bk:1,base:{...SUP,rf:[8,264],lf:[44,170],lh:'lfoot',rh:'lfoot',strap:1,fd:0,fdl:80},k:[[{},1000,1500],[{lf:[92,160]},3200,1500]],c:['Lehni, přes chodidlo přehoď ručník nebo gumu.','Zvedej natáženou nohu, dokud neucítíš tah vzadu na stehně.','Druhá noha leží, pánev se netočí.'],e:'Pálení nebo brnění pod kolenem je nerv, ne sval. Uber.'},
squat:{n:'Hluboký dřep s výdrží',a:'kycle',d:'2× 30 s',s:60,tg:'hipflex',base:{...STAND,lf:[158,268],rf:[150,268],lhr:[52,20],rhr:[48,22]},k:[[{},700,1500],[{x:118,y:236,t1:38,t2:26,nk:12,f:90,lhr:[52,2],rhr:[48,4]},3600,1500]],c:['Chodidla na šířku ramen, špičky mírně ven.','Sedni si mezi paty co nejníž, hrudník drž nahoře.','Dýchej do břicha a lokty jemně tlač kolena od sebe.'],e:'Když se zvedají paty, dej pod ně kotouč nebo se přidrž zárubně. Nízko a rovně je víc než nejníž.'},
ankle:{n:'Kotník: kolenem ke zdi',a:'kycle',d:'10× na stranu, drž 3 s',s:40,sd:2,tg:'ham',pr:['wallR'],base:{...STAND,x:132,y:196,t1:4,t2:4,lf:[182,268],rf:[92,268],lh:[214,126],rh:[214,132]},k:[[{},700,1200],[{x:152,y:200,t1:6,t2:6},2600,1200]],c:['Postav se čelem ke zdi, přední chodidlo pár centimetrů od ní.','Tlač koleno dopředu nad malíček, až se dotkne zdi.','Pata zůstává celou dobu na zemi. Když to jde lehce, posuň chodidlo dál.'],e:'Zvednutá pata znamená, že jsi moc daleko. Koleno nepouštěj dovnitř.'},
lats:{n:'Široké svaly zádové v předklonu',a:'zada',d:'40 s',s:40,tg:'upback',pr:['table'],base:{...STAND,x:104,y:176,t1:70,t2:74,nk:70,f:150,lf:[108,268],rf:[102,268],lh:[214,140],rh:[210,140]},k:[[{},800,1500],[{x:98,y:178,t1:82,t2:98,nk:104,f:185},3200,1500]],c:['Ruce polož na stůl nebo hranu lavičky, ustup dozadu.','Zadek tlač dozadu, hrudník nech klesat mezi paže.','S výdechem povol podpaží. Lokty zůstávají natažené.'],e:'Tah má být po stranách zad a v podpaží, ne v bedrech. Žebra drž stažená.'},
butterfly:{n:'Motýlek vsedě',a:'kycle',d:'60 s',s:60,tg:'pelvic',base:{v:'f',x:150,y:252,t1:0,t2:0,nk:0,f:90,lf:[143,264],rf:[157,264],lh:[141,256],rh:[159,256],b:{ll:-1,rl:1}},k:[[{},1000,1600],[{y:254,nk:0},3200,1600]],c:['Sedni zpříma, chodidla k sobě, paty blízko k tělu.','Kolena nech klesat k zemi vlastní vahou.','Páteř drž dlouhou, dýchej do pánve.'],e:'Netlač kolena rukama. Když se kulatí záda, sedni si na polštář.'},
fold:{n:'Předklon vsedě',a:'kycle',d:'60 s',s:60,tg:'ham',base:{v:'s',x:92,y:260,t1:4,t2:4,nk:0,f:90,lf:[190,264],rf:[186,266],lh:[140,250],rh:[136,250],fd:10},k:[[{},900,1800],[{t1:40,t2:56,nk:54,f:130,lh:[176,254],rh:[172,254]},3600,1800]],c:['Sedni s nataženýma nohama, špičky ke stropu.','Předkláněj se z kyčlí, ne z beder.','S každým výdechem povol o kousek víc.'],e:'Kulatá záda nejsou větší rozsah. Pokrč kolena a jdi z kyčlí.'},
kegelSlow:{n:'Kegel: pomalé výdrže',a:'pd',d:'10× 5 s stáhnout, 5 s povolit',s:100,tg:'pelvic',pr:['chair'],base:SEAT,cyc:[5000,5000],lab:['Stáhni a zvedni','Povol úplně'],c:['Stáhni svaly, jako bys zastavoval močení a zároveň zadržoval plyn.','Táhni je nahoru a dovnitř. Hýždě, břicho a stehna zůstávají volné.','Dýchej normálně. Úplné povolení je stejně důležité jako stah.'],e:'Nezadržuj dech a netlač dolů. Jestli nevíš, jestli to děláš správně, zkus to vleže.'},
kegelFast:{n:'Kegel: rychlé stahy',a:'pd',d:'15× 1 s / 1 s',s:30,tg:'pelvic',pr:['chair'],base:SEAT,cyc:[1000,1000],lab:['Stáhni','Povol'],c:['Krátký silný stah na 1 s.','Okamžitě a úplně povol.','Rytmus drž podle pípnutí a nápisu.'],e:'Rychlost bez povolení mezi stahy nemá smysl.'},
kegelRev:{n:'Reverse Kegel',a:'pd',d:'6× 5 s / 5 s',s:60,tg:'pelvic',pr:['chair'],base:SEAT,cyc:[5000,5000],rev:1,lab:['Nádech, povol dolů','Výdech, zpět do klidu'],c:['S nádechem do břicha nech pánevní dno klesnout a rozšířit se.','Pocit jako na začátku močení, bez tlačení.','S výdechem se vrať do klidu, bez stahu.'],e:'Nic netlač silou. Jde o uvolnění, ne o zatlačení.'}
};
const AREAS=[['all','Vše'],['krk','Krk'],['zada','Hrudník a záda'],['kycle','Kyčle'],['pd','Pánevní dno']];
const R=[
{id:'desk',n:'Pauza u stolu',w:'2–3× za pracovní den, vsedě u stolu.',it:[['chinSeat',40],['scap',40],['thor',45],['trap',30,2],['kegelFast',30]]},
{id:'morn',n:'Ranní srovnání',w:'Ráno na podložce, než začneš sedět.',it:[['cat',60],['dnf',60],['angel',60],['proneY',50],['bridge',60],['hip',40,2],['chin',40]]},
{id:'eve',n:'Večerní uvolnění',w:'Večer nebo po tréninku. Vis jen když máš hrazdu.',it:[['pec',40,2],['sphinx',60],['child',60],['ham',40,2],['hip',40,2],['hang',30]]},
{id:'pd',n:'Pánevní dno',w:'Denně. Vsedě v práci to nikdo nepozná.',it:[['kegelSlow',100],['kegelFast',30],['kegelRev',60],['kegelSlow',100]]}
];
R.splice(3,0,{id:'hips',n:'Kyčle a kotníky',w:'V den volna nebo před nohama. Hlubší dřep a volnější bedra.',it:[['ankle',40,2],['squat',60],['hip',40,2],['butterfly',60],['fold',60],['child',45]]},{id:'shoulders',n:'Ramena a hrudní páteř',w:'Po vršku. Vrací rozsah nad hlavou po tlacích.',it:[['cat',60],['lats',40],['pec',40,2],['angel',60],['thor',45]]});
const REST=6,PREP=5;

/* ---------- rig ---------- */
const BEND={s:{la:1,ra:1,ll:-1,rl:-1},f:{la:1,ra:-1,ll:1,rl:-1}};
for(const id in EX){const e=EX[id];e.id=id;e.bd={...BEND[e.base.v],...(e.base.b||{})};e.bk=e.bk||-1;e.F=(e.k||[[{},1000,0]]).map(([p,h,m])=>({p:{...e.base,...p},h,m}));e.T=e.F.reduce((s,f)=>s+f.h+f.m,0);e.sd=e.sd||1}
function mix(a,b,u){const o={...b};for(const k in a){const x=a[k],y=b[k];if(typeof x==='number'&&typeof y==='number')o[k]=x+(y-x)*u;else if(Array.isArray(x)&&Array.isArray(y))o[k]=[x[0]+(y[0]-x[0])*u,x[1]+(y[1]-x[1])*u];else o[k]=u<.5?x:y}return o}
function poseAt(e,t){const F=e.F;if(F.length<2||!e.T)return F[0].p;t=((t%e.T)+e.T)%e.T;for(let i=0;i<F.length;i++){const f=F[i];if(t<f.h)return f.p;t-=f.h;if(t<f.m)return mix(f.p,F[(i+1)%F.length].p,ease(t/f.m));t-=f.m}return F[0].p}
function ik(A,T,l1,l2,bd){const dx=T[0]-A[0],dy=T[1]-A[1],d0=Math.hypot(dx,dy)||.001;const d=Math.min(Math.max(d0,Math.abs(l1-l2)+.5),l1+l2-.3);const ux=dx/d0,uy=dy/d0,Tp=[A[0]+ux*d,A[1]+uy*d];const b=Math.atan2(ux,-uy);const c=Math.acos(Math.max(-1,Math.min(1,(l1*l1+d*d-l2*l2)/(2*l1*d))));const a=b+bd*c;const E=[A[0]+l1*Math.sin(a),A[1]-l1*Math.cos(a)];const ex=Tp[0]-E[0],ey=Tp[1]-E[1],n=Math.hypot(ex,ey)||1;return[E,[E[0]+ex/n*l2,E[1]+ey/n*l2]]}
function solve(p,bd){const F=p.v==='f';const P=[p.x,p.y],M=ad(P,dv(p.t1,30)),S=ad(M,dv(p.t2,32)),N=ad(S,dv(p.nk,16)),H=ad(N,dv(p.nk,14));
 const so=F?dv(p.t2+90,20):[0,0],ho=F?dv(p.t1+90,11):[0,0];
 const sL=[S[0]-so[0],S[1]-so[1]],sR=ad(S,so),hL=[P[0]-ho[0],P[1]-ho[1]],hR=ad(P,ho);
 const ft=(a,r,h)=>Array.isArray(a)?a:ad(h,r);
 const [kL,aL]=ik(hL,ft(p.lf,p.lfr,hL),50,48,bd.ll),[kR,aR]=ik(hR,ft(p.rf,p.rfr,hR),50,48,bd.rl);
 const sp=(v,r,s)=>v==='head'?ad(H,dv(p.f+180,13)):v==='lfoot'?aL:Array.isArray(v)?v:ad(s,r);
 const [eL,wL]=ik(sL,sp(p.lh,p.lhr,sL),34,32,bd.la),[eR,wR]=ik(sR,sp(p.rh,p.rhr,sR),34,32,bd.ra);
 return{P,M,S,N,H,sL,sR,hL,hR,kL,aL,kR,aR,eL,wL,eR,wR}}
function tgt(id,q,p,bk){const bb=a=>dv(a+bk*90,6),ff=a=>dv(a-bk*90,7);
 switch(id){case'neck':return lp(q.S,q.N,.6);case'trap':return ad(lp(q.sL,q.N,.5),[0,2]);case'chest':return ad(lp(q.M,q.S,.7),ff(p.t2));case'upback':return ad(lp(q.M,q.S,.8),bb(p.t2));case'tspine':return ad(lp(q.M,q.S,.35),bb(p.t2));case'lowback':return ad(lp(q.P,q.M,.5),bb(p.t1));case'spine':return lp(q.P,q.S,.5);case'hipflex':return ad(q.P,ff(p.t1));case'glute':return ad(q.P,bb(p.t1));case'ham':return lp(q.hL,q.kL,.5);case'pelvic':return ad(q.P,[2,7])}return null}
function kv(e,t){const[on,off]=e.cyc,c=((t%(on+off))+(on+off))%(on+off),r=350;const v=c<on?Math.min(1,c/r):Math.max(0,1-(c-on)/r);return e.rev?-v:v}

/* ---------- 3D postava: kapsle a koule promítané do plátna, otáčí se kolem svislé osy ---------- */
const hx=h=>{h=(h||'').trim().replace('#','');if(h.length===3)h=[...h].map(c=>c+c).join('');const n=parseInt(h||'f1f7f2',16);return[n>>16&255,n>>8&255,n&255]};
const mxc=(a,b,u)=>`rgb(${a.map((v,i)=>Math.round(v+(b[i]-v)*u)).join()})`;
const v3l=(a,b,u)=>[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u];
const v3a=(a,b,s=1)=>[a[0]+b[0]*s,a[1]+b[1]*s,a[2]+b[2]*s];
const v3s=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const v3n=a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]};
const v3x=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const v3d=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const SW=21,HW=10.5,TZ={ham:-HW,trap:-11};
function skel(e,p,mir){
 const q=solve(p,e.bd),F=p.v==='f',g=mir?-1:1,P3=(c,z)=>F?[0,274-c[1],(c[0]-150)*g]:[c[0]-150,274-c[1],z*g],J={q,F};
 for(const k of['P','M','S','N','H'])J[k]=P3(q[k],0);
 const hz=(v,z)=>v==='head'?z*.42:v==='lfoot'?-HW+z*.15:z;
 J.sL=P3(q.sL,-SW);J.sR=P3(q.sR,SW);J.hL=P3(q.hL,-HW);J.hR=P3(q.hR,HW);
 J.eL=P3(q.eL,hz(p.lh,-SW-4));J.wL=P3(q.wL,hz(p.lh,-SW-2));J.eR=P3(q.eR,hz(p.rh,SW+4));J.wR=P3(q.wR,hz(p.rh,SW+2));
 J.kL=P3(q.kL,-HW-1.5);J.aL=P3(q.aL,-HW);J.kR=P3(q.kR,HW+1.5);J.aR=P3(q.aR,HW);
 const fd=a=>F?[1,0,0]:[Math.sin(a*RD),Math.cos(a*RD),0];
 J.nose=fd(p.f);J.fL=fd(p.fdl??p.fd??90);J.fR=fd(p.fdr??p.fd??90);
 if(e.tg){const c=tgt(e.tg,q,p,e.bk);J.tg=c&&P3(c,TZ[e.tg]||0)}
 return J}
function bodyShapes(J){
 const S=[],cap=(g,a,ra,b,rb)=>S.push({g,a,ra,b,rb}),sph=(g,a,r)=>S.push({g,a,ra:r});
 const lat=v3n(v3s(J.sR,J.sL)),hl=v3n(v3s(J.hR,J.hL)),up=v3n(v3s(J.S,J.M));let fw=v3n(v3x(lat,up));if(v3d(fw,J.nose)<0)fw=fw.map(v=>-v);
 const c1=v3l(J.M,J.S,.7),hu=v3n(v3s(J.H,J.N));
 cap('t',v3a(J.P,hl,-6),10.5,v3a(J.P,hl,6),10.5);sph('t',v3a(v3a(J.P,hl,-7),fw,-5),10);sph('t',v3a(v3a(J.P,hl,7),fw,-5),10);
 cap('t',J.P,9.8,J.M,9.2);cap('t',J.M,9,c1,11);
 for(const s of[-1,1]){cap('t',v3a(J.M,lat,4*s),9,v3a(c1,lat,11.5*s),12.2);sph('t',v3a(v3a(c1,lat,8*s),fw,5.5),9.6);cap('t',v3l(J.S,J.N,.55),6,v3a(J.S,lat,13*s),6.6)}
 cap('t',J.sL,8,J.sR,8);cap('t',J.S,6.2,J.N,5.6);
 sph('h',J.H,12.6);sph('h',v3a(v3a(J.H,J.nose,4.6),hu,-4.2),8.4);
 for(const[g,s,e,w]of[['aL',J.sL,J.eL,J.wL],['aR',J.sR,J.eR,J.wR]]){sph(g,s,10);cap(g,s,7.7,e,5.5);sph(g,v3l(s,e,.47),8.1);cap(g,e,5.9,w,3.9);sph(g,v3l(e,w,.3),6.4);sph(g,v3a(w,v3n(v3s(w,e)),4),4.7)}
 for(const[g,h,k,a,f]of[['lL',J.hL,J.kL,J.aL,J.fL],['lR',J.hR,J.kR,J.aR,J.fR]]){cap(g,h,12.6,k,7.9);sph(g,v3l(h,k,.4),13.2);cap(g,k,7.7,a,4.5);sph(g,v3l(k,a,.32),8.4);cap(g,a,4.7,v3a(a,f,12),3.4)}
 return S}
/* rekvizity: úsečky [a,b,šířka] a plochy [body] */
const PROPS={
 chair:{l:[[[-52,0,-19],[-52,108,-19],4],[[-52,0,19],[-52,108,19],4],[[6,0,-19],[6,52,-19],4],[[6,0,19],[6,52,19],4]],q:[[[-52,53,-20],[6,53,-20],[6,53,20],[-52,53,20]],[[-52,70,-19],[-52,108,-19],[-52,108,19],[-52,70,19]]]},
 wall:{q:[[[-14,0,-92],[-14,262,-92],[-14,262,92],[-14,0,92]]],w:1},
 wallR:{q:[[[70,0,-70],[70,262,-70],[70,262,70],[70,0,70]]],w:1},
 door:{l:[[[-34,0,-25],[-34,248,-25],7]]},
 bar:{l:[[[0,250,-66],[0,250,66],5],[[0,250,-58],[0,270,-58],3],[[0,250,58],[0,270,58],3]]},
 table:{l:[[[52,0,-26],[52,126,-26],4],[[52,0,26],[52,126,26],4],[[120,0,-26],[120,126,-26],4],[[120,0,26],[120,126,26],4]],q:[[[46,128,-30],[126,128,-30],[126,128,30],[46,128,30]]]},
 plumb:{l:[[[0,0,0],[0,258,0],1.5]],d:1}};
class Fig{
 constructor(host,id,mir){const e=this.ex=EX[id],c=this.c=document.createElement('canvas');c.setAttribute('role','img');c.setAttribute('aria-label',e.n);c.style.cssText='display:block;width:100%;height:100%';host.replaceChildren(c);this.x=c.getContext('2d');this.mir=mir;
  const cs=getComputedStyle(host);this.fig=hx(cs.getPropertyValue('--fig'));this.bg=hx(cs.getPropertyValue('--bg0')||'#0a3a41');this.prop=hx(cs.getPropertyValue('--prop')||'#2f6e74');this.y0=e.base.v==='f'?-1.22:.42;let R=60,T=120;for(const f of e.F){const J=skel(e,f.p,mir);for(const k of['H','wL','wR','aL','aR','eL','eR','kL','kR','P','S']){R=Math.max(R,Math.hypot(J[k][0],J[k][2])+20);T=Math.max(T,J[k][1]+18)}}for(const n of e.pr||[])for(const[a,b]of PROPS[n].l||[]){R=Math.max(R,Math.hypot(b[0],b[2])+8);T=Math.max(T,b[1]+6)}this.R=R;this.T=T}
 up(t,k,fix){
  const c=this.c,x=this.x,w=c.clientWidth,h=c.clientHeight;if(!w||!h)return;const dp=Math.min(2,devicePixelRatio||1);
  if(c.width!==Math.round(w*dp)||c.height!==Math.round(h*dp)){c.width=Math.round(w*dp);c.height=Math.round(h*dp)}
  const W=c.width,H=c.height,R=this.R,T=this.T,s=Math.min(W/(2*R+8),H/(T*.98+R*.4+10)),ox=W/2,oy=H/2+(T*.98-R*.2)/2*s,e=this.ex,p=poseAt(e,t),J=skel(e,p,this.mir);
  const yaw=this.y0+(fix?0:performance.now()/1000*.42),cy=Math.cos(yaw),sy=Math.sin(yaw),cp=.98,sp=.2;
  const pr=a=>{const X=a[0]*cy+a[2]*sy,Z=-a[0]*sy+a[2]*cy;return[ox+X*s,oy-(a[1]*cp-Z*sp)*s,Z*cp+a[1]*sp]};
  x.clearRect(0,0,W,H);x.lineCap=x.lineJoin='round';
  /* podlaha */
  x.fillStyle=mxc(this.prop,this.bg,.45);x.beginPath();x.ellipse(ox,oy,R*s,R*s*sp,0,0,7);x.fill();
  x.strokeStyle=mxc(this.prop,this.bg,.1);x.lineWidth=1.5*dp;x.beginPath();x.ellipse(ox,oy,R*s,R*s*sp,0,0,7);x.stroke();
  for(const n of e.pr||[]){const P=PROPS[n];
   for(const q of P.q||[]){x.fillStyle=mxc(this.prop,this.bg,P.w?.55:.15);x.globalAlpha=P.w?.6:1;x.beginPath();q.forEach((v,i)=>{const o=pr(v);i?x.lineTo(o[0],o[1]):x.moveTo(o[0],o[1])});x.closePath();x.fill();x.globalAlpha=1}
   x.strokeStyle=P.d?mxc(this.fig,this.bg,.35):mxc(this.prop,this.bg,0);x.setLineDash(P.d?[4*dp,6*dp]:[]);
   for(const[a,b,lw]of P.l||[]){const A=pr(a),B=pr(b);x.lineWidth=lw*s;x.beginPath();x.moveTo(A[0],A[1]);x.lineTo(B[0],B[1]);x.stroke()}x.setLineDash([])}
  /* tělo */
  const S=bodyShapes(J);let lo=1e9,hi=-1e9;
  for(const o of S){o.A=pr(o.a);o.B=o.b&&pr(o.b);o.d=o.B?(o.A[2]+o.B[2])/2:o.A[2];lo=Math.min(lo,o.d);hi=Math.max(hi,o.d)}
  const G={};for(const o of S)(G[o.g]??=[]).push(o);
  const gs=Object.values(G).map(l=>({l:l.sort((a,b)=>a.d-b.d),d:l.reduce((a,o)=>a+o.d,0)/l.length})).sort((a,b)=>a.d-b.d);
  const path=(o,gr)=>{const A=o.A,ra=o.ra*s+gr;x.beginPath();if(!o.B){x.arc(A[0],A[1],ra,0,7);return}const B=o.B,rb=o.rb*s+gr,dx=B[0]-A[0],dy=B[1]-A[1],d=Math.hypot(dx,dy);
   if(d<=Math.abs(ra-rb)+.01){ra>rb?x.arc(A[0],A[1],ra,0,7):x.arc(B[0],B[1],rb,0,7);return}const an=Math.atan2(dy,dx),be=Math.acos((ra-rb)/d);x.arc(A[0],A[1],ra,an+be,an-be+2*Math.PI);x.arc(B[0],B[1],rb,an-be,an+be);x.closePath()};
  const edge=mxc(this.fig,this.bg,.82),dk=[0,0,0];
  for(const g of gs){x.fillStyle=edge;for(const o of g.l){path(o,1.7*dp);x.fill()}
   for(const o of g.l){const u=(o.d-lo)/(hi-lo||1);x.fillStyle=mxc(this.fig,this.bg,.5-.5*u);path(o,0);x.fill()}}
  /* popruh a místo, kde to má táhnout */
  if(e.base.strap){const A=pr(J.wL),B=pr(J.aL);x.strokeStyle='#ff8059';x.lineWidth=2.5*dp;x.setLineDash([5*dp,4*dp]);x.beginPath();x.moveTo(A[0],A[1]);x.lineTo(B[0],B[1]);x.stroke();x.setLineDash([])}
  if(J.tg){const o=pr(J.tg),a=e.cyc?Math.abs(k||0):.5+.5*Math.sin(performance.now()/260),r=(e.cyc?6+10*a:9+3*a)*s;x.globalAlpha=e.cyc?.25+.6*a:.8-.3*a;x.fillStyle='#ff8059';x.beginPath();x.arc(o[0],o[1],r,0,7);x.fill();x.globalAlpha=1;x.strokeStyle='#fff';x.lineWidth=1.5*dp;x.beginPath();x.arc(o[0],o[1],r,0,7);x.stroke()}
 }
 still(){const e=this.ex;this.up(e.F.length>1?e.F[0].h+e.F[0].m+5:0,e.cyc?kv(e,400):0,true)}}

const RN=Object.fromEntries(R.map(r=>[r.id,r.n]));
function steps(it){const o=[];it.forEach(([id,s,sides],i)=>{const n=sides||1;for(let k=1;k<=n;k++){o.push({ty:o.length?'rest':'prep',dur:o.length?REST:PREP});o.push({ty:'ex',id,dur:s,side:k,sides:n})}});return o}
const rLen=r=>Math.round(steps(r.it).reduce((a,s)=>a+s.dur,0)/60);
