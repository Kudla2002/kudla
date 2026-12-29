/* Ovládací prvky: fader, pravítko, posuvný přepínač, posuň-a-začni, grafy, vrstvy */
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const IC={sun:'<path d="M12 3v2M4.6 7.6l1.4 1.2M19.4 7.6 18 8.8M3 15h2M19 15h2M7.5 15a4.5 4.5 0 0 1 9 0M2 19h20"/>',gym:'<path d="M3 9v6M6.5 6v12M17.5 6v12M21 9v6M6.5 12h11"/>',food:'<path d="M6 3v7a2.5 2.5 0 0 0 5 0V3M8.5 12v9M17 21v-7M17 14c-2 0-3-2.5-3-5.500S15.5 3 17 3z"/>',mob:'<circle cx="12" cy="4.5" r="2"/><path d="M12 8v6M5 9c4 1.5 10 1.5 14 0M12 14l-5 6M12 14l5 6"/>',book:'<path d="M5 4.500A1.5 1.5 0 0 1 6.5 3H19v15H6.500A1.5 1.5 0 0 0 5 19.500zm0 15A1.5 1.5 0 0 0 6.5 21H19M9 8h6M9 12h4"/>',gear:'<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.2"/><circle cx="9" cy="17" r="2.2"/>',heart:'<path d="M12 20S4 15 4 9a4 4 0 0 1 8-1.500A4 4 0 0 1 20 9c0 6-8 11-8 11z"/>',x:'<path d="M6 6l12 12M18 6 6 18"/>',go:'<path d="M5 12h13M13 6.500l5.5 5.5-5.5 5.5"/>',l:'<path d="M15 5l-7 7 7 7"/>',r:'<path d="M9 5l7 7-7 7"/>',play:'<path d="M8 5.500v13l11-6.500z"/>',ok:'<path d="M5 12.500l4.5 4.500L19 7.5"/>',plus:'<path d="M12 5v14M5 12h14"/>',edit:'<path d="M4 20h4L19 9l-4-4L4 16z"/>',grip:'<path d="M5 9h14M5 15h14"/>',swap:'<path d="M4 8h14l-3.5-3.500M20 16H6l3.5 3.5"/>',tag:'<path d="M3 12V4h8l10 10-8 8zM7.5 8.500h.01"/>'};
const ic=n=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${IC[n]}</svg>`;
let AC;function beep(f=880,d=.09,g=.06){if(S.settings.mute)return;try{AC??=new(window.AudioContext||window.webkitAudioContext)();AC.resume?.();const o=AC.createOscillator(),v=AC.createGain();o.frequency.value=f;v.gain.setValueAtTime(g,AC.currentTime);v.gain.exponentialRampToValueAtTime(.0001,AC.currentTime+d);o.connect(v).connect(AC.destination);o.start();o.stop(AC.currentTime+d)}catch(e){}}
const buzz=p=>{try{navigator.vibrate?.(p)}catch(e){}};
let toT;function toast(m,undo){const t=$('#toast');t.textContent=m;if(undo){const b=document.createElement('button');b.textContent='Vrátit';b.onclick=()=>{undo();t.classList.remove('on');render()};t.append(b)}t.classList.add('on');clearTimeout(toT);toT=setTimeout(()=>t.classList.remove('on'),undo?6500:Math.max(3200,m.length*60))}
/* hodnoty pro zobrazení */
const FT={sleep:v=>{const h=Math.floor(v+1e-6),m=Math.round((v-h)*60);return v?h+' h'+(m?' '+m:''):'–'},water:v=>v?fmt(v,2).replace(/0$/,'')+' l':'–',steps:v=>v?fmt(v):'–',kcal:v=>v?fmt(v):'–',g:v=>v?fmt(v)+' g':'–',pct:v=>fmt(v)+' %',lvl:v=>v?v+' z 10':'–',s:v=>v?v+' s':'–',cm:v=>fmt(v,v%1?1:0)+' cm',x:v=>v+'×',sets:v=>v+' '+pl(v,'série','série','sérií'),plain:v=>fmx(v),l1:v=>fmt(v,1)+' l',h1:v=>FT.sleep(v),gkg:v=>fmt(v,1)+' g/kg',sec:v=>v>=60?Math.floor(v/60)+':'+String(v%60).padStart(2,'0'):v+' s',kc:v=>fmx(v)+' Kč'};
/* fader(klíč, popisek, hodnota, min, max, krok, formát, {goal,sub}) */
function fader(k,n,v,a,b,s,f,o={}){v=v??0;return`<div class="fd ${o.goal&&v>=o.goal?'hit':''}" role="slider" tabindex="0" aria-label="${esc(n)}" aria-valuemin="${a}" aria-valuemax="${b}" aria-valuenow="${v}" aria-valuetext="${esc(FT[f](v))}" data-k="${k}" data-a="${a}" data-b="${b}" data-s="${s}" data-f="${f}" data-v="${v}" ${o.goal?`data-g="${o.goal}"`:''} style="--p:${clamp((v-a)/(b-a),0,1)}"><i></i>${o.goal&&o.goal<b?`<u style="left:${(o.goal-a)/(b-a)*100}%"></u>`:''}<span>${esc(n)}${o.sub?`<small>${esc(o.sub)}</small>`:''}</span><b>${esc(FT[f](v))}</b></div>`}
const rq=(v,s)=>Number((Math.round(v/s)*s).toFixed(4));
function setF(e,v,emit){const d=e.dataset,a=+d.a,b=+d.b;v=clamp(rq(v,+d.s),a,b);if(v!==+d.v){d.v=v;e.setAttribute('aria-valuenow',v);e.setAttribute('aria-valuetext',FT[d.f](v));$('b',e).textContent=FT[d.f](v);if(d.g){const w=e.classList.contains('hit'),n=v>=+d.g;e.classList.toggle('hit',n);if(n&&!w)buzz(18)}if(emit)SL[d.k]?.(v,e,false)}e.style.setProperty('--p',clamp((v-a)/(b-a),0,1));return v}
let FD=null;
document.addEventListener('pointerdown',ev=>{
 const f=ev.target.closest('.fd');if(f&&ev.button===0){FD={f,x:ev.clientX,v0:+f.dataset.v,w:f.clientWidth,on:false,id:ev.pointerId};return}
 const kn=ev.target.closest('.sg button');if(kn&&ev.button===0){const g=kn.parentElement;kn.setPointerCapture(ev.pointerId);FD={g,kn,x:ev.clientX,max:g.clientWidth-68,on:true};g.classList.add('drag');return}
 const s=ev.target.closest('.seg');if(s&&ev.target.closest('button'))FD={s,x:ev.clientX};
 const r=ev.target.closest('.rs');if(r&&ev.pointerType==='mouse'){ev.preventDefault();FD={r,x:ev.clientX,l:r.scrollLeft,vx:0,lx:ev.clientX,t:performance.now()}}
});
document.addEventListener('pointermove',ev=>{
 if(!FD)return;const dx=ev.clientX-FD.x;
 if(FD.f){if(!FD.on&&Math.abs(dx)>5){FD.on=true;FD.x=ev.clientX;FD.f.classList.add('drag');try{FD.f.setPointerCapture(FD.id)}catch(e){}return}if(FD.on){const d=FD.f.dataset;setF(FD.f,FD.v0+(ev.clientX-FD.x)/FD.w*(d.b-d.a),true)}}
 else if(FD.g){const x=clamp(dx,0,FD.max);FD.p=x/FD.max;FD.g.style.setProperty('--x',x+'px')}
 else if(FD.s&&Math.abs(dx)>6){FD.s.classList.add('drag');const b=document.elementFromPoint(ev.clientX,FD.s.getBoundingClientRect().top+20)?.closest('button');if(b&&b.parentElement===FD.s&&b.getAttribute('aria-pressed')!=='true'){pressSeg(FD.s,b);FD.b=b;buzz(6)}}
 else if(FD.r){const n=performance.now();FD.vx=(FD.lx-ev.clientX)/Math.max(1,n-FD.t);FD.lx=ev.clientX;FD.t=n;FD.r.scrollLeft=FD.l-dx}
});
function endP(ev){
 const F=FD;FD=null;if(!F)return;
 if(F.f){F.f.classList.remove('drag');if(ev.type==='pointercancel'){if(F.on)SL[F.f.dataset.k]?.(+F.f.dataset.v,F.f,true);return}if(!F.on){const r=F.f.getBoundingClientRect(),d=F.f.dataset;setF(F.f,+d.a+(ev.clientX-r.left)/r.width*(d.b-d.a),true)}SL[F.f.dataset.k]?.(+F.f.dataset.v,F.f,true)}
 else if(F.g){F.g.classList.remove('drag');if(F.p>.8)fireSG(F.g,F.max);else F.g.style.setProperty('--x','0px')}
 else if(F.s){F.s.classList.remove('drag');if(F.b){F.s._sk=1;setTimeout(()=>F.s._sk=0,60);SL[F.s.dataset.k]?.(F.b.dataset.v,F.s,true)}}
 else if(F.r){let v=F.vx*16;const g=()=>{if(Math.abs(v)<.4)return;F.r.scrollLeft+=v;v*=.94;requestAnimationFrame(g)};g()}
}
document.addEventListener('pointerup',endP);document.addEventListener('pointercancel',endP);
function fireSG(g,max=g.clientWidth-68){if(g.classList.contains('done'))return;g.classList.add('done');g.style.setProperty('--x',max+'px');buzz([12,30,24]);beep(660,.08);setTimeout(()=>beep(990,.14),90);setTimeout(()=>{ACT[g.dataset.go]?.(g);setTimeout(()=>{if(g.isConnected){g.classList.remove('done');g.style.setProperty('--x','0px')}},500)},RM?0:300)}
const slideGo=(go,t,data='')=>`<div class="sg" data-go="${go}" ${data}><em>${esc(t)}</em><button aria-label="${esc(t)}">${ic('go')}</button></div>`;
/* přepínač */
const seg=(k,v,o,cls='')=>`<div class="seg ${cls}" data-k="${k}" role="group"><span class="pill"></span>${o.map(([a,b])=>`<button data-v="${a}" aria-pressed="${String(a)===String(v)}">${b}</button>`).join('')}</div>`;
function place(s){const b=$('button[aria-pressed=true]',s),p=$('.pill',s);if(!p)return;p.style.opacity=b?1:0;if(b){s.style.setProperty('--x',b.offsetLeft+'px');s.style.setProperty('--w',b.offsetWidth+'px')}}
function pressSeg(s,b){$$('button',s).forEach(z=>z.setAttribute('aria-pressed',z===b));place(s)}
/* pravítko */
function ruler(k,n,v,a,b,s,u,o={}){const px=o.px||13,mj=o.maj||10,N=Math.round((b-a)/s);let l='';for(let i=0;i<=N;i++){const z=rq(a+i*s,s);if(Math.abs(z/(s*mj)-Math.round(z/(s*mj)))<1e-6)l+=`<span style="left:${i*px}px">${fmx(z)}</span>`}
 return`<div class="rlw"><label><span>${esc(n)}</span><input id="r-${k}" inputmode="decimal" value="${fmx(v)}" autocomplete="off"><span>${u}</span></label><div class="rl" data-k="${k}" data-a="${a}" data-b="${b}" data-s="${s}" data-px="${px}" data-v="${v}"><div class="rs" tabindex="-1"><div class="rt" style="width:${N*px}px;--px:${px}px;--maj:${mj};background-position:${-1-0}px 6px,${-1-((a/s)%mj)*px}px 6px">${l}</div></div></div></div>`}
const setR=(e,v,sm)=>{const d=e.dataset;v=clamp(rq(v,+d.s),+d.a,+d.b);d.v=v;e._t=performance.now();$('.rs',e).scrollTo({left:(v-d.a)/d.s*d.px,behavior:sm&&!RM?'smooth':'instant'});const i=$('#r-'+d.k);if(i&&document.activeElement!==i)i.value=fmx(v)};
document.addEventListener('scroll',ev=>{const s=ev.target;if(!s.classList?.contains('rs'))return;const e=s.parentElement,d=e.dataset;if(performance.now()-(e._t||0)<450){clearTimeout(e._e);return}const v=clamp(rq(+d.a+s.scrollLeft/d.px*d.s,+d.s),+d.a,+d.b);if(v!==+d.v){d.v=v;const i=$('#r-'+d.k);if(i&&document.activeElement!==i)i.value=fmx(v);buzz(3);SL[d.k]?.(v,e,false)}clearTimeout(e._e);e._e=setTimeout(()=>{if(!FD?.r){setR(e,+d.v,1);SL[d.k]?.(+d.v,e,true)}},140)},true);
document.addEventListener('input',ev=>{const i=ev.target;if(i.id?.startsWith('r-')){const e=i.closest('.rlw').querySelector('.rl'),v=num(i.value);if(v!=null&&v>=+e.dataset.a&&v<=+e.dataset.b){setR(e,v);SL[e.dataset.k]?.(+e.dataset.v,e,true)}}});
document.addEventListener('focusin',ev=>{if(ev.target.id?.startsWith('r-'))ev.target.select()});
/* klávesnice */
document.addEventListener('keydown',ev=>{const f=ev.target.closest?.('.fd');if(f){const d=f.dataset,s=+d.s*(ev.shiftKey?5:1),m={ArrowRight:s,ArrowUp:s,ArrowLeft:-s,ArrowDown:-s}[ev.key];if(m||ev.key==='Home'||ev.key==='End'){ev.preventDefault();setF(f,ev.key==='Home'?+d.a:ev.key==='End'?+d.b:+d.v+m,true);clearTimeout(f._k);f._k=setTimeout(()=>SL[d.k]?.(+d.v,f,true),350)}}if(ev.key==='Escape')$$('.ov,.full').pop()?._close?.()});
/* vrstvy */
function sheet(title,html,after){const o=document.createElement('div');o.className='ov';o.innerHTML=`<div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="hd rowb"><h2>${esc(title)}</h2><button class="ico" data-close aria-label="Zavřít">${ic('x')}</button></div><div class="stack">${html}</div></div>`;const back=document.activeElement;o._close=()=>{o.remove();if(!$('.ov,.full'))document.body.style.overflow='';back?.focus?.({preventScroll:true})};o.onclick=e=>{if(e.target===o||e.target.closest('[data-close]'))o._close()};document.body.append(o);document.body.style.overflow='hidden';after?.(o);mount(o);$('[data-close]',o).focus({preventScroll:true});return o}
const repaint=(o,html)=>{const st=$('.sheet',o).scrollTop;$('.stack',o).innerHTML=html;mount(o);$('.sheet',o).scrollTop=st};
function mount(r=document){$$('.seg',r).forEach(place);$$('.rl',r).forEach(e=>setR(e,+e.dataset.v));$$('[data-chart]',r).forEach(e=>e._draw?.())}
/* graf: jedna řada, body + trend, tažením odečet */
function chart(el,o){
 el._draw=()=>{const W=el.clientWidth,H=el.clientHeight;if(!W)return;const p=o.pts;if(!p.length||(!o.bars&&p.length<2)){el.innerHTML=`<div class="empty">${esc(o.empty)}</div>`;el.style.height='auto';return}
  const L=6,R=o.bars?6:46,T=22,B=24,ys=p.flatMap(q=>[q.y,q.t??q.y]).filter(v=>v!=null).concat(o.goal??[]);let lo=o.bars?0:Math.min(...ys),hi=Math.max(...ys);const pad=(hi-lo)*.14||1;if(!o.bars)lo-=pad;hi+=pad;
  const x0=p[0].x,x1=p[p.length-1].x,bw=(W-L-R)/p.length,X=o.bars?((q,i)=>L+bw*(i+.5)):(q=>L+(q.x-x0)/(x1-x0||1)*(W-L-R)),Y=v=>T+(hi-v)/(hi-lo)*(H-T-B);let s='';
  if(o.goal!=null)s+=`<line x1="${L}" x2="${W-6}" y1="${Y(o.goal)}" y2="${Y(o.goal)}" stroke="#a3c0bd" stroke-dasharray="3 5"/><text x="${L}" y="${Y(o.goal)-6}">cíl ${o.f(o.goal)}</text>`;
  if(o.bars)p.forEach((q,i)=>{if(q.y!=null){const y=Y(q.y),w=Math.min(26,bw-3);s+=`<path d="M${X(q,i)-w/2} ${H-B}V${y+5}q0-5 5-5h${w-10}q5 0 5 5V${H-B}z" fill="${q.d===today()?'#ffb46a':'#2f9a94'}"/>`}else s+=`<circle cx="${X(q,i)}" cy="${H-B-4}" r="2" fill="#5d8886"/>`});
  else{if(p[0].t!=null)s+=p.map(q=>`<circle cx="${X(q)}" cy="${Y(q.y)}" r="3" fill="#7fa9a7" opacity=".7"/>`).join('');const d=p.map((q,i)=>(i?'L':'M')+X(q).toFixed(1)+' '+Y(q.t??q.y).toFixed(1)).join(''),z=p[p.length-1];s+=`<path d="${d}L${X(z)} ${H-B}L${X(p[0])} ${H-B}z" fill="#ffb46a" opacity=".1"/><path d="${d}" fill="none" stroke="#ffb46a" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${X(z)}" cy="${Y(z.t??z.y)}" r="5.5" fill="#ffb46a" stroke="#0e3a40" stroke-width="2"/><text x="${X(z)+10}" y="${Y(z.t??z.y)+5}" style="fill:#f1f7f2;font-weight:600">${o.f(z.t??z.y)}</text>`}
  s+=`<text x="${L}" y="${H-4}">${dS(p[0].d)}</text><text x="${o.bars?W-6:X(p[p.length-1])}" y="${H-4}" text-anchor="end">${dS(p[p.length-1].d)}</text><g class="cur"></g>`;
  el.innerHTML=`<svg role="img" aria-label="${esc(o.label)}">${s}</svg><div class="tip" hidden></div>`;const tip=$('.tip',el),cur=$('.cur',el);
  const mv=e=>{const mx=e.clientX-el.getBoundingClientRect().left;let b=0;p.forEach((q,i)=>{if(Math.abs(X(q,i)-mx)<Math.abs(X(p[b],b)-mx))b=i});const q=p[b],cx=X(q,b);tip.hidden=false;tip.textContent=dS(q.d)+' · '+(q.y==null?'nezapsáno':o.f(q.y)+(q.t!=null?' (trend '+o.f(q.t)+')':''));tip.style.left=clamp(cx,70,W-70)+'px';cur.innerHTML=`<line x1="${cx}" x2="${cx}" y1="${T}" y2="${H-B}" stroke="#f1f7f2" opacity=".5"/>`};
  el.onpointermove=mv;el.onpointerdown=mv;el.onpointerleave=()=>{tip.hidden=true;cur.innerHTML=''}};
 el.dataset.chart=1;el._draw()}
