// UOWD Prep v2 — оболочка приложения: маршруты, прогресс, страницы.
(function(){
const $=s=>document.querySelector(s);
const app=$('#app');
const esc=window.EX.esc;
const KEY='uowd-prep-v2';
const def=()=>({ex:{},cards:{},story:{},lab:{},labBest:{},exam:{},xp:0,streak:{d:'',n:0},days:{},check:{},game:null,theme:'',t:0});
let S;
try{S=Object.assign(def(),JSON.parse(localStorage.getItem(KEY)||'null')||{});
 if(!localStorage.getItem(KEY)){const o=JSON.parse(localStorage.getItem('uowd-prep-v1')||'null');if(o){S.xp=o.xp||0;S.streak=o.streak||S.streak}}}catch(e){S=def()}
const ds=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const today=()=>ds(new Date());
const pct=x=>Math.round(x*100);

/* ---------- хранение: сразу в localStorage, затем в облако, если доступно ---------- */
let dbDoc=null,writing=false,again=false,saveT=null,synced=false;
function save(){S.t=Date.now();try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}clearTimeout(saveT);saveT=setTimeout(push,1500);chip()}
async function push(){if(!dbDoc)return;if(writing){again=true;return}writing=true;try{await dbDoc.set({s:JSON.stringify(S),t:S.t})}catch(e){}writing=false;if(again){again=false;push()}}
(async()=>{try{
 if(!window.claude||!window.claude.use)return;
 const db=await window.claude.use('db'),u=await window.claude.use('user');if(!db||!u)return;
 const id=await u.id();if(!id)return;
 dbDoc=db.doc('data/users/'+id+'/progress');
 const snap=await dbDoc.get();
 if(snap.exists){const r=snap.data();if(r&&r.t>S.t){try{const o=JSON.parse(r.s);if(!o.ex){o.ex={};o.game=null;o.cards={}}if(o.game&&!Array.isArray(o.game.v))o.game=null;S=Object.assign(def(),o);localStorage.setItem(KEY,r.s)}catch(e){}if(!location.hash.startsWith('#game'))route()}}
 else push();
 synced=true;chip();
}catch(e){}})();

/* ---------- XP, ранги, серия ---------- */
const RANKS=[[0,'Абитуриент'],[300,'Первокурсник'],[900,'Стажёр'],[2000,'Аналитик'],[4000,'Менеджер'],[7000,'Директор'],[11000,'Основатель'],[16000,'Магнат']];
const rank=x=>{let r=RANKS[0],n=null;for(let i=0;i<RANKS.length;i++){if(x>=RANKS[i][0]){r=RANKS[i];n=RANKS[i+1]||null}}return{r,n}};
function addXP(n){S.xp+=n;const d=today();S.days[d]=(S.days[d]||0)+n;
 if(S.streak.d!==d){const y=new Date();y.setDate(y.getDate()-1);S.streak.n=S.streak.d===ds(y)?S.streak.n+1:1;S.streak.d=d}save()}
function chip(){const c=$('#xpchip');if(!c)return;const{r}=rank(S.xp);c.innerHTML=`<b>${S.xp.toLocaleString('ru-RU')}</b> XP · ${r[1]}${S.streak.n?` · серия ${S.streak.n}`:''}`;c.title=synced?'Прогресс сохраняется в облаке':'Прогресс сохраняется в этом браузере'}

/* ---------- данные ---------- */
const CUR=window.CURRICULUM,SUBJ=window.SUBJ;
const allSubj=CUR.flatMap(y=>y.subjects.map(s=>({...s,y:y.y,built:!!SUBJ[s.id]})));
CUR.forEach(y=>y.subjects.forEach(s=>s.built=!!SUBJ[s.id]));
const WK=i=>`Недели ${i*2+1}–${i*2+2}`;
const subj=id=>allSubj.find(s=>s.id===id);
const LINE={1:'var(--y1)',2:'var(--y2)',3:'var(--y3)'};
const exIds=(sid,w)=>SUBJ[sid].weeks[w].x.map((_,i)=>`${sid}.${w}.${i}`);
const weekProg=(sid,w)=>{const ids=exIds(sid,w);return ids.filter(i=>S.ex[i]).length/ids.length};
const subjProg=sid=>{if(!SUBJ[sid])return 0;const w=SUBJ[sid].weeks;return w.reduce((s,_,i)=>s+weekProg(sid,i),0)/w.length};
const onDone=(id,good,first,shown)=>{if(shown){if(!S.ex[id]){S.ex[id]=0;save()}return}if(good&&!S.ex[id]){S.ex[id]=first?1:2;addXP(first?10:5);refreshLocal()}};
let refreshLocal=()=>{};
function mountEx(box,x,id){return EX.mount(box,x,id.replace(/\./g,'-'),{state:S.ex[id]?1:0,onDone:(_,g,f,sh)=>onDone(id,g,f,sh)})}
function exList(list,prefix){return list.map((x,i)=>`<div class="exw" data-ex="${prefix}.${i}"></div>`).join('')}
function mountAll(root,list,prefix){root.querySelectorAll(`[data-ex^="${prefix}."]`).forEach(b=>{const i=+b.dataset.ex.split('.').pop();mountEx(b,list[i],b.dataset.ex)})}
const grade=p=>p>=85?'HD':p>=75?'D':p>=65?'C':p>=50?'P':'F';

/* ---------- метро-карта программы ---------- */
const SHORT={ob:'Орг. поведение',hrm:'HR',cb:'Потребители',ops:'Операции',cfin:'Корп. финансы',ana:'Аналитика',dig:'Цифр. бизнес',macc:'Упр. учёт',strat:'Стратегия',ib:'Межд. бизнес',nvc:'Новый бизнес',pm:'Проекты',lead:'Лидерство',sus:'ESG',mstr:'Марк. стратегия',cap:'Капстоун'};
function metroMap(big){
 const rows=[{y:1,yy:70,dir:1},{y:2,yy:180,dir:-1},{y:3,yy:290,dir:1}];
 const xs=[80,170,260,350,440,530,620,710];
 let lines='',st='';
 rows.forEach((r,k)=>{const ss=CUR[k].subjects;const xx=r.dir>0?xs:xs.slice().reverse();
  let d=`M${xx[0]} ${r.yy} L${xx[7]} ${r.yy}`;
  if(k===0)d+=` L770 70 Q820 70 820 120 L820 130 Q820 180 770 180 L710 180`;
  if(k===1)d+=` L30 180 Q0 180 0 210 L0 260 Q0 290 30 290 L80 290`;
  if(k===2)d+=` L820 290`;
  if(k===0)d=`M40 70 `+d.slice(d.indexOf('L'));
  lines+=`<path d="${d}" stroke="${LINE[r.y]}" class="mline"/>`;
  ss.forEach((s,i)=>{const x=xx[i],p=subjProg(s.id),C=2*Math.PI*11;
   st+=`<a href="#s/${s.id}" class="mst ${s.built?'':'soon'}" aria-label="${esc(s.ru)}"><circle cx="${x}" cy="${r.yy}" r="11" class="mdot" style="stroke:${LINE[r.y]}"/>${p>0?`<circle cx="${x}" cy="${r.yy}" r="11" class="mprog" style="stroke:${LINE[r.y]}" stroke-dasharray="${(C*p).toFixed(1)} ${C}" transform="rotate(-90 ${x} ${r.yy})"/>`:''}
   <text x="${x}" y="${r.yy+(k===1?-22:30)}" text-anchor="middle" class="mcode">${esc(SHORT[s.id]||s.code)}</text></a>`})});
 return `<div class="mapscroll"><svg viewBox="-10 20 880 310" class="metro" role="img" aria-label="Карта программы BBA: три линии — три курса">${lines}${st}
 <g class="term"><rect x="820" y="276" width="44" height="28" rx="4"/><text x="842" y="295" text-anchor="middle">GRAD</text></g>
 <text x="40" y="40" class="mline-l" style="fill:var(--y1)">1 КУРС</text><text x="60" y="214" class="mline-l" style="fill:var(--y2)">2 КУРС</text><text x="60" y="268" class="mline-l" style="fill:var(--y3)">3 КУРС</text></svg></div>`}

/* ---------- страницы ---------- */
const V={};
const head=(eyebrow,title,lead,col)=>`<section class="phead" style="--lc:${col||'var(--gold)'}"><div class="wrap"><span class="eyebrow">${eyebrow}</span><h1>${title}</h1>${lead?`<p class="lead">${lead}</p>`:''}</div></section>`;

V.home=()=>{
 const{r,n}=rank(S.xp);const solved=Object.values(S.ex).filter(Boolean).length;const total=Object.keys(SUBJ).reduce((s,k)=>s+SUBJ[k].weeks.reduce((a,w)=>a+w.x.length,0),0);
 let next=null;for(const s of allSubj){if(!SUBJ[s.id])continue;const w=SUBJ[s.id].weeks.findIndex((_,i)=>weekProg(s.id,i)<1);if(w>=0){next={s,w};break}}
 const d=today(),todayXP=S.days[d]||0,gs=window.GAME.summary({load:()=>S.game});
 const labsDone=Object.keys(S.labBest).length,storiesDone=Object.values(S.story).filter(x=>x.done).length;
 return `<section class="hero"><div class="wrap"><div class="hero-t"><span class="eyebrow">UOWD · Bachelor of Business Administration</span><h1>Твой маршрут до диплома и своего бизнеса в Дубае</h1><p class="lead">Три линии — три курса. Каждая станция — предмет: конспекты по неделям, разборы, задачи с автопроверкой, экзамены. Плюс реальные истории, проекты-симуляции и бизнес-игра.</p></div>
 ${metroMap(true)}</div></section>
 <section class="wrap band"><div class="stats">
  <div class="stat"><span>Ранг</span><b>${r[1]}</b><small>${n?`до «${n[1]}» ${n[0]-S.xp} XP`:'максимум'}</small></div>
  <div class="stat"><span>Задач решено</span><b>${solved} / ${total}</b><small>курс 1</small></div>
  <div class="stat"><span>Серия</span><b>${S.streak.n} дн.</b><small>сегодня ${todayXP} XP</small></div>
  <div class="stat"><span>Проекты</span><b>${labsDone} / ${LABS.length}</b><small>историй пройдено: ${storiesDone}</small></div></div></section>
 <section class="wrap band grid2">
  <div class="sign red"><span class="eyebrow">Следующая станция</span>${next?`<h2>${esc(next.s.code==='200-level'||next.s.code==='300-level'?next.s.title:next.s.code)} · ${WK(next.w)}</h2><p>${esc(SUBJ[next.s.id].weeks[next.w].t)} — ${esc(next.s.ru)}</p><a class="btn primary" href="#w/${next.s.id}/${next.w+1}">Продолжить</a>`:'<h2>Первый курс пройден</h2><p>Сдай финальные экзамены по всем предметам.</p><a class="btn primary" href="#tests">К тестам</a>'}</div>
  <div class="sign"><span class="eyebrow">План на сегодня</span><ul class="todo">
   <li class="${todayXP>=50?'on':''}">Набрать 50 XP на задачах (${Math.min(todayXP,50)}/50)</li>
   <li class="${S.check['lab'+d]?'on':''}">Пройти один проект или историю</li>
   <li class="${S.check['game'+d]?'on':''}">Прожить месяц в Dubai Tycoon</li></ul>
   <div class="row"><a class="btn" href="#labs">Проекты</a><a class="btn" href="#game">${gs?'Продолжить игру':'Игра'}</a></div></div></section>
 <section class="wrap band"><div class="tiles">
  <a class="tile" href="#labs" style="--lc:var(--gold)"><span>Практика</span><b>7 проектов-симуляций</b><small>Цены, бухгалтерия, инвестиции, переговоры, кризис</small></a>
  <a class="tile" href="#stories" style="--lc:var(--y1)"><span>Истории</span><b>${STORIES.length} историй с решениями</b><small>Рашид, Emirates, Emaar, Careem, Huda Beauty…</small></a>
  <a class="tile" href="#tests" style="--lc:var(--y2)"><span>Тесты</span><b>Экзамены как в UOWD</b><small>Midterm, final, блиц и экзамен по Дубаю</small></a>
  <a class="tile" href="#dubai" style="--lc:var(--y3)"><span>Дубай</span><b>Бизнес в Дубае</b><small>Районы, калькулятор открытия, налоги, право</small></a>
  <a class="tile" href="#uni" style="--lc:var(--ink)"><span>UOWD</span><b>Учёба и подготовка</b><small>Оценки, WAM, отчёты, Harvard, Excel</small></a>
  <a class="tile" href="#game" style="--lc:var(--gold)"><span>Игра</span><b>Dubai Tycoon</b><small>${gs?`День ${gs.day}, капитал AED ${Math.round(gs.nw).toLocaleString('ru-RU')}`:'Построй сеть бизнесов на карте Дубая'}</small></a></div></section>`};

V.learn=()=>head('Программа','Карта BBA','Структура восстановлена по открытым материалам UOWD: первый курс — общий бизнес-фундамент, дальше — углубление и капстоун. Сверяй коды предметов со своим handbook.')+
 `<section class="wrap band">${metroMap(true)}</section>`+
 CUR.map(y=>`<section class="wrap band"><h2 class="lineh" style="--lc:${LINE[y.y]}"><i></i>${y.line} · ${esc(y.title)}</h2><div class="subjgrid">${y.subjects.map(s=>{const p=subjProg(s.id);return`<a class="subj" href="#s/${s.id}" style="--lc:${LINE[y.y]}"><span class="code">${esc(s.code)}</span><b>${esc(s.ru)}</b><small>${esc(s.title)}</small>${s.built?`<div class="pbar"><i style="width:${pct(p)}%"></i></div><small>${pct(p)}% · ${SUBJ[s.id].weeks.length} блоков · ${SUBJ[s.id].weeks.reduce((a,w)=>a+w.x.length,0)} задач</small>`:'<small class="mut">План по неделям готов, материалы в разработке</small>'}</a>`}).join('')}</div></section>`).join('')+
 `<section class="wrap band"><h2>General Education</h2><p>Помимо бизнес-предметов в программе обычно есть общеобразовательный блок:</p><ul class="chips">${GENED.map(g=>`<li>${esc(g)}</li>`).join('')}</ul></section>`;

V.s=([id])=>{const s=subj(id);if(!s)return V.notfound();const col=LINE[s.y];
 if(!s.built)return head(`${s.code} · ${s.y} курс`,esc(s.ru),esc(s.title)+'. Маршрут предмета уже размечен — полные материалы этих недель появятся в следующих версиях.',col)+`<section class="wrap band"><ol class="route" style="--lc:${col}">${s.weeks.map((w,i)=>`<li class="soon"><span class="wk">Неделя ${i+1}</span><b>${esc(w)}</b></li>`).join('')}</ol></section>`;
 const W=SUBJ[id].weeks,ex=(k)=>S.exam[id+'.'+k];
 return head(`${s.code} · ${s.y} курс`,esc(s.ru),esc(s.title)+` · пройдено ${pct(subjProg(id))}%`,col)+`<section class="wrap band"><ol class="route" style="--lc:${col}">${W.map((w,i)=>{const p=weekProg(id,i);return`<li class="${p>=1?'done':p>0?'part':''}"><a href="#w/${id}/${i+1}"><span class="wk">${WK(i)}</span><b>${esc(w.t)}</b><small>${Math.round(p*w.x.length)}/${w.x.length} задач</small></a></li>`+(i===2?`<li class="exam"><a href="#exam/${id}/mid"><span class="wk">Пересадка</span><b>Midterm: недели 1–6</b><small>${ex('mid')!=null?'лучший результат '+ex('mid')+'% · '+grade(ex('mid')):'12 вопросов, 25 минут'}</small></a></li>`:'')}).join('')}
 <li class="exam end"><a href="#exam/${id}/final"><span class="wk">Конечная</span><b>Final exam</b><small>${ex('final')!=null?'лучший результат '+ex('final')+'% · '+grade(ex('final')):'20 вопросов, 45 минут, все недели'}</small></a></li></ol></section>`};

V.w=([id,n])=>{const s=subj(id);n=+n;if(!s||!SUBJ[id]||!SUBJ[id].weeks[n-1])return V.notfound();const w=SUBJ[id].weeks[n-1],col=LINE[s.y],pre=`${id}.${n-1}`;
 const nw=SUBJ[id].weeks.length;
 return `<section class="phead" style="--lc:${col}"><div class="wrap"><a class="crumb" href="#s/${id}">← ${esc(s.code)} ${esc(s.ru)}</a><span class="eyebrow">Блок ${n} из ${nw} · ${WK(n-1)} семестра</span><h1>${esc(w.t)}</h1><nav class="toc"><a href="#n-notes">Конспект</a><a href="#n-terms">Термины</a><a href="#n-ex">Разбор</a><a href="#n-dxb">Дубай</a><a href="#n-pr">Задачи</a></nav></div></section>
 <article class="wrap band week"><section id="n-notes" class="notes"><h2>Конспект</h2>${w.n}</section>
 <section id="n-terms"><h2>Термины <small class="mut">нажми на карточку</small></h2><div class="cards">${w.k.map((k,i)=>`<button class="fc ${S.cards[pre+'.'+i]?'known':''}" data-fc="${pre}.${i}"><span class="f1"><b>${esc(k[0])}</b></span><span class="f2"><b>${esc(k[1])}</b><small>${esc(k[2])}</small></span></button>`).join('')}</div></section>
 <div id="n-ex">${(Array.isArray(w.w)?w.w:[w.w]).map(e=>`<section class="worked"><h2>${esc(e.t)}</h2><ol class="steps">${e.s.map((x,i)=>`<li ${i?'hidden':''}>${x}</li>`).join('')}</ol>${e.s.length>1?'<button class="btn nextstep">Следующий шаг</button>':''}</section>`).join('')}</div>
 <section id="n-dxb" class="dxb"><span class="eyebrow">Dubai lens</span>${w.d}</section>
 <section id="n-pr"><h2>Задачи</h2><p class="mut">Проверка автоматическая. Первая попытка даёт 10 XP, со второй — 5.</p>${exList(w.x,pre)}</section>
 <nav class="pn">${n>1?`<a class="btn" href="#w/${id}/${n-1}">← Блок ${n-1}</a>`:'<span></span>'}${n<nw?`<a class="btn primary" href="#w/${id}/${n+1}">Блок ${n+1} →</a>`:`<a class="btn primary" href="#exam/${id}/final">Финальный экзамен →</a>`}</nav></article>`};
V.w.after=([id,n])=>{const w=SUBJ[id]&&SUBJ[id].weeks[+n-1];if(!w)return;mountAll(app,w.x,`${id}.${+n-1}`);
 app.querySelectorAll('.fc').forEach(b=>b.onclick=()=>{b.classList.toggle('flip');if(!S.cards[b.dataset.fc]){S.cards[b.dataset.fc]=1;b.classList.add('known');addXP(1)}});
 app.querySelectorAll('.nextstep').forEach(ns=>ns.onclick=()=>{const sec=ns.closest('.worked');const h=sec.querySelector('.steps li[hidden]');if(h)h.hidden=false;if(!sec.querySelector('.steps li[hidden]'))ns.remove()})};

/* ---------- тесты ---------- */
const clone=x=>{const y=JSON.parse(JSON.stringify(x));delete y._o;return y};
function pool(id,kind){const W=SUBJ[id].weeks;const ws=kind==='mid'?W.slice(0,3):W;return ws.flatMap(w=>w.x.map(clone))}
function pick(arr,n){return EX.shuffle(arr).slice(0,n)}
let EXAM=null,examTimer=null;
V.tests=()=>head('Тесты','Экзамены и тренировки','Экзамен идёт без подсказок и с таймером, оценка — по шкале UOW: HD, D, C, P, F. Ответы и объяснения — после сдачи.','var(--y2)')+
 `<section class="wrap band"><h2>Быстрые форматы</h2><div class="tiles">
  <a class="tile" href="#exam/mix/all" style="--lc:var(--y1)"><span>Сводный экзамен</span><b>Весь первый курс</b><small>24 вопроса из всех 8 предметов, 50 минут</small></a>
  <a class="tile" href="#blitz" style="--lc:var(--gold)"><span>Блиц</span><b>90 секунд</b><small>Сколько задач решишь подряд? Ошибка — минус 3 секунды</small></a>
  <a class="tile" href="#exam/dubai/all" style="--lc:var(--y3)"><span>Дубай</span><b>Экзамен по бизнесу в Дубае</b><small>15 вопросов: налоги, право, зоны, культура</small></a>
  <a class="tile" href="#exam/hard/all" style="--lc:var(--ink)"><span>Хардкор</span><b>Только сложные задачи</b><small>15 задач уровня «Хардкор» и «Норм»</small></a></div>
  ${S.exam.blitz?`<p class="mut">Рекорд блица: ${S.exam.blitz} задач.</p>`:''}</section>
 <section class="wrap band"><h2>Экзамены по предметам</h2><div class="tbl"><table class="tb"><thead><tr><th>Предмет</th><th>Midterm</th><th>Final</th></tr></thead><tbody>${allSubj.filter(s=>SUBJ[s.id]).map(s=>{const m=S.exam[s.id+'.mid'],f=S.exam[s.id+'.final'];return`<tr><td><b>${esc(s.code==='200-level'||s.code==='300-level'?s.y+' курс':s.code)}</b> ${esc(s.ru)}</td><td><a class="btn sm" href="#exam/${s.id}/mid">${m!=null?m+'% '+grade(m):'Сдать'}</a></td><td><a class="btn sm" href="#exam/${s.id}/final">${f!=null?f+'% '+grade(f):'Сдать'}</a></td></tr>`}).join('')}</tbody></table></div></section>`;
V.exam=([id,kind])=>{
 let qs,title,mins;
 if(id==='mix'){qs=CUR[0].subjects.flatMap(s=>pick(pool(s.id,'final'),3));title='Сводный экзамен: первый курс';mins=50}
 else if(id==='dubai'){qs=pick(DUBAI_X.map(clone),15);title='Экзамен: бизнес в Дубае';mins=30}
 else if(id==='hard'){qs=pick(CUR[0].subjects.flatMap(s=>pool(s.id,'final')).filter(x=>x.lvl>=2&&x.t!=='mcq'),15);title='Хардкор';mins=40}
 else{const s=subj(id);if(!s||!SUBJ[id])return V.notfound();qs=pick(pool(id,kind),kind==='mid'?12:20);title=`${s.code} · ${kind==='mid'?'Midterm':'Final exam'}`;mins=kind==='mid'?25:45}
 EXAM={key:id==='mix'||id==='dubai'||id==='hard'?id:id+'.'+kind,qs,end:Date.now()+mins*60000,title,done:false};
 return `<section class="phead" style="--lc:var(--y2)"><div class="wrap"><a class="crumb" href="#tests">← Тесты</a><span class="eyebrow">Экзамен · ${qs.length} вопросов · ${mins} минут</span><h1>${esc(title)}</h1></div></section>
 <section class="wrap band exam-mode" id="exam"><div class="exambar"><span id="timer">${mins}:00</span><span id="answered">0 / ${qs.length}</span><button class="btn primary" id="submit">Сдать экзамен</button></div>
 ${qs.map((x,i)=>`<div class="exw" data-q="${i}"><span class="qn">Вопрос ${i+1}</span><div></div></div>`).join('')}<div id="examres"></div></section>`};
V.exam.after=()=>{const E=EXAM;const els=[];app.querySelectorAll('[data-q]').forEach(b=>{const i=+b.dataset.q;els[i]=EX.mount(b.lastElementChild,E.qs[i],'q'+i,{})});
 const ans=$('#answered');app.querySelector('#exam').addEventListener('change',()=>{ans.textContent=els.filter((e,i)=>!EX.empty(E.qs[i],EX.read(e,E.qs[i]))).length+' / '+E.qs.length});
 app.querySelector('#exam').addEventListener('input',()=>{ans.textContent=els.filter((e,i)=>!EX.empty(E.qs[i],EX.read(e,E.qs[i]))).length+' / '+E.qs.length});
 const finish=()=>{if(E.done)return;E.done=true;clearInterval(examTimer);let ok=0;
  els.forEach((e,i)=>{const x=E.qs[i],v=EX.read(e,x),g=!EX.empty(x,v)&&EX.ok(x,v);if(g)ok++;e.classList.add(g?'good':'bad');const p=e.querySelector('.exp');p.hidden=false;p.innerHTML=(g?'<b>Верно.</b> ':'<b>Правильный ответ:</b> '+EX.answer(x)+'<br>')+(x.e?'<b>Почему:</b> '+x.e:'');e.querySelectorAll('input,select,button').forEach(z=>z.disabled=true)});
  const p=Math.round(ok/E.qs.length*100);const prev=S.exam[E.key];if(prev==null||p>prev)S.exam[E.key]=p;addXP(Math.round(p/2));
  app.querySelector('#exam').classList.remove('exam-mode');$('#submit').remove();
  $('#examres').innerHTML=`<div class="result big"><div class="rg g-${grade(p)}">${grade(p)}</div><div><b>${p}% · ${ok} из ${E.qs.length}</b><p>${p>=85?'High Distinction — уровень лучших студентов.':p>=75?'Distinction — сильный результат.':p>=65?'Credit — хорошо, но есть пробелы.':p>=50?'Pass — сдал, но перечитай слабые недели.':'Fail — разбери ошибки ниже и попробуй снова.'} Ошибки подсвечены красным, под каждой — объяснение.</p><div class="row"><a class="btn" href="#tests">Ко всем тестам</a><button class="btn primary" onclick="location.reload()">Новый вариант</button></div></div></div>`;
  $('#examres').scrollIntoView({behavior:'smooth',block:'center'});window.scrollTo({top:0,behavior:'smooth'})};
 $('#submit').onclick=()=>{const left=els.filter((e,i)=>EX.empty(E.qs[i],EX.read(e,E.qs[i]))).length;if(left&&!confirm(`Без ответа: ${left}. Всё равно сдать?`))return;finish()};
 clearInterval(examTimer);examTimer=setInterval(()=>{const t=$('#timer');if(!t){clearInterval(examTimer);return}const ms=E.end-Date.now();if(ms<=0){t.textContent='0:00';finish();return}const m=Math.floor(ms/60000),s=Math.floor(ms%60000/1000);t.textContent=m+':'+String(s).padStart(2,'0');t.classList.toggle('neg',ms<120000)},500)};

V.blitz=()=>`<section class="phead" style="--lc:var(--gold)"><div class="wrap"><a class="crumb" href="#tests">← Тесты</a><span class="eyebrow">Блиц · 90 секунд</span><h1>Реши как можно больше</h1><p class="lead">Только быстрые вопросы: выбор ответа. Верно — следующий, ошибка — минус 3 секунды.</p></div></section>
 <section class="wrap band"><div class="blitz" id="blitz"><button class="btn primary big" id="bgo">Старт</button>${S.exam.blitz?`<p class="mut">Рекорд: ${S.exam.blitz}</p>`:''}</div></section>`;
V.blitz.after=()=>{$('#bgo').onclick=()=>{const all=EX.shuffle(CUR[0].subjects.flatMap(s=>pool(s.id,'final')).concat(DUBAI_X.map(clone)).filter(x=>x.t==='mcq'));let i=0,sc=0,end=Date.now()+90000;const box=$('#blitz');
 const show=()=>{const x=all[i%all.length];const o=EX.shuffle(x.o.map((_,k)=>k));box.innerHTML=`<div class="bhead"><span id="bt">90</span><b>${sc}</b></div><div class="exq">${x.q}</div><div class="bopts">${o.map(k=>`<button class="opt-b" data-k="${k}">${x.o[k]}</button>`).join('')}</div>`;
  box.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{if(+b.dataset.k===x.a){sc++;i++;show()}else{end-=3000;b.classList.add('bad');b.disabled=true}})};
 show();const tm=setInterval(()=>{const t=$('#bt');if(!t){clearInterval(tm);return}const s=Math.max(0,Math.ceil((end-Date.now())/1000));t.textContent=s;if(s<=0){clearInterval(tm);const rec=sc>(S.exam.blitz||0);if(rec)S.exam.blitz=sc;addXP(sc*2);box.innerHTML=`<div class="result big"><div class="rg g-${sc>=15?'HD':sc>=10?'D':sc>=6?'C':'P'}">${sc}</div><div><b>${rec?'Новый рекорд!':'Результат'}</b><p>Решено задач: ${sc}. +${sc*2} XP.</p><button class="btn primary" onclick="location.reload()">Ещё раз</button></div></div>`}},200)}};

