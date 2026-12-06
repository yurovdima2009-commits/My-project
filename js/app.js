{
const C=window.COURSES,D=window.DUBAI,CASES=window.CASES,AS=window.ASSIGNMENTS,AC=window.ACADEMIC;
const app=document.getElementById('app');
const KEY='uowd-prep-v1';
const def=()=>({done:{},quiz:{},ans:{},cards:{},xp:0,streak:{d:'',n:0},days:{},check:{},game:null,t:0});
let S;
try{S=Object.assign(def(),JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){S=def()}
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ds=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const today=()=>ds(new Date());
const pct=x=>Math.round(x*100);

/* ---------- хранение: localStorage сразу, облако — если доступно ---------- */
let dbDoc=null,writing=false,again=false,saveT=null;
function save(){S.t=Date.now();try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}clearTimeout(saveT);saveT=setTimeout(push,1500);chip()}
async function push(){if(!dbDoc)return;if(writing){again=true;return}writing=true;try{await dbDoc.set({s:JSON.stringify(S),t:S.t})}catch(e){}writing=false;if(again){again=false;push()}}
(async()=>{try{
  if(!window.claude||!window.claude.use)return;
  const db=await window.claude.use('db'),u=await window.claude.use('user');if(!db||!u)return;
  const id=await u.id();if(!id)return;
  dbDoc=db.doc('data/users/'+id+'/progress');
  const snap=await dbDoc.get();
  if(snap.exists){const r=snap.data();if(r&&r.t>S.t){try{S=Object.assign(def(),JSON.parse(r.s));localStorage.setItem(KEY,r.s)}catch(e){}render()}}
  else push();
  synced=true;chip();
}catch(e){}})();
let synced=false;

/* ---------- Claude-ментор ---------- */
let sample=null;
(async()=>{try{if(window.claude&&window.claude.use){sample=await window.claude.use('sample');if(sample)document.body.classList.add('has-ai')}}catch(e){}})();
async function ask(prompt,out,btn){
  if(!sample)return;out.hidden=false;out.textContent='Думаю…';btn.disabled=true;
  try{const r=await sample(prompt,{onText:({text})=>{out.textContent=text}});out.textContent=r.text}
  catch(e){out.textContent=e.code==='rate_limited'?'Слишком много запросов, попробуй через минуту.':'Не получилось получить ответ.';if(e.code==='not_granted')document.body.classList.remove('has-ai')}
  btn.disabled=false;
}
const SYS='Ты — строгий, но доброжелательный преподаватель бизнес-факультета UOWD (University of Wollongong in Dubai), который готовит русскоязычного абитуриента к BBA. Отвечай по-русски, английские термины давай в скобках. Без воды.';

/* ---------- опыт, уровни, серия ---------- */
const LV=[[0,'Intern'],[100,'Analyst'],[300,'Associate'],[650,'Manager'],[1100,'Director'],[1800,'Founder'],[2800,'Tycoon']];
function level(){let i=0;LV.forEach((l,j)=>{if(S.xp>=l[0])i=j});return{name:LV[i][1],cur:LV[i][0],next:LV[i+1]?LV[i+1][0]:null,nextName:LV[i+1]?LV[i+1][1]:null}}
function addXp(n){S.xp+=n;const d=today();S.days[d]=(S.days[d]||0)+n;
  if(S.streak.d!==d){const y=new Date();y.setDate(y.getDate()-1);S.streak.n=S.streak.d===ds(y)?S.streak.n+1:1;S.streak.d=d}save()}
function streak(){const y=new Date();y.setDate(y.getDate()-1);return(S.streak.d===today()||S.streak.d===ds(y))?S.streak.n:0}
function chip(){const l=level();document.getElementById('xpchip').textContent=l.name+' · '+S.xp+' XP'+(synced?' · синхр.':'')}

/* ---------- прогресс ---------- */
const lessonsDone=c=>c.lessons.filter((_,i)=>S.done[c.id+'-'+i]).length;
const best=id=>(S.quiz[id]&&S.quiz[id].best)||0;
const cprog=c=>(lessonsDone(c)+(best(c.id)>=70?1:0))/(c.lessons.length+1);
const allTerms=()=>C.flatMap(c=>c.lessons.flatMap(l=>l.terms.map(t=>({en:t[0],ru:t[1],d:t[2],c:c.id}))));
function nextLesson(){for(const c of C)for(let i=0;i<c.lessons.length;i++)if(!S.done[c.id+'-'+i])return[c,i];return null}
function pickQ(){const c=C[Math.floor(Math.random()*C.length)];return c.quiz[Math.floor(Math.random()*c.quiz.length)]}
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};

