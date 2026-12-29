/* Řízení: překreslování, akce, záznam tréninku, přehrávač, nastavení */
const V={dnes:vDnes,trenink:vTrenink,strava:vStrava,mobilita:vMobilita,denik:vDenik};
let FIGS=[],HF=null,rq0=0;
const busyUI=()=>!!FD||/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName||'');
function render(anim){
 const v=$('#view'),y=scrollY,ds=$('.dstrip')?.scrollLeft;FIGS=[];HF=null;
 v.innerHTML=V[UI.tab]();
 if(anim){v.classList.remove('enter');void v.offsetWidth;v.style.setProperty('--dir',anim);v.classList.add('enter');scrollTo(0,0)}else scrollTo(0,y);
 mount(v);after();if(ds!=null&&$('.dstrip'))$('.dstrip').scrollLeft=ds;Sync.set(Sync.state);
}
let pend=false;function softRender(){if(busyUI()||$('.full')){pend=true;return}render()}
document.addEventListener('focusout',()=>setTimeout(()=>{if(pend&&!busyUI()&&!$('.full')){pend=false;render()}},80));
function go(t){if(!V[t])return;const a=TABS.findIndex(z=>z[0]===UI.tab),b=TABS.findIndex(z=>z[0]===t);UI.tab=t;try{history.replaceState(null,'',t==='dnes'?location.pathname:'#'+t)}catch(e){}render(b>=a?1:-1);const d=$('#dock');pressSeg(d,$(`[data-v=${t}]`,d))}
function after(){
 if(UI.tab==='strava'&&UI.fsub==='dnes'){
  const D=allDays(),W=trend(series('weight')).slice(-90),B=trend(series('bf')).slice(-90),T=targets();
  chart($('#chK'),{bars:1,pts:lastN(14).map(d=>({d,y:D[d]?.kcalIn||null})),goal:T.kcal,f:v=>fmt(v)+' kcal',empty:'',label:'Kalorie za posledních 14 dní'});
  chart($('#chW'),{pts:W,f:v=>fmt(v,1)+' kg',empty:'Zvaž se dvakrát a naskočí tu čára.',label:'Vývoj váhy'});chart($('#chB'),{pts:B,goal:B.length>1?S.settings.goalBf:null,f:v=>fmt(v,1)+' %',empty:'Zatím není z čeho kreslit.',label:'Vývoj tělesného tuku'})}
 if(UI.tab==='trenink'&&$('#chE'))chart($('#chE'),{pts:exHist($('#exsel').value),f:v=>fmt(v,1)+' kg',empty:'Potřebuju aspoň dva tréninky s tímhle cvikem.',label:'Odhad maxima v čase'});
 if(UI.tab==='mobilita'){HF=new Fig($('#hfig'),'hero');HF.still();figs($('#view'))}
}
const IO=new IntersectionObserver(es=>es.forEach(e=>{const f=e.target._fig;if(f)f.vis=e.isIntersecting}),{rootMargin:'60px'});
function figs(r){$$('[data-fig]',r).forEach(h=>{const f=new Fig(h,h.dataset.fig);f.still();const o={f,vis:false};h._fig=o;FIGS.push(o);IO.observe(h)})}
function loop(n){if(!RM){if(PL)PL.fig&&ptick(n);else{HF?.up(n,0);for(const o of FIGS)if(o.vis){const e=o.f.ex;o.f.up(n,e.cyc?kv(e,n):0)}}}else if(PL)ptick(n);requestAnimationFrame(loop)}

/* ---------- posuvníky ---------- */
const DAYK=['sleep','water','steps','protein','kcalIn','carbs','fat'];
const SL={tab:v=>go(v),fsub:v=>{UI.fsub=v;const f=$('#fs');f.innerHTML={dnes:fDen,plan:fPlan,nakup:fNakup}[v]();f.classList.remove('enter');void f.offsetWidth;f.classList.add('enter');mount(f);after()},tpl:v=>{UI.tpl=v;render()}};
DAYK.forEach(k=>{
 SL['d.'+k]=(v,e,end)=>{if(end){setDay(today(),{[k]:v||null});paintSun()}};
 SL['f.'+k]=(v,e,end)=>{if(!end)return;setDay(UI.day,{[k]:v||null});if(k!=='kcalIn'){const o=day(UI.day);if(o.protein&&o.carbs&&o.fat&&!o.kcalIn)setDay(UI.day,{kcalIn:Math.round(o.protein*4+o.carbs*4+o.fat*9)})}setTimeout(softRender,650)}});
let BODY={};SL.weight=v=>BODY.weight=v;SL.bf=v=>BODY.bf=v;
SL['t.deficit']=(v,e,end)=>{S.settings.deficit=v/100;$('#goalK').innerHTML=goalKpi();if(end)setSettings({deficit:v/100})};
SL['t.goalBf']=(v,e,end)=>{S.settings.goalBf=v;$('#goalK').innerHTML=goalKpi();if(end)setSettings({goalBf:v})};
SL['j.mood']=(v,e,end)=>{const m=$('#mood');m.style.setProperty('--m',(v-1)/9);$('#face').innerHTML=facePic(v);$('#moodT').textContent='Dnes je mi '+MW[v];if(end)setJournal(UI.jd,{mood:v})};
SL['j.energy']=(v,e,end)=>end&&setJournal(UI.jd,{energy:v});SL['j.stress']=(v,e,end)=>end&&setJournal(UI.jd,{stress:v});
let jt;document.addEventListener('input',ev=>{const t=ev.target;
 if(t.dataset.j){const d=UI.jd;clearTimeout(jt);$('#jsav').textContent='Píšeš…';jt=setTimeout(()=>{setJournal(d,Object.fromEntries($$('[data-j]').map(z=>[z.dataset.j,z.value.trim()])));if($('#jsav'))$('#jsav').textContent='Uloženo.'},600);grow(t)}
 else if(t.id==='jq'){UI.q=t.value;const q=norm(UI.q);$('#jl').innerHTML=jList(Object.values(S.journal).filter(z=>(z.good||z.better||z.text||z.tomorrow||z.mood)&&(!q||norm([z.good,z.better,z.text,z.tomorrow].join(' ')).includes(q))).sort((a,b)=>b.date.localeCompare(a.date)))}});
