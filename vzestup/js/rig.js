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

const NS='http://www.w3.org/2000/svg';
function mk(t,a,par){const el=document.createElementNS(NS,t);for(const k in a)el.setAttribute(k,a[k]);if(par)par.appendChild(el);return el}
const PROPS={door:'<rect x="112" y="28" width="9" height="245" class="pr"/>',wall:'<rect x="62" y="14" width="176" height="259" class="pw"/>',bar:'<path d="M86 24H214M92 8V24M208 8V24" class="pb0"/>',chair:'<rect x="98" y="218" width="58" height="7" rx="2" class="pr"/><path d="M103 225V273M151 225V273" class="pl"/><rect x="98" y="166" width="8" height="56" rx="2" class="pr"/>',wallR:'<rect x="219" y="14" width="14" height="259" class="pr"/>',table:'<rect x="196" y="144" width="80" height="8" rx="2" class="pr"/><path d="M206 152V273M268 152V273" class="pl"/>',plumb:'<path d="M150 18V273" class="pp"/>'};
const f1=n=>n.toFixed(1);
function ln(el,a,b){el.setAttribute('x1',f1(a[0]));el.setAttribute('y1',f1(a[1]));el.setAttribute('x2',f1(b[0]));el.setAttribute('y2',f1(b[1]))}
function at(el,c){el.setAttribute('cx',f1(c[0]));el.setAttribute('cy',f1(c[1]))}
class Fig{constructor(host,id,mir){const e=this.ex=EX[id];const s=mk('svg',{viewBox:'0 4 300 276',role:'img','aria-label':e.n});host.replaceChildren(s);
 const g=mk('g',mir?{transform:'translate(300 0) scale(-1 1)'}:{},s);
 g.insertAdjacentHTML('beforeend','<line x1="0" y1="274" x2="300" y2="274" class="flr"/>'+(e.pr||[]).map(k=>PROPS[k]).join(''));
 this.tg=e.tg?mk('circle',{r:11,class:'tg'},g):null;
 const side=e.base.v==='s',fc=side?'bd far':'bd',L=(c,w)=>mk('line',{class:c,'stroke-width':w},g);
 const limbs=c=>({th:L(c,12),sh:L(c,10),ft:L(c,6),ua:L(c,9),fa:L(c,8),hd:mk('circle',{r:3.8,class:c.replace('bd','hn')},g)});
 this.r=limbs(fc);
 this.tor=mk('polyline',{class:'bd',fill:'none','stroke-width':13},g);this.shl=L('bd',10);this.hpl=L('bd',12);this.nk=L('bd',7);
 this.hd=mk('circle',{r:14,class:'hf'},g);this.e1=mk('circle',{r:1.9,class:'ey'},g);this.e2=mk('circle',{r:1.9,class:'ey'},g);this.no=L('bd',4);
 if(side){this.shl.style.display=this.hpl.style.display=this.e2.style.display='none'}else this.no.style.display='none';
 this.l=limbs('bd');
 this.st=e.base.strap?L("st0",3):null;
 this.ar=e.cyc?mk('path',{class:'ar'},g):null;this.side=side}
 up(t,k){const e=this.ex,p=poseAt(e,t),q=solve(p,e.bd),side=this.side;
  const foot=(a,fdx,sg)=>side?ad(a,dv(fdx,11)):ad(a,[sg*8,2]);
  const draw=(o,sh,el,w,hp,kn,an,fdx,sg)=>{ln(o.ua,sh,el);ln(o.fa,el,w);at(o.hd,w);ln(o.th,hp,kn);ln(o.sh,kn,an);ln(o.ft,an,foot(an,fdx,sg))};
  draw(this.r,q.sR,q.eR,q.wR,q.hR,q.kR,q.aR,p.fdr??p.fd??90,1);
  draw(this.l,q.sL,q.eL,q.wL,q.hL,q.kL,q.aL,p.fdl??p.fd??90,-1);
  this.tor.setAttribute('points',[q.P,q.M,q.S].map(c=>c.map(f1).join(',')).join(' '));
  ln(this.nk,q.S,q.N);at(this.hd,q.H);
  if(side){at(this.e1,ad(ad(q.H,dv(p.f,5)),dv(p.f-90,3)));ln(this.no,ad(q.H,dv(p.f,12)),ad(ad(q.H,dv(p.f,16)),dv(p.f+90,2)))}
  else{ln(this.shl,q.sL,q.sR);ln(this.hpl,q.hL,q.hR);const up=dv(p.nk,2);at(this.e1,ad(ad(q.H,dv(p.nk+90,-5)),up));at(this.e2,ad(ad(q.H,dv(p.nk+90,5)),up))}
  if(this.st)ln(this.st,q.wL,q.aL);
  if(this.tg){const c=tgt(e.tg,q,p,e.bk);at(this.tg,c);if(e.cyc){const a=Math.abs(k||0);this.tg.setAttribute('r',f1(7+9*a));this.tg.style.opacity=(.18+.6*a).toFixed(2)}}
  if(this.ar){const a=k||0,x=q.P[0]+24,y=q.P[1]-4,dn=a<0;this.ar.setAttribute('d',dn?`M${x} ${y-9}V${y+9}M${x-5} ${y+4}L${x} ${y+9}L${x+5} ${y+4}`:`M${x} ${y+9}V${y-9}M${x-5} ${y-4}L${x} ${y-9}L${x+5} ${y-4}`);this.ar.style.opacity=Math.abs(a).toFixed(2)}}
 still(){const e=this.ex;this.up(e.F.length>1?e.F[0].h+e.F[0].m+5:0,e.cyc?kv(e,e.rev?400:400):0)}}


const RN=Object.fromEntries(R.map(r=>[r.id,r.n]));
function steps(it){const o=[];it.forEach(([id,s,sides],i)=>{const n=sides||1;for(let k=1;k<=n;k++){o.push({ty:o.length?'rest':'prep',dur:o.length?REST:PREP});o.push({ty:'ex',id,dur:s,side:k,sides:n})}});return o}
const rLen=r=>Math.round(steps(r.it).reduce((a,s)=>a+s.dur,0)/60);