/* ---------- общие блоки ---------- */
function answerBox(key,q,model,rubric){
  return `<div class="ansbox" data-key="${key}">
    <textarea id="t-${key}" aria-label="Твой ответ" placeholder="Напиши свой ответ здесь. Он сохранится на этом устройстве${dbDoc?' и в облаке':''}.">${esc(S.ans[key]||'')}</textarea>
    <div class="row" style="margin-top:10px">
      <button class="primary" data-save>Сохранить</button>
      ${model?`<button class="ghost" data-model>Показать разбор</button>`:''}
      <button class="ghost ai" data-ai>Проверить с Claude</button>
      <span class="muted small" data-st>${S.ans[key]?'Сохранено':''}</span>
    </div>
    ${model?`<div class="ex" data-modelbox hidden><b>Разбор:</b> ${model}</div>`:''}
    <div class="ai-out" data-out hidden></div>
    <template>${esc(q)}||${esc(rubric||'')}</template></div>`;
}
function bindAnswers(root){
  root.querySelectorAll('.ansbox').forEach(b=>{
    const key=b.dataset.key,ta=b.querySelector('textarea'),st=b.querySelector('[data-st]');
    const [q,rub]=b.querySelector('template').innerHTML.split('||');
    b.querySelector('[data-save]').onclick=()=>{const first=!S.ans[key];S.ans[key]=ta.value;if(first&&ta.value.trim().length>20)addXp(15);else save();st.textContent='Сохранено'};
    ta.oninput=()=>{st.textContent='Не сохранено'};
    const m=b.querySelector('[data-model]');if(m)m.onclick=()=>{const x=b.querySelector('[data-modelbox]');x.hidden=!x.hidden};
    const ai=b.querySelector('[data-ai]');
    ai.onclick=()=>{if(ta.value.trim().length<15){st.textContent='Сначала напиши ответ';return}S.ans[key]=ta.value;save();
      const tmp=document.createElement('textarea');tmp.innerHTML=q;const qq=tmp.value;tmp.innerHTML=rub;const rr=tmp.value;
      ask(SYS+'\n\nЗадание:\n'+qq+(rr?'\n\nКритерии оценки:\n'+rr:'')+'\n\nОтвет студента:\n"""'+ta.value+'"""\n\nОцени ответ по шкале UOWD (HD/D/C/P/F) и баллом из 10. Затем: 2–3 сильные стороны, 2–3 конкретных улучшения, и как выглядел бы ответ на HD (кратко, по пунктам).',b.querySelector('[data-out]'),ai)};
  });
}
const go=h=>{location.hash=h};

/* ---------- скайлайн ---------- */
function skyline(fig){
  const draw=()=>{const W=fig.clientWidth,H=fig.clientHeight;if(!W)return;
    const n=C.length,pad=Math.max(12,W*.03),slot=(W-pad*2)/n,tw=Math.min(slot*.62,90),ground=H-34;
    let s=7,r=()=>(s=s*16807%2147483647)/2147483647;
    let back='';for(let x=0;x<W;x+=18+r()*30){const h=30+r()*ground*.45;back+=`<rect x="${x.toFixed(1)}" y="${(ground-h).toFixed(1)}" width="${(14+r()*22).toFixed(1)}" height="${h.toFixed(1)}" fill="#ffffff" opacity=".07"/>`}
    let tw_='';
    C.forEach((c,i)=>{const p=cprog(c),cx=pad+slot*(i+.5),h=ground*(.34+.56*p)*(1-(i%3)*.06),top=ground-h,w=tw;
      const tiers=[[1,.55],[.74,.3],[.48,.15]];let y=ground,parts='';
      tiers.forEach(([k,f])=>{const th=h*f,ww=w*k;y-=th;parts+=`<rect x="${(cx-ww/2).toFixed(1)}" y="${y.toFixed(1)}" width="${ww.toFixed(1)}" height="${th.toFixed(1)}" fill="url(#bw)"/><rect x="${cx.toFixed(1)}" y="${y.toFixed(1)}" width="${(ww/2).toFixed(1)}" height="${th.toFixed(1)}" fill="#062f42" opacity=".35"/><rect x="${(cx-ww/2).toFixed(1)}" y="${y.toFixed(1)}" width="2" height="${th.toFixed(1)}" fill="#fff" opacity=".5"/>`});
      if(i%2===0)parts+=`<line x1="${cx}" x2="${cx}" y1="${top}" y2="${top-h*.18}" stroke="#f0c987" stroke-width="2"/>`;
      const winRows=Math.floor(h*.55/12);let wins='';for(let k=0;k<winRows;k++)wins+=`<rect x="${(cx-w*.38).toFixed(1)}" y="${(ground-10-k*12).toFixed(1)}" width="${(w*.76).toFixed(1)}" height="3" fill="#f0c987" opacity="${p>0?'.55':'.18'}"/>`;
      tw_+=`<g class="tower"><title>${esc(c.title)}: ${pct(p)}%</title>${parts}${wins}<text x="${cx}" y="${H-10}" text-anchor="middle">${W<560?esc(c.id.toUpperCase()):esc(c.code.split(' ')[0])}</text><text x="${cx}" y="${(top-(i%2===0?h*.18:0)-8).toFixed(1)}" text-anchor="middle">${pct(p)}%</text></g>`});
    fig.innerHTML=`<svg viewBox="0 0 ${W} ${H}" aria-label="Скайлайн прогресса: каждая башня — предмет"><defs><linearGradient id="bw" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#e9f3f7"/><stop offset="1" stop-color="#9cc3d3"/></linearGradient><linearGradient id="sd" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#f0c987"/><stop offset="1" stop-color="#d9a54f"/></linearGradient></defs>
      <circle cx="${W*.86}" cy="${H*.22}" r="${Math.min(46,H*.15)}" fill="#f0c987" opacity=".85"/>${back}${tw_}
      <path d="M0 ${ground} Q ${W*.25} ${ground-8} ${W*.5} ${ground} T ${W} ${ground} V ${H} H 0Z" fill="url(#sd)"/></svg>`;
  };
  const ro=new ResizeObserver(draw);ro.observe(fig);
}