const flushJ=()=>{if(!jt||UI.tab!=='denik'||!$('[data-j]'))return;clearTimeout(jt);jt=null;setJournal(UI.jd,Object.fromEntries($$('[data-j]').map(z=>[z.dataset.j,z.value.trim()])))};
const grow=t=>{t.style.height='auto';t.style.height=Math.min(480,t.scrollHeight)+'px'};
document.addEventListener('change',ev=>{const t=ev.target;if(t.id==='exsel'){UI.ex=t.value;render()}});
document.addEventListener('submit',ev=>{ev.preventDefault();if(ev.target.id==='addx'){const n=$('#xname').value.trim();if(n&&!(S.meal.extra||[]).includes(n)){setMeal({extra:[...(S.meal.extra||[]),n]});$('#xname').blur();render()}}});

/* ---------- akce ---------- */
const ACT={
 goJ:()=>go('denik'),startR:t=>startR(t.dataset.r),startW:t=>openW(t.dataset.id||nextT()),resumeW:()=>openW(),
 topDone:t=>{const d=addD(today(),-1),v=!S.journal[d]?.tdone;setJournal(d,{tdone:v});t.setAttribute('aria-checked',v);if(v)buzz([10,30,20])},
 cycDay:t=>{const i=+t.dataset.i,o=[null,'A','N','B'],w=[...S.settings.week];w[i]=o[(o.indexOf(w[i])+1)%4];setSettings({week:w});render()},
 wk:t=>{UI.week=+t.dataset.i;render()},restart:()=>{const o=S.settings.planStart;setSettings({planStart:monday(today())});UI.week=null;render();toast('Cyklus začíná znovu týdnem 1.',()=>setSettings({planStart:o}))},moreH:()=>{UI.hist=(UI.hist||6)+20;render()},
 openW:t=>wSheet(t.dataset.id),editPlan:t=>planSheet(t.dataset.id),
 dPrev:()=>{UI.day=addD(UI.day,-1);BODY={};render()},dNext:()=>{if(UI.day<today()){UI.day=addD(UI.day,1);BODY={};render()}},
 saveBody:()=>{const o=day(UI.day),b={weight:BODY.weight??+$('.rl[data-k=weight]').dataset.v,bf:BODY.bf??+$('.rl[data-k=bf]').dataset.v},pr={weight:o.weight??null,bf:o.bf??null},d=UI.day;setDay(d,b);BODY={};render();toast('Uloženo: '+fmt(b.weight,1)+' kg, '+fmt(b.bf,1)+' %.',()=>setDay(d,pr))},
 newWeek:()=>{newWeek();UI.mi=null;if(UI.tab!=='strava'){UI.fsub='plan';go('strava')}else render();toast(UI.fsub==='nakup'?'Týden i seznam jsou hotové.':'Týden je hotový. Seznam najdeš vedle v Nákupu.')},
 mi:t=>{UI.mi=+t.dataset.i;render()},swap:t=>{swapDin(+t.dataset.i);render()},
 lunchOut:t=>{const i=+t.dataset.i,o=new Set(S.meal.out||[]);o.has(i)?o.delete(i):o.add(i);setMeal({out:[...o]});render()},
 chk:t=>{const k='c:'+t.dataset.k,v=!S.meal[k];setMeal({[k]:v||null});t.classList.toggle('on',v);t.setAttribute('aria-checked',v);buzz(10);const L=shopping(),b=$('#fs .bar i');b.style.setProperty('--p',L.done/L.it.length);b.parentElement.previousElementSibling.firstElementChild.textContent=`V košíku ${L.done} z ${L.it.length}`;if(L.done===L.it.length)toast('Máš všechno. Ke kasám.')},
 catch:()=>catchSheet(),cK:t=>{CT.k=t.dataset.k;$$('[data-act=cK]').forEach(z=>z.setAttribute('aria-pressed',z===t));$('#cK').innerHTML=catchKpi(CT)},
 saveCatch:t=>{const r=addCatch({k:CT.k,g:CT.g,price:CT.price,exp:addD(today(),+CT.e),got:today()});t.closest('.ov')._close();render();toast(r.t)},
 frz:t=>{freeze(t.dataset.id);render();toast('Je v mrazáku. Rozmraz ho den předem v lednici.')},eat:t=>{const u=delDoc(t.dataset.id);render();toast('Odebráno.',u)},aisles:()=>aisleSheet(),
 lib:t=>{UI.lib=t.dataset.k;render()},ex:t=>exSheet(t.dataset.id),test:()=>testSheet(),
 jd:t=>{flushJ();UI.jd=t.dataset.d;render();scrollTo({top:0,behavior:RM?'auto':'smooth'})},jToday:()=>{flushJ();UI.jd=today();render()},
 settings:()=>setSheet(),health:()=>healthSheet(),
};
document.addEventListener('click',ev=>{
 const s=ev.target.closest('.seg'),b=ev.target.closest('button');
 if(s&&b&&b.parentElement===s){if(s._sk)return;pressSeg(s,b);buzz(6);SL[s.dataset.k]?.(b.dataset.v,s,true);return}
 const g=ev.target.closest('.sg button');if(g){if(ev.detail===0)fireSG(g.parentElement);return}
 const t=ev.target.closest('[data-act],[data-tab]');if(!t||t.disabled)return;if(t.dataset.tab)go(t.dataset.tab);else ACT[t.dataset.act]?.(t,ev)});

