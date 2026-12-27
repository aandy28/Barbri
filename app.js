{
const D=window.DECKS, app=document.getElementById('app'), KEY='sqe1-progress';
const SES=[,['FLK1','Session 1'],['FLK1','Session 2'],['FLK2','Session 1'],['FLK2','Session 2']];
const SIT={jan:['January 2027',[2027,0,11],[2027,0,18],'11 September 2026'],jul:['July 2027',[2027,6,12],[2027,6,19],'12 March 2027']};
const SECS=108, GAP=[0,1,3,7,14,30]; // seconds per question; days before a card in box n returns
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const today=()=>{const d=new Date();return Math.round(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5)};
const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const pl=(n,w)=>n+' '+w+(n===1?'':'s');

let S={c:{},q:{},sit:'jan'};
try{S={...S,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};

const all=(k,ds=D)=>ds.flatMap(d=>d[k].map((x,i)=>({k:d.id+':'+i,d,x})));
const due=ds=>all('c',ds).filter(o=>!S.c[o.k]||S.c[o.k].d<=today());
const wrong=()=>all('q').filter(o=>S.q[o.k]&&!S.q[o.k].last);
const right=ds=>all('q',ds).filter(o=>S.q[o.k]&&S.q[o.k].last).length;
const mark=(k,ok)=>{const r=S.q[k]||(S.q[k]={r:0,w:0});ok?r.r++:r.w++;r.last=ok?1:0;save()};

let run=null, timer=null;
const show=h=>{app.innerHTML=h;scrollTo(0,0)};
const page=(title,sub,body)=>`<section class="band"><div class="in stack"><div><h1>${title}</h1>${sub?`<p class="small" style="margin-top:8px">${sub}</p>`:''}</div>${body}</div></section>`;
const bow='<svg viewBox="0 0 88 64" aria-hidden="true"><path d="M42 34 30 62l10-5 6 6 2-28zM46 34l14 27-3-11 11 2z" fill="#b82c62"/><path d="M44 31C30 4 4 4 6 22c2 16 24 14 38 9ZM44 31C58 4 84 4 82 22c-2 16-24 14-38 9Z" fill="#e0457f" stroke="#b82c62" stroke-width="2"/><path d="M40 29C30 17 16 13 14 21c0 8 14 10 26 8ZM48 29c10-12 24-16 26-8 0 8-14 10-26 8Z" fill="#b82c62"/><rect x="36" y="22" width="16" height="18" rx="5" fill="#f06a9b" stroke="#b82c62" stroke-width="2"/></svg>';

function item(d){const n=d.q.length,r=right([d]);
  return `<li><a href="#${d.id}">${esc(d.t)}<span>${r} of ${n} right</span><div class="bar"><i style="width:${100*r/n}%"></i></div></a></li>`}

function home(){
  const nq=all('q').length, seen=Object.keys(S.q).length, s=SIT[S.sit]||SIT.jan;
  const left=([y,m,d])=>Math.round(Date.UTC(y,m,d)/864e5)-today();
  const n1=left(s[1]), n2=left(s[2]), days=n=>n>0?pl(n,'day'):n>-5?'Now':'Passed';
  const eth=D.find(d=>d.id==='eth');
  show(`<section class="band hero"><div class="in stack"><h1>Your SQE1 briefs</h1>
  <p>${nq} practice questions and ${all('c').length} flashcards, bundled the way the exam groups them from January 2027.</p>
  <div class="row" role="group" aria-label="Your sitting">${Object.entries(SIT).map(([k,v])=>`<button data-sit="${k}" aria-pressed="${S.sit===k}">${v[0]}</button>`).join('')}</div>
  <div class="nums"><div><b>${days(n1)}</b>to the FLK1 window</div><div><b>${days(n2)}</b>to the FLK2 window</div><div><b>${seen} of ${nq}</b>questions tried</div><div><b>${right(D)}</b>right last time</div></div>
  <p class="small">This sitting tests the law as it stood on ${s[3]}.</p></div></section>
  <section class="band"><div class="in briefs">${[1,2,3,4].map(n=>`<article class="brief"><header><small>${SES[n][0]}</small><h2>${SES[n][1]}</h2></header><div class="tape">${bow}</div><ul>${D.filter(d=>d.s.includes(n)).map(item).join('')}</ul><footer><a class="b p" href="#session-${n}">Practise this session</a></footer></article>`).join('')}
  </div></section>
  <section class="band hero"><div class="in stack"><h2>Ethics can appear in any session</h2><div class="brief" style="padding:8px 0"><ul>${item(eth)}</ul></div>
  <p class="small">Unofficial revision aid, not connected with or taken from BARBRI or the SRA. Check anything important against your course materials. Progress is saved in this browser only.</p>
  <div class="row"><button id="reset">Clear my progress</button></div></div></section>`);
  app.querySelectorAll('[data-sit]').forEach(b=>b.onclick=()=>{S.sit=b.dataset.sit;save();home()});
  const r=document.getElementById('reset');
  r.onclick=()=>{if(r.dataset.sure){S={c:{},q:{},sit:S.sit};save();home()}else{r.dataset.sure=1;r.textContent='Tap again to clear everything'}};
}

function deck(d){
  const w=d.s[0]?d.s.map(n=>SES[n].join(', ')).join(' and '):'Any session of either paper', n=due([d]).length;
  show(page(esc(d.t),w,`<div class="row"><button class="p" id="dq">Practise 10 questions</button><button id="dc">${n?`Study ${pl(n,'card')} due`:'Go through all cards'}</button></div>
  <h2 style="margin-top:20px">Key rules</h2><div>${d.c.map(c=>`<details><summary>${esc(c[0])}</summary><p>${esc(c[1])}</p></details>`).join('')}</div>`));
  document.getElementById('dq').onclick=()=>startQ(pick([d],10),{title:esc(d.t),back:d.id});
  document.getElementById('dc').onclick=()=>cards(n?due([d]):all('c',[d]),d.t,d.id);
}

// Unseen questions first, then ones last answered wrongly, then the rest
function pick(ds,n){const rank=o=>!S.q[o.k]?0:S.q[o.k].last?2:1;return shuf(all('q',ds)).sort((a,b)=>rank(a)-rank(b)).slice(0,n)}

function cards(list,title,back){
  if(!list.length)return show(page('No cards due','Cards come back after 1, 3, 7, 14 and 30 days as you get them right.','<div><a class="b p" href="#home">Back to subjects</a></div>'));
  const total=new Set(list.map(o=>o.k)).size; let todo=shuf(list), open=false; const done=new Set();
  const draw=()=>{
    if(!todo.length){run=null;return show(page('Cards done',`You went through ${pl(total,'card')}.`,`<div class="row"><a class="b p" href="#home">Back to subjects</a></div>`))}
    const o=todo[0];
    show(page(esc(title),`${done.size} of ${total} learned`,`<button class="card flip" id="flip" aria-expanded="${open}"><b>${esc(o.x[0])}</b>${open?`<hr><span>${esc(o.x[1])}</span>`:'<span class="small">Say the answer, then tap to check</span>'}</button>
    ${title===o.d.t?'':`<small>${esc(o.d.t)}</small>`}<div class="row">${open?'<button id="again">Show me again</button><button class="p" id="got">I knew it</button>':''}</div>`));
    const f=document.getElementById('flip');f.onclick=()=>{open=!open;draw()};f.focus({preventScroll:true});
    if(open){document.getElementById('again').onclick=()=>rate(0);document.getElementById('got').onclick=()=>rate(1)}
  };
  const rate=ok=>{const o=todo.shift(), r=S.c[o.k]||{b:0};
    if(ok){if(!r.miss||r.miss!==today())r.b=Math.min(r.b+1,5);else r.b=1;r.d=today()+GAP[r.b];done.add(o.k)}else{r.b=0;r.d=today();r.miss=today();todo.push(o)}
    S.c[o.k]=r;save();open=false;draw()};
  run={key:k=>{if(open&&k==='1')rate(0);if(open&&k==='2')rate(1)}};
  draw();
}

function startQ(list,o){
  if(!list.length)return show(page('No mistakes to review','Questions you get wrong collect here until you get them right.','<div><a class="b p" href="#home">Back to subjects</a></div>'));
  const items=list.map(q=>({...q,opts:shuf([q.x[1],...q.x[2]]),a:null})), end=o.timed?Date.now()+items.length*SECS*1e3:0;
  let i=0;
  const clock=()=>{const s=Math.max(0,Math.round((end-Date.now())/1e3)),e=document.getElementById('clock');if(e)e.textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0');if(!s)finish()};
  const finish=()=>{clearInterval(timer);run=null;if(o.timed)items.forEach(q=>mark(q.k,q.a===q.x[1]));results(items,o)};
  const answer=v=>{const q=items[i];if(!v||(q.a&&!o.timed))return;q.a=v;if(!o.timed)mark(q.k,v===q.x[1]);draw(true)};
  const draw=keep=>{
    const q=items[i], y=scrollY, told=q.a&&!o.timed, last=i===items.length-1;
    show(page(o.title,`Question ${i+1} of ${items.length}${o.timed?' · <span id="clock"></span> left':''}`,
    `<div class="card"><p class="q">${esc(q.x[0])}</p><div class="opts">${q.opts.map((t,n)=>{const c=told?(t===q.x[1]?'ok':t===q.a?'no':''):t===q.a?'sel':'';
      return `<button data-n="${n}" class="${c}" ${told?'disabled':''} ${o.timed?`aria-pressed="${t===q.a}"`:''} ${o.timed?'style="background:'+(t===q.a?'var(--wash)':'transparent')+';color:var(--ink)"':''}><b>${'ABCDE'[n]}</b><span>${esc(t)}${c==='ok'?'<em>Correct</em>':c==='no'?'<em>Your answer</em>':''}</span></button>`}).join('')}</div>
    ${told?`<p class="why" role="status"><b>${q.a===q.x[1]?'Right.':'Not this time.'}</b> ${esc(q.x[3])}</p>`:''}</div>
    <div class="row">${i&&o.timed?'<button id="prev">Previous</button>':''}${told||o.timed?`<button class="p" id="next">${last?'Finish':'Next question'}</button>`:''}</div>`));
    if(keep)scrollTo(0,y);
    app.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>answer(q.opts[b.dataset.n]));
    const nx=document.getElementById('next'), pv=document.getElementById('prev');
    if(nx){nx.onclick=()=>{if(last)finish();else{i++;draw()}};if(keep)nx.focus({preventScroll:true})}
    if(pv)pv.onclick=()=>{i--;draw()};
    if(o.timed)clock();
  };
  run={key:k=>{const n='12345'.indexOf(k);if(n>=0)answer(items[i].opts[n])}};
  clearInterval(timer);draw();if(o.timed)timer=setInterval(clock,500);
}

function results(items,o){
  const ok=q=>q.a===q.x[1], n=items.filter(ok).length, by={};
  items.forEach(q=>{const b=by[q.d.id]||(by[q.d.id]={t:q.d.t,n:0,r:0});b.n++;if(ok(q))b.r++});
  const miss=items.filter(q=>!ok(q));
  show(page(`${n} out of ${items.length}`,o.title+(o.timed?'. The real pass mark is set for each sitting, so treat this as a guide to weak spots.':''),
  `${Object.keys(by).length>1?`<div class="brief" style="max-width:760px;padding:8px 0"><ul>${Object.entries(by).map(([id,b])=>`<li><a href="#${id}">${esc(b.t)}<span>${b.r} of ${b.n}</span><div class="bar"><i style="width:${100*b.r/b.n}%"></i></div></a></li>`).join('')}</ul></div>`:''}
  ${miss.length?`<h2 style="margin-top:12px">Go over these</h2><div>${miss.map(q=>`<details><summary>${esc(q.x[0])}</summary>${q.a?`<p>You chose: ${esc(q.a)}</p>`:'<p>Not answered</p>'}<p><b>${esc(q.x[1])}</b></p><p>${esc(q.x[3])}</p></details>`).join('')}</div>`:''}
  <div class="row"><button class="p" id="more">Practise again</button><a class="b" href="#home">Back to subjects</a></div>`));
  document.getElementById('more').onclick=route;
}

function session(n){
  const ds=D.filter(d=>d.s.includes(n)||d.id==='eth'), max=all('q',ds).length, name=SES[n].join(', ');
  show(page(name,ds.map(d=>esc(d.t)).join(', '),`<p>Subjects are mixed, as in the exam. Timed practice allows ${SECS} seconds a question, the same pace as the real 85 questions in 2 hours 33 minutes, and shows answers at the end.</p>
  <div class="row"><button class="p" data-t="1" data-c="20">Timed, 20 questions</button><button data-t="1" data-c="${max}">Timed, all ${max}</button><button data-t="" data-c="20">Untimed, answers as you go</button></div>`));
  app.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>startQ(shuf(pick(ds,+b.dataset.c)),{title:name,timed:!!b.dataset.t}));
}

function route(){
  clearInterval(timer);run=null;
  const h=location.hash.slice(1), d=D.find(x=>x.id===h), m=h.match(/^session-([1-4])$/);
  if(d)deck(d);else if(m)session(+m[1]);
  else if(h==='cards')cards(shuf(due(D)).slice(0,20),'Cards due','home');
  else if(h==='mistakes')startQ(shuf(wrong()).slice(0,20),{title:'Mistakes'});
  else home();
}
addEventListener('hashchange',()=>{route();app.focus({preventScroll:true})});
addEventListener('keydown',e=>{if(run&&!e.ctrlKey&&!e.metaKey&&!e.altKey)run.key(e.key)});
route();
}