/* ---------- ВИДЫ ---------- */
const V={};
V.home=()=>{
  const l=level(),nl=nextLesson(),terms=allTerms(),tod=terms[Math.floor(Date.now()/864e5)%terms.length];
  const totalL=C.reduce((s,c)=>s+c.lessons.length,0),doneL=Object.keys(S.done).length;
  const qb=C.map(c=>best(c.id)).filter(Boolean);const avg=qb.length?Math.round(qb.reduce((a,b)=>a+b,0)/qb.length):0;
  const d=today(),tdx=S.days[d]||0;
  const cells=[...Array(28)].map((_,i)=>{const x=new Date();x.setDate(x.getDate()-27+i);const v=S.days[ds(x)]||0;return `<i title="${ds(x)}: ${v} XP" style="background:${v?`color-mix(in srgb,var(--pos) ${Math.min(100,25+v)}%,var(--soft))`:'var(--soft)'}"></i>`}).join('');
  app.innerHTML=`<section class="band hero"><div class="wrap">
    <h1>Приедь в UOWD уже готовым</h1>
    <p class="lead">8 предметов BBA, бизнес в Дубае, кейсы реальных компаний, задания как в университете и игра, где ты управляешь своим бизнесом. Каждая башня — предмет: учись, и скайлайн вырастет.</p>
    <div class="sky fig" id="sky"></div></div>
    <div class="stats"><div><b>${l.name}</b><span>${l.next?`${S.xp}/${l.next} XP до ${l.nextName}`:'максимальный уровень'}</span></div><div><b>${streak()} дн.</b><span>серия занятий</span></div><div><b>${doneL}/${totalL}</b><span>уроков пройдено</span></div><div><b>${avg}%</b><span>средний лучший тест</span></div></div>
  </section>
  <section class="band"><div class="wrap grid2">
    <div class="card sand"><h3>${nl?'Следующий урок':'Все уроки пройдены'}</h3>${nl?`<p class="muted">${esc(nl[0].code)} · ${esc(nl[0].ru)}</p><p style="font-size:20px;font-weight:600">${esc(nl[0].lessons[nl[1]].title)}</p><button class="primary" onclick="location.hash='lesson-${nl[0].id}-${nl[1]}'">Продолжить</button>`:'<p>Переходи к заданиям и кейсам — там самое интересное.</p><button class="primary" onclick="location.hash=\'practice\'">К практике</button>'}</div>
    <div class="card"><h3>Термин дня</h3><p style="font:600 22px Unbounded,sans-serif;margin:.2em 0">${esc(tod.en)}</p><p><b>${esc(tod.ru)}.</b> ${esc(tod.d)}</p><a href="#cards" class="muted">Тренировать словарь →</a></div>
    <div class="card"><h3>План на сегодня</h3><ul class="plan">
      <li><span class="ck ${Object.values(S.done).includes(d)?'on':''}">${Object.values(S.done).includes(d)?'✓':''}</span>Пройти 1 урок (20 мин)</li>
      <li><span class="ck ${(S.cardsDay&&S.cardsDay.d===d&&S.cardsDay.n>=10)?'on':''}">${(S.cardsDay&&S.cardsDay.d===d&&S.cardsDay.n>=10)?'✓':''}</span>Повторить 10 карточек словаря</li>
      <li><span class="ck ${(S.quizDay===d)?'on':''}">${(S.quizDay===d)?'✓':''}</span>Пройти 1 тест</li>
      <li><span class="ck ${(S.gameDay===d)?'on':''}">${(S.gameDay===d)?'✓':''}</span>Сыграть 1 месяц в Dubai Hustle</li></ul>
      <p class="muted small">Сегодня: ${tdx} XP</p></div>
    <div class="card"><h3>Последние 4 недели</h3><div class="heat">${cells}</div><p class="muted small" style="margin-top:10px">Каждая клетка — день. Чем зеленее, тем больше XP. Регулярность важнее рывков.</p></div>
    <div class="card blue"><h3>Бизнес в Дубае</h3><p class="muted">Mainland или free zone, налоги 5% и 9%, визы, культура, ниши. Всё, что нужно, чтобы открыть своё дело.</p><button class="ghost" onclick="location.hash='dubai'">Открыть гид</button></div>
    <div class="card blue"><h3>Dubai Hustle</h3><p class="muted">${S.game?`Твой бизнес: месяц ${Math.min(S.game.month+1,24)} из 24, на счету AED ${Math.round(S.game.cash).toLocaleString('ru-RU')}.`:'Запусти кофейню, онлайн-магазин или агентство и проживи 24 месяца в реальной экономике Дубая.'}</p><button class="ghost" onclick="location.hash='game'">${S.game?'Продолжить игру':'Начать игру'}</button></div>
  </div></section>`;
  skyline(document.getElementById('sky'));
};

V.courses=()=>{
  app.innerHTML=`<section class="band"><div class="wrap"><h1>Предметы BBA</h1>
  <p class="lead muted" style="max-width:70ch">Первый год BBA в UOWD — это фундамент: менеджмент, маркетинг, учёт, экономика, статистика, финансы, право. Потом идут специализации. Здесь каждый предмет — 3 урока с конспектом, терминами, реальным примером и заданием, плюс тест.</p>
  <div class="clist">${C.map(c=>{const p=cprog(c);return `<a class="card course" href="#course-${c.id}"><span class="code">${esc(c.code)} · ${c.year} курс</span><h3>${esc(c.title)}</h3><span class="muted">${esc(c.ru)}. ${esc(c.about)}</span><div class="bar" aria-label="Прогресс ${pct(p)}%"><i style="width:${pct(p)}%"></i></div><span class="small muted">${lessonsDone(c)}/${c.lessons.length} уроков · лучший тест ${best(c.id)}%</span></a>`}).join('')}</div>
  <p class="note">Коды предметов взяты из handbook UOWD (2015–2018). Программы обновляются, поэтому после зачисления сверь названия и темы по своим subject outlines в Moodle.</p></div></section>`;
};