/* ---------- истории ---------- */
V.stories=()=>head('Истории','Как это сделали они','Реальные компании и люди Дубая и региона. В ключевые моменты ты принимаешь решение сам — потом узнаёшь, что произошло на самом деле.','var(--y1)')+
 `<section class="wrap band"><div class="stgrid">${STORIES.map(s=>{const p=S.story[s.id];return`<a class="stc" href="#story/${s.id}"><div class="art">${STORY_ART(s.art)}</div><div class="stb"><span class="eyebrow">${esc(s.sector)} · ${esc(s.years)}</span><b>${esc(s.title)}</b><small>${esc(s.who)}</small>${p&&p.done?`<span class="done">Пройдено · ${p.score}/${p.total}</span>`:''}</div></a>`}).join('')}</div></section>`;
V.story=([id])=>{const s=STORIES.find(x=>x.id===id);if(!s)return V.notfound();const P=S.story[id]||(S.story[id]={dec:{}});
 let html='',stop=false,score=0,total=0;
 s.scenes.forEach((sc,i)=>{if(stop)return;html+=`<div class="scene"><span class="yr">${esc(sc.y)}</span><div><h3>${esc(sc.t)}</h3><p>${sc.x}</p>`;
  if(sc.dec){total++;const ch=P.dec[i];if(ch==null){html+=`<div class="decide"><b>${sc.dec.q}</b><div class="opts2">${sc.dec.o.map((o,k)=>`<button class="opt-b" data-sc="${i}" data-k="${k}">${o}</button>`).join('')}</div></div>`;stop=true}
   else{const ok=ch===sc.dec.a;if(ok)score++;html+=`<div class="decide decided"><b>${sc.dec.q}</b><p class="${ok?'pos':'neg'}">Твой выбор: ${sc.dec.o[ch]}${ok?' — так и было.':''}</p>${ok?'':`<p>На самом деле: <b>${sc.dec.o[sc.dec.a]}</b></p>`}<p>${sc.dec.why}</p></div>`}}
  html+='</div></div>'});
 if(!stop){html+=`<div class="lessons"><h2>Что забрать себе</h2><div class="grid3">${s.lessons.map(l=>`<div class="lesson"><b>${esc(l[0])}</b><p>${esc(l[1])}</p></div>`).join('')}</div><h3>Проверь себя</h3><div class="exw" data-ex="story.${id}"></div></div>`;
  if(!P.done){P.done=1;P.score=score;P.total=total;S.check['lab'+today()]=1;addXP(20+score*5)}}
 return `<section class="sthero"><div class="art">${STORY_ART(s.art)}</div><div class="wrap"><a class="crumb" href="#stories">← Истории</a><span class="eyebrow">${esc(s.sector)} · ${esc(s.years)}</span><h1>${esc(s.title)}</h1><p class="lead">${esc(s.who)}</p></div></section>
 <article class="wrap band story"><p class="lead">${s.lead}</p>${html}${P.done?`<button class="lnk" id="st-re">Пройти историю заново</button>`:''}</article>`};