/* ---------- záznam tréninku ---------- */
let W=null,WL=null;
const saveD=()=>LS.set('vz.draft',W);
async function wake(){try{WL=await navigator.wakeLock?.request('screen')}catch(e){}}
const unwake=()=>{try{WL?.release()}catch(e){}WL=null};
function openW(k){
 W=LS.get('vz.draft',null);
 if(!W){const P=plan()[k];if(!P)return;const wk=planWeek();W={t:k,n:P.n,i:0,st:Date.now(),wk,ex:P.ex.map(e=>e.abs?{n:e.n,abs:Array(8).fill(false)}:{...e,s:setsNow(e,wk),sets:[],sg:suggest(e,k)})};saveD()}
 const o=document.createElement('div');o.className='full';o.id='wo';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label',W.n);o._close=()=>{o.remove();document.body.style.overflow='';unwake();render()};document.body.append(o);document.body.style.overflow='hidden';wake();drawW()}
function cur(){const e=W.ex[W.i],l=e.sets?.[e.sets.length-1];if(!e.abs&&e.kg==null){e.kg=l?.kg??e.sg?.kg??20;e.r=l?.r??e.sg?.r??e.lo}return e}
function pic(e){return e.pic==='bar'?barPic(e.kg):stackPic(clamp(Math.round(e.kg/8),1,12))}
function drawW(){
 const o=$('#wo'),e=cur(),n=W.ex.length,all=W.ex.every(z=>z.abs?z.abs.some(Boolean):z.sets.length),c=CYCLE[W.wk];
 o.innerHTML=`<div><div class="rowb"><button class="ico" data-w="min" aria-label="Schovat, rozdělaný trénink zůstane">${ic('l')}</button><div style="text-align:center"><b>${esc(W.n)}</b><br><span class="mut sm">Cvik ${W.i+1} z ${n}, <span id="wt"></span></span></div><button class="ico" data-w="end" aria-label="Ukončit">${ic('x')}</button></div>
 <div class="prog">${W.ex.map((z,i)=>`<i class="${i===W.i?'c':(z.abs?z.abs.every(Boolean):z.sets.length>=z.s)?'d':''}"></i>`).join('')}</div>
 ${e.abs?`<h2 style="font-size:34px">Břicho</h2><p class="mut">Čtyři cviky, dvě série po dvaceti. Odškrtávej, jak jdeš.</p><div class="mix" style="grid-template-columns:repeat(2,minmax(0,1fr))">${ABS.flatMap((a,i)=>[0,1].map(j=>`<button class="latch ${e.abs[i*2+j]?'on':''}" data-w="abs" data-i="${i*2+j}"><span>${a}</span><b>${j+1}. série</b></button>`)).join('')}</div>`
 :`<div class="pic" id="pic">${pic(e)}</div><div><h2 style="font-size:30px">${esc(e.n)}</h2><p class="mut" style="margin-top:6px">${esc(e.sg?.t||'')} Cíl ${FT.sets(e.s)} po ${e.lo} až ${e.hi}, ${c.rir>3?'lehce':c.rir?c.rir+' v rezervě':'poslední na doraz'}.${e.note?' '+esc(e.note):''}</p></div>
 <div class="sets" id="sets">${e.sets.map((s,i)=>`<button data-w="del" data-i="${i}" aria-label="Smazat sérii ${fmx(s.kg)} kg krát ${s.r}">${fmx(s.kg)} kg × ${s.r}</button>`).join('')||'<span class="mut sm">Zatím žádná série.</span>'}</div>
 ${W.rest?`<div class="rest" id="rest"><i></i><button class="btn sq" data-w="r-">−15</button><b class="num" id="rt"></b><button class="btn sq" data-w="r+">+15</button><button class="btn sq" data-w="rx">Přeskočit</button></div>`:''}
 ${ruler('w.kg','Váha',e.kg,0,320,e.step>=5?2.5:1.25,'kg',{px:16,maj:e.step>=5?4:8})}<div class="sm mut" id="pside" style="text-align:center;margin-top:-6px">${side(e)}</div>
 ${fader('w.r','Opakování',e.r,1,25,1,'x')}<button class="btn pri wide" style="min-height:62px;font-size:18px" data-w="log">Zapsat ${e.sets.length+1}. sérii</button>`}
 <div class="rowb" style="margin-top:auto;padding-top:8px"><button class="btn sq" data-w="prev" ${W.i?'':'disabled style="opacity:.3"'} aria-label="Předchozí cvik">${ic('l')}</button><span class="mut sm" style="text-align:center">${W.i<n-1?'Další: '+esc(W.ex[W.i+1].n):'Poslední cvik'}</span><button class="btn sq" data-w="next" ${W.i<n-1?'':'disabled style="opacity:.3"'} aria-label="Další cvik">${ic('r')}</button></div>
 ${W.i===n-1||all?slideGo('finishW','Posuň a ukonči trénink'):''}</div>`;mount(o);wtick()}
const side=e=>e.pic==='bar'?(e.kg?'Kotouče na stranu: '+(plates(e.kg).map(p=>fmx(p[0])).join(' + ')||'žádné'):'Prázdná osa'):'';
let ph=0;SL['w.kg']=(v)=>{const e=W.ex[W.i];e.kg=v;cancelAnimationFrame(ph);ph=requestAnimationFrame(()=>{$('#pic').innerHTML=pic(e);$('#pside').textContent=side(e)});saveD()};
SL['w.r']=(v)=>{W.ex[W.i].r=v;saveD()};
function wtick(){if(!W||!$('#wo'))return;const s=Math.floor((Date.now()-W.st)/1000);const w=$('#wt');if(w)w.textContent=Math.floor(s/60)+' min';const r=$('#rest');if(r&&W.rest){const l=Math.ceil((W.rest.end-Date.now())/1000);if(l<=0){W.rest=null;saveD();r.remove();beep(880,.15,.1);setTimeout(()=>beep(1180,.25,.1),180);buzz([120,60,120])}else{$('#rt').textContent=FT.sec(l);r.style.setProperty('--p',l/W.rest.d)}}}
setInterval(wtick,500);
document.addEventListener('click',ev=>{const t=ev.target.closest('[data-w]');if(!t||!W||t.disabled)return;const a=t.dataset.w,e=W.ex[W.i],i=+t.dataset.i;
 if(a==='log'){e.sets.push({kg:e.kg,r:e.r});W.rest={d:e.rest||S.settings.rest,end:Date.now()+(e.rest||S.settings.rest)*1000};buzz(25);beep(520,.06);const best=Math.max(0,...exHist(e.n).map(h=>h.y)),v=e1(e.kg,e.r);if(best&&v>best+.01){toast('Nový rekord: odhad maxima '+fmt(v,1)+' kg');buzz([20,40,20,40,60])}
  const done=e.sets.length>=e.s;saveD();drawW();const l=$('#lift');l?.classList.add(e.pic==='bar'?'push':'lift');if(done&&W.i<W.ex.length-1)setTimeout(()=>{if(W&&W.ex[W.i]===e&&e.sets.length===e.s){W.i++;saveD();drawW()}},1500)}
 else if(a==='del'){const s=e.sets.splice(i,1)[0];saveD();drawW();toast('Série smazána.',()=>{e.sets.splice(i,0,s);saveD();if($('#wo'))drawW()})}
 else if(a==='abs'){e.abs[i]=!e.abs[i];t.classList.toggle('on');buzz(12);saveD()}
 else if(a==='prev'||a==='next'){W.i+=a==='next'?1:-1;saveD();drawW()}
 else if(a==='r-'||a==='r+'){W.rest.end+=a==='r+'?15000:-15000;W.rest.d=Math.max(W.rest.d,(W.rest.end-Date.now())/1000);wtick();saveD()}
 else if(a==='rx'){W.rest=null;saveD();$('#rest').remove()}
 else if(a==='min')$('#wo')._close();
 else if(a==='end'){const has=W.ex.some(z=>z.sets?.length||z.abs?.some(Boolean));if(!has){LS.set('vz.draft',null);W=null;$('#wo')._close();return}
  const o=sheet('Ukončit trénink?',`<p class="mut">Uložím, co máš zapsané. Nebo ho zahoď, pokud to byl omyl.</p><button class="btn pri wide" data-q="s">Uložit a ukončit</button><button class="btn line wide" data-q="d">Zahodit trénink</button>`);o.addEventListener('click',z=>{const q=z.target.closest('[data-q]')?.dataset.q;if(!q)return;o._close();if(q==='s')ACT.finishW();else{LS.set('vz.draft',null);W=null;$('#wo')._close();toast('Trénink zahozen.')}})}});
ACT.finishW=()=>{if(!W)return;
 const ex=W.ex.map(e=>e.abs?{n:e.n,abs:e.abs.filter(Boolean).length}:{n:e.n,sets:e.sets}).filter(e=>e.abs||e.sets?.length);
 if(!ex.length){toast('Zatím není co uložit. Zapiš aspoň jednu sérii.');return}
 const rec=ex.filter(e=>e.sets&&exHist(e.n).length&&Math.max(...e.sets.map(s=>e1(s.kg,s.r)))>Math.max(...exHist(e.n).map(h=>h.y))+.01).map(e=>e.n);
 const w={id:'w-'+W.st.toString(36),date:iso(new Date(W.st)),ts:W.st,t:W.t,min:Math.min(240,Math.max(1,Math.round((Date.now()-W.st)/60000))),ex};
 if(!S.settings.planStart)setSettings({planStart:monday(w.date)});saveWorkout(w);LS.set('vz.draft',null);W=null;UI.tpl=null;UI.week=null;
 const vol=ex.reduce((a,e)=>a+(e.sets||[]).reduce((q,s)=>q+s.kg*s.r,0),0);$('#wo')._close();
 sheet('Trénink uložen',`<div class="kpi"><div><b>${w.min}</b><span>minut</span></div><div><b>${ex.reduce((a,e)=>a+(e.sets?.length||0),0)}</b><span>sérií</span></div><div><b>${fmt(vol)}</b><span>kg objemu</span></div></div>${rec.length?`<div class="note"><h3>${pl(rec.length,'Nový rekord','Nové rekordy','Nové rekordy')}</h3><p>${rec.map(esc).join(', ')}</p></div>`:''}<p class="mut">Teď jídlo s bílkovinami a sedm minut protažení, dokud jsi zahřátý.</p>${slideGo('afterW','Posuň a protáhni se')}`)};
ACT.afterW=t=>{t.closest('.ov')._close();startR('shoulders')};
function wSheet(id){const w=S.workouts.find(z=>z.id===id);if(!w)return;sheet(plan()[w.t]?.n||'Trénink',`<p class="mut">${esc(dL(w.date))}${w.min?', '+w.min+' min':''}</p><ul class="exl">${w.ex.map(e=>`<li><span><b>${esc(e.n)}</b></span><span style="white-space:normal;text-align:right">${e.abs?e.abs+' z 8 sérií':e.sets.map(s=>fmx(s.kg)+'×'+s.r).join(', ')}</span></li>`).join('')}</ul><button class="btn line" id="dw">Smazat trénink</button>`,o=>$('#dw',o).onclick=()=>{const u=delDoc(id);o._close();render();toast('Trénink smazán.',u)})}
function planSheet(k){
 const P=JSON.parse(JSON.stringify(plan())),T=P[k];let i=null;
 const h=()=>`${T.ex.map((e,q)=>e.abs?`<div class="srt"><span>${esc(e.n)}, 4× 2 série</span><button class="btn sq" data-x="${q}" aria-label="Odebrat">${ic('x')}</button></div>`:`<div class="card stack" style="padding:16px"><button class="rowb" data-o="${q}" aria-expanded="${i===q}"><b style="text-align:left">${esc(e.n)}</b><span class="mut">${e.s}× ${e.lo}–${e.hi}</span></button>${i===q?`${fader('p.s','Série',e.s,1,6,1,'sets')}${fader('p.lo','Opakování od',e.lo,3,20,1,'x')}${fader('p.hi','Opakování do',e.hi,4,30,1,'x')}${fader('p.rest','Pauza',e.rest,30,300,15,'sec')}<div class="btns"><button class="btn sq" data-u="${q}" ${q?'':'disabled'}>Výš</button><button class="btn sq" data-d="${q}" ${q<T.ex.length-1?'':'disabled'}>Níž</button><button class="btn line sq" data-x="${q}">Odebrat</button></div>`:''}</div>`).join('')}<form id="px0" class="rowb"><input class="inp" id="pxn" placeholder="Nový cvik" aria-label="Nový cvik" maxlength="60"><button class="btn pri sq" aria-label="Přidat cvik">${ic('plus')}</button></form><p class="mut sm">Změny platí od příštího tréninku. Víc cviků neznamená víc svalů, drž to do osmi.</p><button class="btn line" data-reset>Vrátit původní plán</button>`;
 const sv=()=>setPlan(P);const o=sheet('Upravit '+T.n,h());const oc=o._close;o._close=()=>{oc();render()};
 for(const f of['s','lo','hi','rest'])SL['p.'+f]=(v,e,end)=>{const x=T.ex[i];if(!x)return;x[f]=v;if(x.hi<=x.lo)f==='lo'?x.hi=x.lo+1:x.lo=Math.max(1,x.hi-1);if(end){sv();setTimeout(()=>repaint(o,h()),500)}};
 o.addEventListener('click',ev=>{const t=ev.target.closest('button');if(!t)return;const d=t.dataset;if(d.o!=null){i=i===+d.o?null:+d.o;repaint(o,h())}else if(d.x!=null){const q=+d.x,e=T.ex.splice(q,1)[0];i=null;sv();repaint(o,h());toast('Cvik odebrán.',()=>{T.ex.splice(q,0,e);sv();if(o.isConnected)repaint(o,h())})}else if(d.u!=null||d.d!=null){const q=+(d.u??d.d),n=q+(d.u!=null?-1:1);[T.ex[q],T.ex[n]]=[T.ex[n],T.ex[q]];i=n;sv();repaint(o,h())}else if('reset'in d){const old=S.plan;delDoc('plan');o._close();toast('Zpět na původní plán.',()=>setPlan(old))}});
 o.addEventListener('submit',ev=>{const n=$('#pxn',o).value.trim();if(!n)return;T.ex.push({n,s:3,lo:8,hi:12,step:2.5,pic:'stack',rest:90});i=T.ex.length-1;sv();repaint(o,h())})}

/* ---------- přehrávač protahování ---------- */
let PL=null;
function startR(id){const r=R.find(z=>z.id===id);if(r)play(steps(r.it),r.n,id)}
function play(st,name,rid){
 beep(440,.02,.001);const o=document.createElement('div');o.className='full';o.id='pl';o.style.cssText='--bg0:#0f474d;--prop:#2f7076;--wall:#17555b';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label',name);
 o._close=()=>{o.remove();PL=null;document.body.style.overflow='';unwake();render()};document.body.append(o);document.body.style.overflow='hidden';wake();
 PL={st,name,rid,i:0,pa:false,o};pgo(0)}
function pgo(i){
 const P=PL,n=performance.now();if(i>=P.st.length)return pdone();P.i=Math.max(0,i);const s=P.st[P.i],nx=s.ty==='ex'?s:P.st.slice(P.i).find(z=>z.ty==='ex'),e=EX[nx.id],xs=P.st.filter(z=>z.ty==='ex'),c=xs.indexOf(nx);P.t0=n;P.pt=n;P.ls=P.ph=null;
 P.o.innerHTML=`<div><div class="rowb"><button class="ico" data-p="x" aria-label="Ukončit">${ic('x')}</button><div style="text-align:center"><b>${esc(P.name)}</b><br><span class="mut sm">Cvik ${c+1} z ${xs.length}</span></div><button class="ico" data-p="mute" aria-label="Zvuk" aria-pressed="${!S.settings.mute}" style="opacity:${S.settings.mute?.45:1}">${S.settings.mute?'ticho':'zvuk'}</button></div>
 <div class="prog">${xs.map((_,q)=>`<i class="${q<c?'d':q===c?'c':''}"></i>`).join('')}</div><div id="pf"></div>
 <div style="text-align:center"><p class="mut">${s.ty==='ex'?esc(e.d):s.ty==='prep'?'Připrav se':'Přesuň se, další je'}</p><h2 style="font-size:30px">${esc(e.n)}</h2><p style="color:var(--sun);font-weight:600;min-height:1.5em" id="pph">${nx.sides>1?'Strana '+nx.side+' ze 2':''}</p><div class="num ptime" id="ptm"></div></div>
 <div class="bar"><i id="pbr" style="--p:0;transition:none"></i></div><div class="rowb"><button class="btn" style="flex:1" data-p="prev">Zpět</button><button class="btn pri" style="flex:1.5" data-p="pause">${P.pa?'Pokračovat':'Pauza'}</button><button class="btn" style="flex:1" data-p="next">Dál</button></div>
 <ol class="g mut">${e.c.map(z=>`<li>${esc(z)}</li>`).join('')}</ol></div>`;
 P.fig=new Fig($('#pf',P.o),nx.id,nx.side===2);if(s.ty==='ex'){beep(990,.18);buzz(60)}}
function ptick(n){const P=PL,s=P.st[P.i];if(!s||P.fin)return;const el=(P.pa?P.pt:n)-P.t0,l=s.dur*1000-el,e=P.fig.ex,tt=s.ty==='ex'?el:n;if(!RM)P.fig.up(tt,e.cyc?kv(e,tt):0);else if(!P.sd){P.fig.still()}
 const c=Math.max(0,Math.ceil(l/1000));if(c!==P.ls){P.ls=c;$('#ptm').textContent=c>=60?FT.sec(c):c;if(!P.pa&&c<=3&&c>0&&!(s.ty==='ex'&&e.cyc))beep(660,.07)}$('#pbr').style.setProperty('--p',clamp(el/(s.dur*1000),0,1));
 if(s.ty==='ex'&&e.cyc){const[a,b]=e.cyc,h=(el%(a+b))<a?0:1;if(h!==P.ph){P.ph=h;$('#pph').textContent=e.lab[h]+', '+(Math.floor(el/(a+b))+1)+'.';if(!P.pa){beep(h?520:880,.1);buzz(h?30:70)}}}
 if(l<=0&&!P.pa)pgo(P.i+1)}
function pdone(){const P=PL;P.fin=true;P.fig=null;const d=today(),m=day(d).mob||[];if(P.rid&&!m.includes(P.rid))setDay(d,{mob:[...m,P.rid]});else if(!P.rid&&!m.length)setDay(d,{mob:['cvik']});beep(660,.12);setTimeout(()=>beep(880,.12),150);setTimeout(()=>beep(1180,.25),300);buzz([80,50,80]);
 let n=0,q=today();while(day(q).mob?.length){n++;q=addD(q,-1)}
 P.o.innerHTML=`<div style="justify-content:center;text-align:center"><div class="num ptime" style="color:var(--sun)">Hotovo</div><p>${n>1?'Protahuješ se '+n+'. den v řadě.':'První den v řadě. Zítra znovu, tohle dělá frekvence.'}</p><button class="btn pri" style="align-self:center;margin-top:12px" data-p="x">Zavřít</button></div>`}
document.addEventListener('click',ev=>{const t=ev.target.closest('[data-p]');if(!t||!PL)return;const a=t.dataset.p,n=performance.now();if(a==='x')PL.o._close();else if(a==='next')pgo(PL.i+1);else if(a==='prev'){if(n-PL.t0>3000&&PL.st[PL.i].ty==='ex')pgo(PL.i);else{let j=PL.i-1;while(j>0&&PL.st[j].ty!=='ex')j--;pgo(j)}}else if(a==='pause'){if(PL.pa){PL.t0+=n-PL.pt;PL.pa=false}else{PL.pt=n;PL.pa=true}t.textContent=PL.pa?'Pokračovat':'Pauza'}else if(a==='mute'){setSettings({mute:S.settings.mute?0:1});t.textContent=S.settings.mute?'ticho':'zvuk';t.style.opacity=S.settings.mute?.45:1}});
function exSheet(id){const e=EX[id];const o=sheet(e.n,`<div class="fg" data-fig="${id}"></div><p><b>${esc(e.d)}</b></p><ol class="g">${e.c.map(z=>`<li>${esc(z)}</li>`).join('')}</ol><div class="note"><h3>Častá chyba</h3><p>${esc(e.e)}</p></div>${slideGo('oneEx','Posuň a spusť',`data-id="${id}"`)}`);figs(o)}
ACT.oneEx=t=>{const e=EX[t.dataset.id];t.closest('.ov')._close();play(steps([[t.dataset.id,e.s,e.sd]]),e.n,null)};
function testSheet(){const l=S.tests[S.tests.length-1]?.vals||{},v={};TESTS.forEach(([k,n,a,b,s,f,g])=>v[k]=l[k]??(k==='sq'?30:k==='wall'?3:k==='toe'?10:8));
 sheet('Měření mobility',`<p class="mut">Měř se po lehkém zahřátí a pokaždé stejně. Jinak měříš ráno, ne pokrok.</p>${TESTS.map(([k,n,a,b,s,f,g,d,h])=>`<div class="stack" style="gap:6px">${fader('m.'+k,n,v[k],a,b,s,f,{sub:'cíl '+FT[f](g)})}<p class="mut sm">${h}</p></div>`).join('')}${slideGo('saveTest','Posuň a ulož měření')}`);
 TESTS.forEach(([k])=>SL['m.'+k]=x=>v[k]=x);ACT.saveTest=t=>{saveTest(v);t.closest('.ov')._close();render();toast('Změřeno. Další za čtrnáct dní.')}}

/* ---------- nákup: úlovek a uličky ---------- */
let CT;function catchSheet(){CT={k:'kure',g:500,price:60,e:0};sheet('Mám úlovek',catchHtml(CT));const u=()=>$('#cK').innerHTML=catchKpi(CT);SL['c.g']=v=>{CT.g=v;u()};SL['c.price']=v=>{CT.price=v;u()};SL['c.exp']=v=>CT.e=v}
function aisleSheet(){let A=aisleOrd();const h=()=>`<p class="mut">Seřaď to podle své prodejny, od vchodu k pokladně. Chytni vpravo a táhni.</p><div class="stack" id="al" style="gap:8px">${A.map((a,i)=>`<div class="srt" data-a="${a}"><span>${AISLE[a]}</span><button class="hdl" aria-label="Přesunout ${AISLE[a]}, šipkami nahoru a dolů">${ic('grip')}</button></div>`).join('')}</div>`;const o=sheet('Uličky',h());const oc=o._close;o._close=()=>{oc();render()};
 const sv=()=>{A=$$('.srt',o).map(z=>z.dataset.a);setSettings({aisles:A})};let g=null;
 o.addEventListener('pointerdown',ev=>{const b=ev.target.closest('.hdl');if(!b)return;b.setPointerCapture(ev.pointerId);const e=b.parentElement;g={e,y:ev.clientY};e.classList.add('lift2')});
 o.addEventListener('pointermove',ev=>{if(!g)return;const e=g.e;let dy=ev.clientY-g.y;const h=e.offsetHeight+8,nx=e.nextElementSibling,pv=e.previousElementSibling;if(dy>h*.55&&nx){nx.after(e);g.y+=h;dy-=h;buzz(8)}else if(dy<-h*.55&&pv){pv.before(e);g.y-=h;dy+=h;buzz(8)}e.style.transform=`translateY(${dy}px)`});
 const up=()=>{if(!g)return;g.e.style.transform='';g.e.classList.remove('lift2');g=null;sv()};o.addEventListener('pointerup',up);o.addEventListener('pointercancel',up);
 o.addEventListener('keydown',ev=>{const b=ev.target.closest('.hdl');if(!b)return;const e=b.parentElement;if(ev.key==='ArrowDown'&&e.nextElementSibling)e.nextElementSibling.after(e);else if(ev.key==='ArrowUp'&&e.previousElementSibling)e.previousElementSibling.before(e);else return;ev.preventDefault();b.focus();sv()})}

/* ---------- Apple Health ---------- */
const SC='Vzestup zdraví',IOS=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
function healthSheet(){
 const l=LS.get('vz.imp',null),has=LS.get('vz.sc',0)||!!l;
 const o=sheet('Apple Health',`<p>${l?'Naposledy načteno '+dS(l.d)+', '+l.n+' '+pl(l.n,'den','dny','dní')+'.':'Kalorické tabulky, chytrá váha i kroky končí v Apple Zdraví. Zkratka v iPhonu je odtud vezme naráz.'}</p>
 ${IOS&&has?`<div class="two" style="grid-template-columns:repeat(2,minmax(0,1fr))"><a class="btn" href="shortcuts://run-shortcut?name=${encodeURIComponent(SC)}">1. Spustit zkratku</a><button class="btn pri" id="hp">2. Vložit data</button></div>`:`<div class="note"><h3>${IOS?'Nejdřív si zkratku postav':'Zkratka běží jen na iPhonu'}</h3><p>${IOS?'Zkratka „'+SC+'“ v telefonu zatím není. Postav ji jednou podle návodu dole, pak tu budou dvě tlačítka.':'Na počítači data ze Zdraví nejsou. Načti je v appce na iPhonu, sem se propíšou přes Disk. Tady můžeš vložit text nebo vybrat soubor.'}</p></div><button class="btn pri" id="hp">Vložit data</button>`}
 <textarea id="ht" rows="4" placeholder="Nebo sem vlož text ze zkratky, JSON z Health Auto Export či CSV" aria-label="Data ze Zdraví"></textarea><label class="btn line" for="hf">Vybrat soubor</label><input type="file" id="hf" accept=".json,.csv,.txt" hidden><div id="hm" role="status"></div>
 <details ${has?'':'open'}><summary>Jak zkratku postavit (jednou, asi 15 minut, na iPhonu)</summary><ol class="g"><li>V Kalorických tabulkách zapni propojení s Apple Zdraví. Ve Zdraví zkontroluj, že se v sekci Výživa objevuje energie a bílkoviny.</li><li>Otevři Zkratky, založ novou a pojmenuj ji přesně <b>${SC}</b>.</li><li>Přidej <b>Najít vzorky zdraví</b>: typ Kroky, počáteční datum v posledních 7 dnech, seskupit podle dne.</li><li>Přidej <b>Opakovat s každým</b> a dovnitř <b>Text</b>: <code>steps|[Datum začátku]|[Hodnota]|[Jednotka]</code>. U data zvol vlastní formát <code>yyyy-MM-dd</code>.</li><li>Za opakování dej <b>Přidat do proměnné</b> Data.</li><li>Celý blok zkopíruj a změň typ a první slovo:<br><code>kcal</code> energie ve stravě, <code>protein</code> bílkoviny, <code>carbs</code> sacharidy, <code>fat</code> tuky, <code>weight</code> hmotnost, <code>bf</code> tělesný tuk, <code>active</code> aktivní energie, <code>resting</code> klidová energie, <code>water</code> voda, <code>sleep</code> spánek.</li><li>Nakonec <b>Spojit text</b> (Data, nové řádky) a <b>Zkopírovat do schránky</b>.</li></ol><p class="mut sm">Názvy akcí se můžou podle verze iOS mírně lišit. Webová appka do Zdraví sama nevidí, to Apple dovolí jen nativní aplikaci, proto ta zkratka. Bez stavění to jde přes aplikaci Health Auto Export: export do JSON a tady Vybrat soubor.</p>${IOS&&!has?'<button class="btn line wide" id="hs">Zkratku mám hotovou</button>':''}</details>`);
 const run=tx=>{const m=$('#hm',o);try{const r=parseHealth(tx),pr={};for(const d in r.days){pr[d]={};for(const k in r.days[d])pr[d][k]=day(d)[k]??null}setDays(r.days);LS.set('vz.imp',{d:today(),n:r.n});o._close();render();toast('Načteno '+r.n+' '+pl(r.n,'den','dny','dní')+': '+r.f.join(', ')+'.'+(r.drop?' Přeskočeno '+r.drop+' nesmyslných hodnot.':''),()=>setDays(pr))}catch(e){m.innerHTML='';const n=document.createElement('div');n.className='note bad';n.textContent=e.message;m.append(n)}};
 $('#hs',o)?.addEventListener('click',()=>{LS.set('vz.sc',1);o._close();healthSheet()});
 $('#hp',o).onclick=async()=>{const v=$('#ht',o).value;if(v.trim())return run(v);try{run(await navigator.clipboard.readText())}catch(e){$('#ht',o).focus();toast('Podrž prst v poli a dej Vložit.')}};
 $('#ht',o).addEventListener('paste',()=>setTimeout(()=>run($('#ht',o).value),30));$('#hf',o).onchange=e=>e.target.files[0]?.text().then(run)}

/* ---------- nastavení a první spuštění ---------- */
const bodyF=s=>`${fader('s.heightCm','Výška',s.heightCm,150,210,1,'cm')}${fader('s.age','Věk',s.age,15,80,1,'plain')}`;
function wireS(){['heightCm','age','stepGoal','waterGoal','sleepGoal','weight0','bf0','goalBf'].forEach(k=>SL['s.'+k]=(v,e,end)=>end&&setSettings({[k]:v}));SL['s.act']=v=>setSettings({act:+v})}
const actS=s=>`<div class="f"><span>Kolik se hýbeš mimo gym</span>${seg('s.act',s.act,[[1.35,'Sedím'],[1.45,'Něco nachodím'],[1.6,'Pořád v pohybu']])}</div>`;
function setSheet(){
 const s=S.settings,on=G.on();wireS();
 const o=sheet('Nastavení',`<div class="note"><h3 id="synclab">${Sync.label()}</h3><p>${!on?'Google Disk funguje jen na adrese kudla2002.github.io.':G.signedIn()&&G.token()?'Data se ukládají do souboru „'+FILE+'“ na tvém Disku.':'Přihlas se a data uvidíš na telefonu i počítači. Přihlášení je společné s Kudlife.'}</p>${on&&!G.token()?'<button class="btn pri" style="margin-top:10px" id="gl">Přihlásit Googlem</button>':''}</div>
 ${bodyF(s)}${actS(s)}${fader('s.stepGoal','Cíl kroků',s.stepGoal,4000,16000,500,'steps')}${fader('s.waterGoal','Cíl vody',s.waterGoal,1.5,5,.1,'l1')}${fader('s.sleepGoal','Cíl spánku',s.sleepGoal,6,9.5,.25,'h1')}
 <button class="tg-row" role="switch" aria-checked="${!s.mute}" id="snd"><span>Zvuky</span><span class="sw"></span></button><div class="btns"><button class="btn line" id="bk">Stáhnout zálohu</button><label class="btn line" for="rf">Nahrát zálohu</label><input id="rf" type="file" accept=".json" hidden></div>`);
 const oc=o._close;o._close=()=>{oc();render()};$('#gl',o)?.addEventListener('click',()=>G.login(false));
 $('#snd',o).onclick=e=>{const v=!S.settings.mute;setSettings({mute:v?1:0});e.currentTarget.setAttribute('aria-checked',!v)};
 $('#bk',o).onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({app:'vzestup',v:1,docs:DOCS})],{type:'application/json'}));a.download='vzestup-zaloha-'+today()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)};
 $('#rf',o).onchange=async e=>{try{const j=JSON.parse(await e.target.files[0].text());if(j.app!=='vzestup')throw 0;DOCS=mergeDocs(DOCS,j.docs);persist();o._close();toast('Záloha nahraná.')}catch(x){toast('Tohle není záloha z Vzestupu.')}}}