V.course=id=>{
  const c=C.find(x=>x.id===id);if(!c)return go('courses');
  const as=AS.filter(a=>a.course===id);
  app.innerHTML=`<section class="band hero"><div class="wrap"><a href="#courses" class="muted" style="color:#cfe2ea">← Все предметы</a><p style="margin-top:12px;color:#f0c987;font-weight:600">${esc(c.code)}</p><h1>${esc(c.title)}</h1><p class="lead">${esc(c.ru)}. ${esc(c.about)}</p></div><div style="height:28px"></div></section>
  <section class="band"><div class="wrap grid2">
    <div><h2>Уроки</h2><div class="lessons">${c.lessons.map((l,i)=>`<a href="#lesson-${c.id}-${i}" class="${S.done[c.id+'-'+i]?'done':''}"><span class="n">${S.done[c.id+'-'+i]?'✓':i+1}</span><span><b>${esc(l.title)}</b><br><span class="muted small">${l.terms.length} терминов · пример: ${esc(l.example.t)}</span></span></a>`).join('')}</div></div>
    <div style="display:grid;gap:16px;align-content:start">
      <div class="card sand"><h3>Тест по предмету</h3><p>${c.quiz.length} вопросов. Лучший результат: <b>${best(c.id)}%</b>. Порог для «зачёта» башни — 70%.</p><button class="primary" onclick="location.hash='quiz-${c.id}'">Пройти тест</button></div>
      ${as.length?as.map(a=>`<div class="card"><h3>Задание: ${esc(a.title)}</h3><p class="muted">${esc(a.brief)}</p><a href="#practice">Перейти к заданию →</a></div>`).join(''):''}
    </div></div></section>`;
};

V.lesson=(id,i)=>{
  const c=C.find(x=>x.id===id),L=c&&c.lessons[i];if(!L)return go('courses');
  const key=c.id+'-'+i,done=S.done[key];
  const prev=i>0?`#lesson-${id}-${i-1}`:null,next=i<c.lessons.length-1?`#lesson-${id}-${i+1}`:`#quiz-${id}`;
  app.innerHTML=`<section class="band"><div class="wrap">
    <p><a href="#course-${id}" class="muted">← ${esc(c.code)} ${esc(c.ru)}</a> <span class="muted">· урок ${i+1} из ${c.lessons.length}</span></p>
    <h1>${esc(L.title)}</h1>
    <div class="lesson"><div class="body">
      <h2 style="font-size:20px">Конспект</h2>${L.body.join('')}
      <div class="ex"><b>Реальный пример: ${L.example.t}.</b> ${L.example.x}</div>
      <h2 style="font-size:20px;margin-top:28px">Термины</h2>
      <div class="scroll"><table class="stack"><thead><tr><th>English</th><th>Русский</th><th>Что значит</th></tr></thead><tbody>${L.terms.map(t=>`<tr><td><b>${t[0]}</b></td><td>${t[1]}</td><td>${t[2]}</td></tr>`).join('')}</tbody></table></div>
      <h2 style="font-size:20px;margin-top:28px">Задание</h2><p>${L.task.q}</p>
      ${answerBox('L-'+key,L.task.q,L.task.model)}
      <div class="aiblock" style="margin-top:28px"><h2 style="font-size:20px">Спросить ментора по теме</h2><div class="row"><input type="text" id="askq" placeholder="Например: объясни разницу между EBIT и EBITDA на примере кафе" style="flex:1;min-width:220px"><button class="ghost" id="askb">Спросить</button></div><div class="ai-out" id="aska" hidden></div></div>
    </div>
    <aside class="side">
      <div class="card ${done?'':'sand'}"><h3>${done?'Урок пройден':'Закончил(а) урок?'}</h3><p class="muted small">${done?'Отмечено '+done+'.':'Отметь урок, чтобы башня выросла. +20 XP.'}</p>${done?'':'<button class="primary" id="mark">Отметить пройденным</button>'}</div>
      <div class="row">${prev?`<a class="ghost" href="${prev}" style="text-decoration:none;display:inline-flex;align-items:center">← Назад</a>`:''}<a class="primary" href="${next}" style="text-decoration:none;display:inline-flex;align-items:center">${i<c.lessons.length-1?'Следующий урок →':'К тесту →'}</a></div>
      <div class="card"><h3>Быстро запомнить</h3>${L.terms.map(t=>`<p class="small"><b>${t[0]}</b> — ${t[1]}</p>`).join('')}</div>
    </aside></div></div></section>`;
  bindAnswers(app);
  const m=document.getElementById('mark');if(m)m.onclick=()=>{S.done[key]=today();addXp(20);render()};
  const ab=document.getElementById('askb'),aq=document.getElementById('askq');
  const fire=()=>{if(aq.value.trim())ask(SYS+'\n\nТема урока: '+L.title+' ('+c.title+'). Конспект урока: '+L.body.join(' ').replace(/<[^>]+>/g,'')+'\n\nВопрос студента: '+aq.value+'\n\nОтветь коротко (до 180 слов), с примером из бизнеса в Дубае.',document.getElementById('aska'),ab)};
  ab.onclick=fire;aq.onkeydown=e=>{if(e.key==='Enter')fire()};
};