V.story.after=([id])=>{const s=STORIES.find(x=>x.id===id);if(!s)return;const P=S.story[id];
 app.querySelectorAll('[data-sc]').forEach(b=>b.onclick=()=>{P.dec[+b.dataset.sc]=+b.dataset.k;save();const y=scrollY;route();scrollTo(0,y)});
 const b=app.querySelector('[data-ex="story.'+id+'"]');if(b)mountEx(b,s.ch,'story.'+id);
 const re=$('#st-re');if(re)re.onclick=()=>{S.story[id]={dec:{}};save();route()}};

/* ---------- проекты ---------- */
V.labs=()=>head('Практика','Проекты-симуляции','Не «впиши цифру», а реальные решения: запускаешь эксперименты, ведёшь учёт, инвестируешь, торгуешься и спасаешь репутацию. Всё проверяется автоматически, оценка — по шкале UOW.','var(--gold)')+
 `<section class="wrap band"><div class="labgrid">${LABS.map((l,i)=>{const b=S.labBest[l.id];return`<a class="lab" href="#lab/${l.id}"><span class="num">${String(i+1).padStart(2,'0')}</span><b>${esc(l.title)}</b><p>${esc(l.sub)}</p><div class="chips">${l.skills.map(s=>`<span>${esc(s)}</span>`).join('')}</div>${b!=null?`<span class="best g-${grade(b)}">${grade(b)} · ${Math.round(b)}%</span>`:''}</a>`}).join('')}</div></section>`;