function onboard(){const s=S.settings;wireS();const o=sheet('Nastav si základ',`<p>Šest posunů a mám z čeho počítat. Kdykoli to změníš v nastavení.</p>${fader('s.weight0','Váha',s.weight0,45,150,.5,'kgx')}${fader('s.bf0','Tuk, odhad',s.bf0,6,45,1,'pct')}${fader('s.goalBf','Cílový tuk',s.goalBf,8,25,1,'pct')}${bodyF(s)}${actS(s)}${slideGo('setup','Posuň a začni')}${G.on()&&!G.token()?'<button class="btn line wide" id="gl2">Už data mám, přihlásit Googlem</button>':''}`);$('#gl2',o)?.addEventListener('click',()=>G.login(false))}
FT.kgx=v=>fmt(v,v%1?1:0)+' kg';
ACT.setup=t=>{setSettings({setup:1});t.closest('.ov')._close();render()};

/* ---------- start ---------- */
$('#dock').innerHTML='<span class="pill"></span>'+TABS.map(([k,i,n])=>`<button data-v="${k}" aria-pressed="${k===UI.tab}">${ic(i)}<span>${n}</span></button>`).join('');
{const h=location.hash.slice(1);if(V[h])UI.tab=h;pressSeg($('#dock'),$(`#dock [data-v=${UI.tab}]`))}
render(1);requestAnimationFrame(loop);loadLetak();
if(!S.settings.setup)onboard();
if(!G.maybeRefresh())Sync.run();
let lastD=today();document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'){flushJ();return}if(lastD!==today()){if(UI.day===lastD)UI.day=today();if(UI.jd===lastD)UI.jd=today();lastD=today();softRender()}if($('.full'))wake();if(!G.maybeRefresh())Sync.run();loadLetak()});
let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>mount(),120)});document.fonts?.ready.then(()=>mount());
if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
try{navigator.storage?.persist?.()}catch(e){}