/* калькуляторы */
const CALC=[
 {id:'be',t:'Точка безубыточности',f:[['fixed','Постоянные затраты в месяц, AED',60000],['price','Цена за единицу, AED',18],['vc','Переменные затраты на единицу, AED',5]],
  run:v=>{const cm=v.price-v.vc;if(cm<=0)return['Цена ниже переменных затрат','каждая продажа убыточна'];const u=Math.ceil(v.fixed/cm);return[u.toLocaleString('ru-RU')+' ед./мес',`≈ ${Math.ceil(u/30)} в день · выручка AED ${(u*v.price).toLocaleString('ru-RU')} · маржинальный доход ${cm.toFixed(2)} на единицу`]}},
 {id:'ue',t:'Юнит-экономика: CAC и LTV',f:[['spend','Расходы на маркетинг, AED',20000],['newc','Новых клиентов',400],['aov','Средний чек, AED',150],['m','Маржа, %',40],['n','Покупок за жизнь клиента',4]],
  run:v=>{const cac=v.spend/v.newc,ltv=v.aov*v.m/100*v.n,r=ltv/cac;return['LTV/CAC = '+r.toFixed(1),`CAC AED ${cac.toFixed(0)} · LTV AED ${ltv.toFixed(0)} · ${r>=3?'здоровый канал, можно масштабировать':r>=1?'окупается, но тонко':'канал сжигает деньги'}`]}},
 {id:'npv',t:'NPV, IRR и окупаемость',f:[['inv','Вложения сегодня, AED',150000],['r','Ставка дисконтирования, %',12],['cf','Потоки по годам через запятую','60000,60000,60000,60000']],
  run:v=>{const cf=String(v.cf).split(',').map(Number).filter(x=>!isNaN(x));const npv=r=>cf.reduce((s,x,t)=>s+x/Math.pow(1+r,t+1),-v.inv);
   let lo=-.99,hi=5,irr=null;if(npv(lo)*npv(hi)<0){for(let k=0;k<100;k++){const mid=(lo+hi)/2;if(npv(lo)*npv(mid)<=0)hi=mid;else lo=mid}irr=(lo+hi)/2}
   let acc=-v.inv,pb=null;cf.forEach((x,t)=>{if(pb===null&&acc+x>=0)pb=t+(-acc)/x;acc+=x});
   return['NPV AED '+Math.round(npv(v.r/100)).toLocaleString('ru-RU'),`IRR ${irr===null?'—':(irr*100).toFixed(1)+'%'} · окупаемость ${pb===null?'не окупается':pb.toFixed(1)+' г.'} · ${npv(v.r/100)>0?'принять':'отклонить'}`]}},
 {id:'tax',t:'Налоги ОАЭ для компании',f:[['rev','Выручка за год, AED',900000],['profit','Прибыль за год, AED',420000],['qfz','Qualifying free zone (1 — да, 0 — нет)',0]],
  run:v=>{const vat=v.rev>375000?'обязательна':v.rev>187500?'добровольная возможна':'не нужна';const sbr=v.rev<=3000000;let ct=v.qfz?0:Math.max(0,v.profit-375000)*.09;
   return['Corporate tax AED '+Math.round(ct).toLocaleString('ru-RU'),`Регистрация VAT: ${vat}. ${sbr&&!v.qfz?'Выручка ≤ AED 3 млн — можно заявить Small Business Relief (для периодов до конца 2026) и платить 0.':''} ${v.qfz?'0% только на квалифицирующий доход при соблюдении условий.':''}`]}},
 {id:'mm',t:'Наценка vs маржа',f:[['cost','Себестоимость, AED',40],['price','Цена продажи без VAT, AED',100]],
  run:v=>[`Маржа ${((v.price-v.cost)/v.price*100).toFixed(1)}%`,`Наценка ${((v.price-v.cost)/v.cost*100).toFixed(1)}% · цена с VAT 5%: AED ${(v.price*1.05).toFixed(2)}`]},
 {id:'fv',t:'Сложный процент',f:[['pv','Начальная сумма, AED',20000],['pm','Пополнение в месяц, AED',1000],['r','Доходность в год, %',7],['y','Лет',5]],
  run:v=>{const r=v.r/100/12,n=v.y*12;const fv=v.pv*Math.pow(1+r,n)+(r?v.pm*(Math.pow(1+r,n)-1)/r:v.pm*n);const put=v.pv+v.pm*n;return['AED '+Math.round(fv).toLocaleString('ru-RU'),`вложено AED ${put.toLocaleString('ru-RU')}, доход AED ${Math.round(fv-put).toLocaleString('ru-RU')}`]}}
];
V.practice=()=>{
  app.innerHTML=`<section class="band"><div class="wrap"><h1>Практика</h1>
  <p class="lead muted" style="max-width:70ch">Калькуляторы, которые пригодятся и на экзамене, и в своём бизнесе. Ниже — задания в формате университетских assessments с критериями оценки.</p>
  <h2>Калькуляторы</h2><div class="grid3">${CALC.map(k=>`<div class="card calc" data-calc="${k.id}"><h3>${k.t}</h3>${k.f.map(f=>`<label>${f[1]}<input type="${typeof f[2]==='number'?'number':'text'}" id="c-${k.id}-${f[0]}" data-f="${f[0]}" value="${f[2]}" inputmode="decimal"></label>`).join('')}<div class="res"><span data-r1></span><small data-r2></small></div></div>`).join('')}</div>
  <h2 style="margin-top:40px">Задания как в UOWD</h2>
  ${AS.map(a=>{const c=C.find(x=>x.id===a.course);return `<details><summary>${esc(a.title)} <span class="tag">${esc(c.code)}</span> <span class="tag">${esc(a.words)}</span></summary>
    <p>${esc(a.brief)}</p><p><b>Критерии оценки:</b></p><ul>${a.rubric.map(r=>`<li>${esc(r)}</li>`).join('')}</ul>
    ${answerBox('A-'+a.id,a.title+'. '+a.brief,null,a.rubric.join('; '))}<div style="height:16px"></div></details>`}).join('')}
  </div></section>`;
  app.querySelectorAll('[data-calc]').forEach(el=>{const k=CALC.find(x=>x.id===el.dataset.calc);
    const run=()=>{const v={};el.querySelectorAll('[data-f]').forEach(i=>{v[i.dataset.f]=i.type==='number'?parseFloat(i.value)||0:i.value});const[a,b]=k.run(v);el.querySelector('[data-r1]').textContent=a;el.querySelector('[data-r2]').textContent=b};
    el.oninput=run;run()});
  bindAnswers(app);
};