V.lab=([id])=>{const l=LABS.find(x=>x.id===id);if(!l)return V.notfound();return `<section class="phead" style="--lc:var(--gold)"><div class="wrap"><a class="crumb" href="#labs">← Проекты</a><span class="eyebrow">Проект · ${l.skills.join(' · ')}</span><h1>${esc(l.title)}</h1><p class="lead">${esc(l.sub)}</p></div></section><section class="wrap band"><div class="labbox" id="labbox"></div></section>`};
V.lab.after=([id])=>{const l=LABS.find(x=>x.id===id);if(!l)return;
 const ctx={state:(k,init)=>S.lab[k]||(S.lab[k]=init()),save,done:(k,p)=>{p=Math.round(p);const b=S.labBest[k];if(b==null||p>b)S.labBest[k]=p;S.check['lab'+today()]=1;addXP(Math.round(p))},reset:k=>{delete S.lab[k];save()}};
 l.render($('#labbox'),ctx)};

/* ---------- Дубай ---------- */
V.dubai=()=>{const C=window.SETUP_COST;
 return head('Бизнес в Дубае','Как здесь делают деньги','Карта районов, калькулятор открытия компании, налоги, право, недвижимость, деловая культура и задачи. Цифры — ориентиры на 2025–2026: перед решениями сверяйся с DET, FTA, MOHRE и сайтами свободных зон.','var(--y3)')+
 `<section class="wrap band"><div class="facts">${DUBAI.facts.map(f=>`<div><b>${esc(f[0])}</b><span>${esc(f[1])}</span></div>`).join('')}</div></section>
 <section class="wrap band grid2 dmap"><div><h2>Карта бизнеса</h2><svg viewBox="0 0 440 330" class="citymap" role="img" aria-label="Схема районов Дубая">
  <path d="M0 0 H440 V40 L400 70 L330 105 L250 150 L170 190 L90 245 L0 300 Z" class="sea"/><path d="M378 58 Q395 90 420 120" class="creek"/>
  <path d="M30 320 L150 245 L260 185 L340 140 L420 100" class="szr"/>
  ${DISTRICTS.map(d=>`<g class="dpin" data-di="${d.id}" tabindex="0" role="button" aria-label="${esc(d.n)}"><circle cx="${d.x}" cy="${d.y}" r="9"/><text x="${d.x>300?d.x-13:d.x+13}" y="${d.y+4}" text-anchor="${d.x>300?'end':'start'}">${esc(d.n)}</text></g>`).join('')}</svg></div>
  <div class="sign" id="dinfo"><span class="eyebrow">Район</span><h3>Нажми на точку на карте</h3><p>Где учиться, где снимать офис, где искать клиентов — у каждого района своя экономика.</p></div></section>
 <section class="wrap band"><h2>Калькулятор: сколько стоит открыть компанию</h2><div class="calc"><div class="panel">
  <label class="fld">Юрисдикция<select id="c-j">${C.juris.map((j,i)=>`<option value="${i}">${j[0]}</option>`).join('')}</select></label>
  <label class="fld">Помещение<select id="c-o">${C.office.map((j,i)=>`<option value="${i}">${j[0]}</option>`).join('')}</select></label>
  <label class="ctl"><span>Визы</span><input type="range" id="c-v" min="0" max="10" value="1"><output>1</output></label>
  <label class="ctl"><span>Сотрудники</span><input type="range" id="c-s" min="0" max="15" value="0"><output>0</output></label>
  <label class="ctl"><span>Месяцев запаса</span><input type="range" id="c-m" min="0" max="12" value="6"><output>6</output></label></div>
  <div class="panel" id="c-out"></div></div></section>
 <section class="wrap band"><h2>Сезоны бизнеса</h2><div class="seasons">${SEASONS.map(s=>`<div class="ss s${s[2]}"><b>${s[0]}</b><small>${esc(s[1])}</small></div>`).join('')}</div></section>
 <section class="wrap band"><h2>Главы</h2><div class="acc">${DUBAI.chapters.map(c=>`<details><summary>${esc(c.title)}</summary><div class="accb">${c.body||''}${c.steps?`<ol>${c.steps.map(s=>`<li>${typeof s==='string'?s:esc(s.join?s.join(' — '):s)}</li>`).join('')}</ol>`:''}${c.table?`<div class="tbl"><table class="tb"><thead><tr>${c.table.head.map(h=>`<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${c.table.rows.map(r=>`<tr>${r.map(x=>`<td>${esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`:''}</div></details>`).join('')}</div></section>
 <section class="wrap band"><h2>Хронология</h2><ol class="tline">${TIMELINE.map(t=>`<li><b>${esc(t[0])}</b><span>${esc(t[1])}</span></li>`).join('')}</ol></section>
 <section class="wrap band"><h2>Фразы для встреч</h2><div class="cards">${DUBAI.phrases.map((p,i)=>`<button class="fc" data-ph="${i}"><span class="f1"><b>${esc(p[0])}</b></span><span class="f2"><b>${esc(p[1])}</b></span></button>`).join('')}</div></section>
 <section class="wrap band"><h2>Задачи по Дубаю</h2><p class="mut">${DUBAI_X.length} задач с автопроверкой. Хочешь проверить себя всерьёз — <a href="#exam/dubai/all">экзамен на время</a>.</p>${exList(DUBAI_X,'dx')}</section>`};
V.dubai.after=()=>{mountAll(app,DUBAI_X,'dx');
 app.querySelectorAll('.fc').forEach(b=>b.onclick=()=>b.classList.toggle('flip'));
 app.querySelectorAll('.dpin').forEach(g=>{const f=()=>{const d=DISTRICTS.find(x=>x.id===g.dataset.di);app.querySelectorAll('.dpin').forEach(z=>z.classList.toggle('on',z===g));$('#dinfo').innerHTML=`<span class="eyebrow">Район</span><h3>${esc(d.n)}</h3><p>${esc(d.t)}</p>`};g.onclick=f;g.onkeydown=e=>{if(e.key==='Enter')f()}});
 const C=window.SETUP_COST,fmt=n=>'AED '+Math.round(n).toLocaleString('ru-RU');
 const calc=()=>{const j=C.juris[+$('#c-j').value],o=C.office[+$('#c-o').value],v=+$('#c-v').value,s=+$('#c-s').value,m=+$('#c-m').value;
  app.querySelectorAll('.calc input[type=range]').forEach(i=>i.nextElementSibling.textContent=i.value);
  const fit=+$('#c-o').value===2?C.fitout[2]:+$('#c-o').value===1?C.fitout[1]:0;
  const staffY=s*(C.staff.base+C.staff.allow)*12;
  const rows=[['Лицензия и регистрация',j[1]],['Аренда (год)',o[1]],['Ремонт и оборудование',fit],['Визы, медосмотр, Emirates ID',v*C.visa],['Зарплаты (год)',staffY],['Банк, бухгалтер, аудит',12000+(s>5?18000:6000)]];
  const y1=rows.reduce((a,r)=>a+r[1],0),start=j[1]+o[1]*(+$('#c-o').value?.25:1)+fit+v*C.visa+(staffY/12+o[1]/12)*m;
  const mx=Math.max(...rows.map(r=>r[1]),1);
  $('#c-out').innerHTML=`<span class="eyebrow">Первый год</span><h3>${fmt(y1)}</h3><div class="hbars">${rows.map(r=>`<div><span>${r[0]}</span><i style="width:${r[1]/mx*100}%"></i><b>${fmt(r[1])}</b></div>`).join('')}</div><p><b>Деньги на старте</b> (с ${m} мес. запаса на зарплаты и аренду): ${fmt(start)}.</p><p class="hint">${esc(j[2])}. ${esc(o[2])}. На mainland нужен офис с Ejari; во многих свободных зонах есть flexi-desk.</p>`};
 app.querySelectorAll('.calc select,.calc input').forEach(i=>i.oninput=calc);calc()};

/* ---------- учёба ---------- */
V.uni=()=>`${head('UOWD','Учёба: как здесь всё устроено','University of Wollongong in Dubai — кампус австралийского UOW в Dubai Knowledge Park. Диплом UOW, обучение на английском, оценки по австралийской шкале.','var(--ink)')}
 <section class="wrap band grid2"><div><h2>Оценки</h2><table class="tb"><tbody>${UNI.grades.map(g=>`<tr><td><span class="best g-${g[0]}">${g[0]}</span></td><td>${g[1]}</td><td class="r">${g[2]}</td></tr>`).join('')}</tbody></table><p class="hint">WAM (weighted average mark) — средний балл, взвешенный по credit points. От него зависят стипендии, Dean's List и honours.</p></div>
  <div class="panel"><h3>Калькулятор WAM</h3><div id="wam"></div><button class="lnk" id="wadd">+ Добавить предмет</button><div id="wres"></div></div></section>
 <section class="wrap band"><h2>Семестр по неделям</h2><ol class="route hz" style="--lc:var(--y2)">${UNI.semester.map(s=>`<li><span class="wk">${esc(s[0])}</span><b>${esc(s[1])}</b></li>`).join('')}</ol></section>
 <section class="wrap band grid2"><div><h2>Чек-лист до приезда</h2><div class="eo">${UNI.checklist.map(c=>`<label class="opt"><input type="checkbox" data-ck="${c[0]}" ${S.check['u.'+c[0]]?'checked':''}><span>${esc(c[1])}</span></label>`).join('')}</div></div>
  <div><h2>Что прочитать до учёбы</h2><ul class="books">${UNI.reading.map(b=>`<li><b>${esc(b[1])}</b><span>${esc(b[0])}</span><small>${esc(b[2])}</small></li>`).join('')}</ul></div></section>
 <section class="wrap band"><h2>Как учиться в UOWD</h2><div class="acc">${ACADEMIC.map(a=>`<details><summary>${esc(a.title)}</summary><div class="accb">${a.body}</div></details>`).join('')}</div></section>
 ${UNI.skills.map((k,j)=>`<section class="wrap band"><h2>Навык: ${esc(k.title)}</h2>${exList(k.x,'u'+j)}</section>`).join('')}`;
V.uni.after=()=>{UNI.skills.forEach((k,j)=>mountAll(app,k.x,'u'+j));
 app.querySelectorAll('[data-ck]').forEach(c=>c.onchange=()=>{S.check['u.'+c.dataset.ck]=c.checked?1:0;save()});
 S.wam=S.wam||[{n:'MGMT110',cp:6,m:78},{n:'ACCY111',cp:6,m:66}];
 const draw=()=>{$('#wam').innerHTML=S.wam.map((r,i)=>`<div class="wrow"><input value="${esc(r.n)}" data-w="${i}" data-k="n" aria-label="Предмет"><input type="number" value="${r.cp}" data-w="${i}" data-k="cp" aria-label="Credit points"><input type="number" value="${r.m}" data-w="${i}" data-k="m" aria-label="Оценка"><button class="lnk" data-wd="${i}" aria-label="Удалить">×</button></div>`).join('');
  const cp=S.wam.reduce((a,r)=>a+(+r.cp||0),0),w=cp?S.wam.reduce((a,r)=>a+(+r.cp||0)*(+r.m||0),0)/cp:0;
  $('#wres').innerHTML=`<div class="result"><div class="rg g-${grade(w)}">${grade(w)}</div><div><b>WAM ${w.toFixed(1)}</b><p>${cp} credit points</p></div></div>`;
  app.querySelectorAll('[data-w]').forEach(i=>i.onchange=()=>{S.wam[+i.dataset.w][i.dataset.k]=i.dataset.k==='n'?i.value:+i.value;save();draw()});
  app.querySelectorAll('[data-wd]').forEach(b=>b.onclick=()=>{S.wam.splice(+b.dataset.wd,1);save();draw()})};
 $('#wadd').onclick=()=>{S.wam.push({n:'Предмет',cp:6,m:70});save();draw()};draw()};

/* ---------- игра ---------- */
V.game=()=>`<section class="gwrap"><div class="wrap"><div class="ghead"><div><span class="eyebrow">Бизнес-игра</span><h1>Dubai Tycoon</h1></div><p class="mut">Открывай точки, управляй ценой, персоналом и маркетингом. Сезоны, VAT, корпоративный налог, конкуренты и события — как в реальном Дубае. Цель — капитал AED 10 млн.</p></div><div id="game"></div></div></section>`;
V.game.after=()=>{let lastM=null;window.GAME.mount($('#game'),{load:()=>S.game,save:g=>{S.game=g;const m=Math.floor(g.day/30);if(lastM!==null&&m!==lastM){S.check['game'+today()]=1}lastM=m;save()}})};

V.notfound=()=>head('404','Такой станции нет','<a href="#home">На главную</a>');

/* ---------- роутер ---------- */
const NAV=[['home','Главная'],['learn','Курс'],['labs','Практика'],['stories','Истории'],['tests','Тесты'],['dubai','Дубай'],['uni','Учёба'],['game','Игра']];
function route(){
 clearInterval(examTimer);
 const h=decodeURIComponent(location.hash.slice(1))||'home';const[r,...args]=h.split('/');
 const v=V[r]||V.notfound;
 app.innerHTML=v(args);
 if(v.after)v.after(args);
 const sec={s:'learn',w:'learn',exam:'tests',blitz:'tests',story:'stories',lab:'labs'}[r]||r;
 document.querySelectorAll('#tabs a').forEach(a=>a.classList.toggle('on',a.dataset.r===sec));
 refreshLocal=()=>{};
 document.title=(app.querySelector('h1')?.textContent||'UOWD Prep')+' · UOWD Prep';
}
$('#tabs').innerHTML=NAV.map(n=>`<a href="#${n[0]}" data-r="${n[0]}">${n[1]}</a>`).join('');
let lastHash=location.hash;
addEventListener('hashchange',()=>{const same=location.hash.split('/')[0]===lastHash.split('/')[0]&&location.hash===lastHash;lastHash=location.hash;route();if(!same)scrollTo(0,0)});
// тема
const th=$('#theme');const applyTheme=()=>{if(S.theme)document.documentElement.dataset.theme=S.theme;else delete document.documentElement.dataset.theme};
th.onclick=()=>{const dark=S.theme?S.theme==='dark':matchMedia('(prefers-color-scheme: dark)').matches;S.theme=dark?'light':'dark';applyTheme();save()};
applyTheme();chip();route();
})();