V.cases=()=>{
  app.innerHTML=`<section class="band"><div class="wrap"><h1>Кейсы компаний региона</h1>
  <p class="lead muted" style="max-width:70ch">В UOWD большая часть оценок — case analysis. Прочитай кейс, ответь на вопросы своими словами, а потом попроси Claude оценить как преподаватель.</p>
  ${CASES.map(k=>`<details><summary>${esc(k.title)} ${k.tags.map(t=>`<span class="tag">${t}</span>`).join('')}</summary>
    ${k.text}<p>${k.terms.map(t=>`<span class="term">${t}</span>`).join(' ')}</p>
    ${k.qs.map((q,i)=>`<h3 style="margin-top:20px">Вопрос ${i+1}</h3><p>${q}</p>${answerBox('C-'+k.id+'-'+i,'Кейс: '+k.title+'. '+k.text.replace(/<[^>]+>/g,'')+'\nВопрос: '+q)}`).join('')}<div style="height:16px"></div></details>`).join('')}
  <p class="note">Факты в кейсах — по открытым источникам (пресс-релизы компаний, деловые СМИ) на 2025 год. Цифры округлены.</p></div></section>`;
  bindAnswers(app);
};

V.tests=()=>{
  app.innerHTML=`<section class="band"><div class="wrap"><h1>Тесты</h1>
  <p class="lead muted">Формат как на midterm: multiple choice с объяснением. 70% и выше засчитывает башню на скайлайне.</p>
  <div class="grid3"><div class="card blue"><h3>Экзамен-микс</h3><p class="muted">20 случайных вопросов из всех предметов. Лучший: ${best('exam')}%.</p><button class="ghost" onclick="location.hash='quiz-exam'">Начать</button></div>
  ${C.map(c=>`<div class="card"><span class="muted small">${esc(c.code)}</span><h3>${esc(c.ru)}</h3><p class="muted small">${c.quiz.length} вопросов · лучший ${best(c.id)}% · попыток ${(S.quiz[c.id]&&S.quiz[c.id].n)||0}</p><div class="bar"><i style="width:${best(c.id)}%"></i></div><p></p><button class="primary" onclick="location.hash='quiz-${c.id}'">Пройти</button></div>`).join('')}</div></div></section>`;
};
let QZ=null;
V.quiz=id=>{
  if(!QZ||QZ.id!==id){const src=id==='exam'?shuffle(C.flatMap(c=>c.quiz.map(q=>({...q,code:c.code})))).slice(0,20):shuffle(C.find(c=>c.id===id)?.quiz||[]);
    if(!src.length)return go('tests');
    QZ={id,qs:src.map(q=>{const o=shuffle(q.a.map((a,i)=>({a,ok:i===q.c})));return{...q,o}}),i:0,score:0,pick:null,wrong:[]}}
  const title=id==='exam'?'Экзамен-микс':C.find(c=>c.id===id).ru;
  if(QZ.i>=QZ.qs.length){const p=Math.round(QZ.score/QZ.qs.length*100);const r=S.quiz[id]||{best:0,n:0};
    if(!QZ.saved){r.best=Math.max(r.best,p);r.n++;r.last=p;S.quiz[id]=r;S.quizDay=today();QZ.saved=true;addXp(QZ.score*3)}
    app.innerHTML=`<section class="band"><div class="wrap quiz"><h1>${p}% — ${p>=85?'High Distinction':p>=75?'Distinction':p>=65?'Credit':p>=50?'Pass':'Fail'}</h1><p class="lead">${esc(title)}: ${QZ.score} из ${QZ.qs.length}. +${QZ.score*3} XP.</p>
    ${QZ.wrong.length?`<h2>Разбор ошибок</h2>${QZ.wrong.map(q=>`<div class="card" style="margin-bottom:12px"><p><b>${q.q}</b></p><p class="pos">Верно: ${q.a[q.c]}</p><p class="muted">${q.why}</p></div>`).join('')}`:'<p>Без единой ошибки.</p>'}
    <div class="row"><button class="primary" id="re">Ещё раз</button><a href="#tests" class="ghost" style="text-decoration:none;display:inline-flex;align-items:center">Все тесты</a></div></div></section>`;
    document.getElementById('re').onclick=()=>{QZ=null;render()};return}
  const q=QZ.qs[QZ.i];
  app.innerHTML=`<section class="band"><div class="wrap quiz"><p class="muted">${esc(title)} · вопрос ${QZ.i+1} из ${QZ.qs.length}${q.code?' · '+esc(q.code):''}</p><div class="bar"><i style="width:${QZ.i/QZ.qs.length*100}%"></i></div>
    <p class="qcard" style="margin-top:20px"><b>${q.q}</b></p>
    <div class="opts">${q.o.map((o,i)=>`<button data-o="${i}" class="${QZ.pick===null?'':o.ok?'ok':QZ.pick===i?'bad':''}" ${QZ.pick!==null?'disabled':''}>${o.a}</button>`).join('')}</div>
    ${QZ.pick!==null?`<div class="ex">${q.o[QZ.pick].ok?'<b class="pos">Верно.</b>':'<b class="neg">Неверно.</b>'} ${q.why}</div><button class="primary big" id="nx">${QZ.i<QZ.qs.length-1?'Дальше →':'Результат'}</button>`:''}
  </div></section>`;
  app.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{QZ.pick=+b.dataset.o;if(q.o[QZ.pick].ok)QZ.score++;else QZ.wrong.push(q);render()});
  const nx=document.getElementById('nx');if(nx){nx.onclick=()=>{QZ.i++;QZ.pick=null;render()};nx.focus()}
};

let FL={mode:'flash',flip:false,cur:null,f:'all',s:''};
V.cards=()=>{
  const T=allTerms().filter(t=>FL.f==='all'||t.c===FL.f);
  const box=t=>S.cards[t.en]||0;
  if(!FL.cur||!T.includes(FL.cur)){const min=Math.min(...T.map(box));const pool=T.filter(t=>box(t)===min);FL.cur=pool[Math.floor(Math.random()*pool.length)];FL.flip=false}
  const cnt=[0,1,2,3,4].map(b=>T.filter(t=>Math.min(box(t),4)===b).length);
  const list=T.filter(t=>!FL.s||(t.en+t.ru+t.d).toLowerCase().includes(FL.s.toLowerCase()));
  app.innerHTML=`<section class="band"><div class="wrap"><h1>Словарь бизнес-терминов</h1>
    <div class="row" style="margin-bottom:16px"><div class="seg"><button data-m="flash" class="${FL.mode==='flash'?'on':''}">Карточки</button><button data-m="list" class="${FL.mode==='list'?'on':''}">Список (${T.length})</button></div>
    <select id="cf" aria-label="Предмет" style="min-height:44px;border-radius:12px;padding:8px;border:1px solid var(--line);background:var(--bg)"><option value="all">Все предметы</option>${C.map(c=>`<option value="${c.id}" ${FL.f===c.id?'selected':''}>${esc(c.ru)}</option>`).join('')}</select></div>
    ${FL.mode==='flash'?`<div class="grid2"><div><div class="flash" id="fc" tabindex="0" role="button" aria-label="Перевернуть карточку">${FL.flip?`<div><div class="en">${esc(FL.cur.en)}</div><div class="ru">${esc(FL.cur.ru)}</div><p>${esc(FL.cur.d)}</p></div>`:`<div><div class="en">${esc(FL.cur.en)}</div><p>Нажми или пробел, чтобы увидеть перевод</p></div>`}</div>
      <div class="row" style="margin-top:14px"><button class="ghost" id="no">Ещё не знаю</button><button class="primary" id="yes">Знаю</button></div></div>
      <div class="card"><h3>Метод Лейтнера</h3><p class="muted">Термин, который ты знаешь, переезжает в следующую коробку и встречается реже. Ошибка — назад в первую.</p><div class="boxes">${cnt.map((n,i)=>`<span>Коробка ${i+1}<br><b>${n}</b></span>`).join('')}</div><p class="small muted" style="margin-top:12px">Сегодня повторено: ${(S.cardsDay&&S.cardsDay.d===today())?S.cardsDay.n:0}</p></div></div>`
    :`<input type="search" id="cs" placeholder="Поиск: margin, налог, equity…" value="${esc(FL.s)}" style="margin-bottom:12px"><div class="scroll"><table class="stack"><thead><tr><th>English</th><th>Русский</th><th>Определение</th><th>Коробка</th></tr></thead><tbody>${list.map(t=>`<tr><td><b>${esc(t.en)}</b></td><td>${esc(t.ru)}</td><td>${esc(t.d)}</td><td>${Math.min(box(t),4)+1}</td></tr>`).join('')}</tbody></table></div>`}
  </div></section>`;
  app.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{FL.mode=b.dataset.m;render()});
  document.getElementById('cf').onchange=e=>{FL.f=e.target.value;FL.cur=null;render()};
  const cs=document.getElementById('cs');if(cs){cs.oninput=()=>{FL.s=cs.value;const p=cs.selectionStart;render();const n=document.getElementById('cs');n.focus();n.setSelectionRange(p,p)}}
  const fc=document.getElementById('fc');
  if(fc){const flip=()=>{FL.flip=!FL.flip;render();document.getElementById('fc').focus()};fc.onclick=flip;fc.onkeydown=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();flip()}};
    const mark=ok=>{S.cards[FL.cur.en]=ok?Math.min(box(FL.cur)+1,5):0;const d=today();S.cardsDay=S.cardsDay&&S.cardsDay.d===d?{d,n:S.cardsDay.n+1}:{d,n:1};addXp(2);FL.cur=null;render()};
    document.getElementById('yes').onclick=()=>mark(true);document.getElementById('no').onclick=()=>mark(false)}
};

V.dubai=()=>{
  const tbl=t=>`<div class="scroll"><table class="stack"><thead><tr>${t.head.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${t.rows.map(r=>`<tr>${r.map((c,i)=>`<td>${i===0?'<b>'+c+'</b>':c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  app.innerHTML=`<section class="band hero"><div class="wrap"><h1>Бизнес в Дубае</h1><p class="lead">Город, который построил экономику на торговле, логистике, туризме и свободных зонах. Здесь — как он устроен и как открыть в нём своё дело.</p>
    <div class="facts">${D.facts.map(f=>`<div><b>${f[0]}</b><span>${f[1]}</span></div>`).join('')}</div></div><div style="height:28px"></div></section>
  <section class="band"><div class="wrap">
    <div class="toc">${D.chapters.map(c=>`<a href="#dubai" data-go="${c.id}">${c.title}</a>`).join('')}<a href="#dubai" data-go="phr">Арабские фразы</a><a href="#cases">Кейсы →</a></div>
    ${D.chapters.map(c=>`<div class="chap" id="ch-${c.id}" style="margin-top:36px"><h2>${c.title}</h2>${c.steps?`<ol class="steps">${c.steps.map(s=>`<li><div><b>${s[0]}</b><br><span class="muted">${s[1]}</span></div></li>`).join('')}</ol>`:''}${c.body?`<div style="max-width:78ch">${c.body}</div>`:''}${c.table?tbl(c.table):''}</div>`).join('')}
    <div class="chap" id="ch-phr" style="margin-top:36px"><h2>Арабские фразы для встреч</h2><div class="grid3">${D.phrases.map(p=>`<div class="card"><b>${p[0]}</b><br><span class="muted">${p[1]}</span></div>`).join('')}</div></div>
    <p class="note">Ставки налогов и правила виз указаны на конец 2025 года. Они меняются: перед решениями проверяй tax.gov.ae, dubaidet.gov.ae, icp.gov.ae и консультируйся с лицензированным специалистом.</p>
  </div></section>`;
  app.querySelectorAll('[data-go]').forEach(a=>a.onclick=e=>{e.preventDefault();document.getElementById('ch-'+a.dataset.go).scrollIntoView({behavior:'smooth'})});
};

const CHECK=['Прочитать и сохранить handbook и subject outlines своего первого семестра','Пройти все 8 тестов на 70%+','Сделать минимум 3 задания из раздела «Практика»','Ответить на вопросы 3 кейсов','Довести Dubai Hustle до 24-го месяца без банкротства','Прочитать «The Personal MBA» (Josh Kaufman)','Прочитать «The Lean Startup» (Eric Ries)','Подписаться на Arabian Business, Gulf News Business и Wamda','Завести LinkedIn и добавить «Incoming BBA student at UOWD»','Сходить на 1 бизнес-ивент в Дубае (GITEX, Step, любые митапы)','Выучить 9 арабских фраз из гида','Настроить Excel/Google Sheets: формулы SUM, IF, VLOOKUP/XLOOKUP, сводные таблицы'];
V.uni=()=>{
  const n=CHECK.filter((_,i)=>S.check[i]).length;
  app.innerHTML=`<section class="band"><div class="wrap"><h1>Учёба в UOWD</h1>
  <div class="grid2" style="align-items:start"><div>${AC.map(a=>`<div style="margin-bottom:28px"><h2 style="font-size:22px">${a.title}</h2>${a.body}</div>`).join('')}</div>
  <div class="card sand" style="position:sticky;top:80px"><h3>Чек-лист до первого семестра</h3><p class="muted small">${n} из ${CHECK.length} готово</p><div class="bar" style="margin-bottom:10px"><i style="width:${n/CHECK.length*100}%"></i></div>
    <ul class="plan">${CHECK.map((c,i)=>`<li><button class="ck ${S.check[i]?'on':''}" data-ck="${i}" aria-label="Отметить" style="background:${S.check[i]?'var(--pos)':'transparent'}">${S.check[i]?'✓':''}</button>${c}</li>`).join('')}</ul></div></div>
  <p class="note">Данные об оценках и структуре — по правилам University of Wollongong; конкретные требования в Дубае смотри в своём handbook и outlines.</p></div></section>`;
  app.querySelectorAll('[data-ck]').forEach(b=>b.onclick=()=>{const i=b.dataset.ck;S.check[i]=!S.check[i];if(S.check[i])addXp(10);else save();render()});
};

V.game=()=>{
  app.innerHTML=`<section class="band"><div class="wrap" id="gw"></div></section>`;
  const gw=document.getElementById('gw');
  const sv=()=>{if(S.game&&S.game.month!==S._gm){S.gameDay=today();S._gm=S.game.month}save()};
  window.Game.render(gw,S,sv,addXp,pickQ);
};

/* ---------- роутер ---------- */
let lastHash=null;
function render(){
  const h=(location.hash||'#home').slice(1);const p=h.split('-');
  document.querySelectorAll('#tabs a').forEach(a=>a.classList.toggle('on',a.dataset.r===p[0]||(p[0]==='course'||p[0]==='lesson')&&a.dataset.r==='courses'||(p[0]==='quiz'&&a.dataset.r==='tests')));
  try{
    if(p[0]==='course')V.course(p[1]);
    else if(p[0]==='lesson')V.lesson(p[1],+p[2]);
    else if(p[0]==='quiz')V.quiz(p[1]);
    else(V[p[0]]||V.home)();
  }catch(e){app.innerHTML=`<div class="wrap band"><h2>Что-то пошло не так</h2><p class="muted">${esc(e.message)}</p><a href="#home">На главную</a></div>`}
  if(h!==lastHash){if(lastHash!==null)window.scrollTo(0,0);lastHash=h}
  chip();
}
window.addEventListener('hashchange',()=>{if(!location.hash.startsWith('#quiz'))QZ=null;render()});
render();
}
