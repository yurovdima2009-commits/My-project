{
const SUBS=['rus','math','soc'];
const KEY='ege-course-v2';
const $=id=>document.getElementById(id);
const view=$('view');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const plural=(n,a,b,c)=>{const m=n%10,h=n%100;return m===1&&h!==11?a:m>=2&&m<=4&&(h<12||h>14)?b:c};
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const shuffle=(a,r=Math.random)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const seeded=s=>{let x=s%2147483647||7;return()=>(x=x*16807%2147483647)/2147483647};
const hash=s=>{let h=0;for(const c of s)h=(h*31+c.charCodeAt(0))|0;return Math.abs(h)+1};
const DAILY=20,VARS=6,LVL=200;
const TITLES=['Новичок','Ученик','Хорошист','Отличник','Медалист','Знаток','Магистр ЕГЭ','Легенда'];

// ---------- state ----------
let S={xp:0,days:[],day:{d:'',n:0},solved:0,correct:0,read:{},lessons:{},vars:{},blitz:{},ach:{},exam:'2027-06-01',mock:0,perfect:0};
const load=d=>{if(d&&typeof d==='object'&&'xp' in d)S=Object.assign(S,d)};
try{load(JSON.parse(localStorage.getItem(KEY)||'null'))}catch(e){}
if(window.claude?.hot?.data)load(window.claude.hot.data);
window.claude?.hot?.snapshot?.(()=>S);
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};

// course tasks get stable ids
SUBS.forEach(s=>COURSE[s].lessons.forEach((l,i)=>{l.id=s+'-'+(i+1);l.sub=s;l.tasks.forEach((t,j)=>{t.id=l.id+'-'+j;t.topic=l.t})}));

const streak=()=>{const set=new Set(S.days);let d=new Date(),n=0;if(!set.has(today()))d.setDate(d.getDate()-1);
  for(;;){const k=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');if(!set.has(k))break;n++;d.setDate(d.getDate()-1)}return n};
const level=()=>Math.floor(S.xp/LVL)+1;
const dayCount=()=>S.day.d===today()?S.day.n:0;
const daysLeft=()=>{const m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(S.exam||'');if(!m)return null;const n=new Date(),a=new Date(n.getFullYear(),n.getMonth(),n.getDate());return Math.round((new Date(+m[1],m[2]-1,+m[3])-a)/864e5)};

function activity(ok,xp){
  const t=today();if(!S.days.includes(t))S.days.push(t);if(S.days.length>400)S.days=S.days.slice(-400);
  if(S.day.d!==t)S.day={d:t,n:0};const before=S.day.n;S.day.n++;S.solved++;if(ok)S.correct++;
  if(xp)addXP(xp,true);
  if(before<DAILY&&S.day.n>=DAILY){addXP(50,true);toast('Дневная цель выполнена! <b>+50 XP</b>');burst()}
  save();checkAch();chips();
}
function addXP(n,quiet){const l=level();S.xp+=n;if(level()>l){toast(`Новый уровень ${level()}: <b>${TITLES[Math.min(level()-1,TITLES.length-1)]}</b>`);burst()}else if(!quiet)toast(`<b>+${n} XP</b>`);save()}

// ---------- achievements ----------
const lessonDone=l=>!!(S.lessons[l.id]&&S.lessons[l.id].done);
const ACH=[
 ['first','Первый шаг','Реши первое задание верно',()=>S.correct>=1],
 ['lesson','Урок за плечами','Пройди урок на 70% и выше',()=>SUBS.some(s=>COURSE[s].lessons.some(lessonDone))],
 ['tri','Три кита','Пройди урок в каждом предмете',()=>SUBS.every(s=>COURSE[s].lessons.some(lessonDone))],
 ['course','Предмет освоен','Пройди все уроки одного предмета',()=>SUBS.some(s=>COURSE[s].lessons.every(lessonDone))],
 ['s3','Три дня подряд','Занимайся три дня без пропусков',()=>streak()>=3],
 ['s7','Неделя силы','Занимайся семь дней подряд',()=>streak()>=7],
 ['t100','Сотня','Реши 100 заданий',()=>S.solved>=100],
 ['perfect','Без единой ошибки','Реши вариант на 100%',()=>S.perfect>=1],
 ['mock','Как на экзамене','Сдай пробник на время',()=>S.mock>=1],
 ['blitz','Молния','Набери 20 очков в блице',()=>Object.values(S.blitz).some(v=>v>=20)]];
function checkAch(){ACH.forEach(a=>{if(!S.ach[a[0]]&&a[3]()){S.ach[a[0]]=today();save();setTimeout(()=>{toast(`Достижение: <b>${a[1]}</b>`);burst()},400)}})}
const medal=(on,i)=>`<svg viewBox="0 0 42 42"><path d="M13 2h7l3 12h-7zM29 2h-7l-3 12h7z" fill="${on?['#e23a48','#2f5bea','#f28a1e'][i%3]:'#9aa0b5'}"/><circle cx="21" cy="26" r="14" fill="${on?'#ffcf33':'#c9cdd9'}"/><circle cx="21" cy="26" r="10" fill="none" stroke="${on?'#d9a400':'#aab0c0'}" stroke-width="2"/><path d="M21 19l2.2 4.5 4.8.7-3.5 3.4.8 4.9-4.3-2.3-4.3 2.3.8-4.9-3.5-3.4 4.8-.7z" fill="${on?'#fff':'#e6e8ee'}"/></svg>`;

// ---------- fx ----------
let toastT;
function toast(html){let t=document.querySelector('.toast');if(!t){t=document.createElement('div');t.className='toast';t.setAttribute('role','status');document.body.appendChild(t)}t.innerHTML=html;clearTimeout(toastT);toastT=setTimeout(()=>t.remove(),2600)}
function burst(){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const cv=$('fx'),x=cv.getContext('2d'),W=cv.width=innerWidth,H=cv.height=innerHeight,cols=['#e23a48','#2f5bea','#f28a1e','#ffcf33','#45d08a'];
  const P=Array.from({length:120},()=>({x:W/2,y:H*.35,vx:(Math.random()-.5)*14,vy:Math.random()*-12-3,s:Math.random()*6+4,c:cols[Math.floor(Math.random()*5)],r:Math.random()*6}));
  let f=0;const step=()=>{x.clearRect(0,0,W,H);P.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=.35;p.vx*=.99;p.r+=.2;x.save();x.translate(p.x,p.y);x.rotate(p.r);x.fillStyle=p.c;x.fillRect(-p.s/2,-p.s/4,p.s,p.s/2);x.restore()});if(++f<110)requestAnimationFrame(step);else x.clearRect(0,0,W,H)};step();
}

// ---------- art ----------
const ART={
 rus:`<svg class="art" viewBox="0 0 300 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><text x="24" y="160" font-family="Unbounded,sans-serif" font-weight="800" font-size="112" fill="currentColor" opacity=".95">Аа</text><path d="M70 40l22-18" stroke="currentColor" stroke-width="10" stroke-linecap="round"/><text x="226" y="70" font-family="Unbounded,sans-serif" font-weight="800" font-size="54" fill="currentColor" opacity=".35">«»</text><g fill="currentColor" opacity=".3"><circle cx="262" cy="150" r="7"/><circle cx="282" cy="150" r="7"/></g><path d="M20 182h260" stroke="currentColor" stroke-width="3" opacity=".35" stroke-dasharray="4 8"/></svg>`,
 math:`<svg class="art" viewBox="0 0 300 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g stroke="currentColor" opacity=".25" stroke-width="1">${Array.from({length:15},(_,i)=>`<path d="M${i*22} 0V200"/>`).join('')}${Array.from({length:10},(_,i)=>`<path d="M0 ${i*22}H300"/>`).join('')}</g><path d="M20 176H285M150 192V12" stroke="currentColor" stroke-width="3"/><path d="M58 22Q150 330 242 22" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round"/><circle cx="150" cy="176" r="10" fill="var(--sun)" stroke="currentColor" stroke-width="3"/><path d="M196 96l60-30" stroke="var(--sun)" stroke-width="5" stroke-linecap="round"/><text x="12" y="160" font-family="Unbounded,sans-serif" font-weight="700" font-size="22" fill="currentColor">f′(x)</text></svg>`,
 soc:`<svg class="art" viewBox="0 0 300 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d="M150 18L262 70H38z" fill="currentColor"/><rect x="44" y="76" width="212" height="12" fill="currentColor"/>${[64,108,152,196,240].map(x=>`<rect x="${x-9}" y="94" width="18" height="70" rx="3" fill="currentColor" opacity=".9"/>`).join('')}<rect x="34" y="166" width="232" height="12" fill="currentColor"/><rect x="22" y="180" width="256" height="12" fill="currentColor" opacity=".7"/><circle cx="150" cy="52" r="9" fill="var(--sun)"/></svg>`};

// ---------- shared chrome ----------
function navHTML(route){
  const items=[['home','Главная'],['rus','Русский'],['math','Математика'],['soc','Общество'],['variants','Варианты'],['blitz','Блиц']];
  $('nav').innerHTML=items.map(([k,n])=>`<a href="#${k}" class="${route===k||route.startsWith(k+'-')?'on':''}">${SUBS.includes(k)?`<i class="dot" style="background:var(--${k})"></i>`:''}${n}</a>`).join('');
}
function chips(){
  const st=streak();
  $('chips').innerHTML=`<span class="chip" title="Серия дней"><svg viewBox="0 0 24 24"><path d="M12 2c1 4 5 6 5 11a5 5 0 0 1-10 0c0-3 2-4 2-7 2 1 3 3 3 5 1-2 1-5 0-9z" fill="${st?'#f28a1e':'#9aa0b5'}"/></svg>${st}</span><span class="chip xp" title="Опыт"><svg viewBox="0 0 24 24"><path d="M12 2l3 7h7l-5.5 4.5 2 7.5L12 17l-6.5 4 2-7.5L2 9h7z" fill="#ffcf33"/></svg>${S.xp}</span>`;
}
const subProgress=s=>{const L=COURSE[s].lessons;return{done:L.filter(lessonDone).length,all:L.length}};
const nextLesson=()=>{let best=null;SUBS.forEach(s=>COURSE[s].lessons.forEach(l=>{if(!best&&!lessonDone(l)&&(S.read[l.id]||S.lessons[l.id]))best=l}));
  if(best)return best;for(const s of SUBS){const l=COURSE[s].lessons.find(x=>!lessonDone(x));if(l&&subProgress(s).done<=Math.min(...SUBS.map(x=>subProgress(x).done)))return l}
  for(const s of SUBS){const l=COURSE[s].lessons.find(x=>!lessonDone(x));if(l)return l}return null};

// ---------- views ----------
function home(){
  const d=daysLeft(),lv=level(),inLv=S.xp%LVL,dc=dayCount(),pct=Math.min(dc/DAILY,1),st=streak(),nl=nextLesson();
  const totalL=SUBS.reduce((a,s)=>a+COURSE[s].lessons.length,0),doneL=SUBS.reduce((a,s)=>a+subProgress(s).done,0);
  view.innerHTML=`<div class="in band">
  <section class="hero"><div><h1>Готовимся к ЕГЭ по шагам</h1><p>Три предмета, ${totalL} ${plural(totalL,'урок','урока','уроков')}: сначала разбираем тему, потом решаем, а варианты и блиц закрепляют.</p></div>
  <div class="stats">
    <div class="stat"><b>${d===null?'—':Math.max(d,0)}</b><span>${d===null?'укажи дату':d<0?'экзамен прошёл':plural(Math.max(d,0),'день','дня','дней')+' до экзамена'}</span><input type="date" id="exam" value="${esc(S.exam||'')}" aria-label="Дата экзамена"></div>
    <div class="stat"><b>${st}</b><span>${plural(st,'день','дня','дней')} подряд</span><span class="small">${S.days.includes(today())?'Сегодня уже занимался':'Реши задание, чтобы продлить серию'}</span></div>
    <div class="stat"><b>${lv}</b><span>уровень · ${TITLES[Math.min(lv-1,TITLES.length-1)]}</span><div class="xpbar"><i style="width:${inLv/LVL*100}%"></i></div><span class="small">${inLv} / ${LVL} XP</span></div>
    <div class="stat ring"><svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="26" fill="none" stroke="var(--line)" stroke-width="8"/><circle cx="32" cy="32" r="26" fill="none" stroke="var(--ok)" stroke-width="8" stroke-linecap="round" stroke-dasharray="${163.4*pct} 999" transform="rotate(-90 32 32)"/><text x="32" y="37" text-anchor="middle" font-family="Unbounded,sans-serif" font-weight="700" font-size="14" fill="currentColor">${dc}</text></svg><div><span>цель дня</span><br><span class="small">${DAILY} заданий</span></div></div>
  </div></section>
  <section class="covers">${SUBS.map(s=>{const p=subProgress(s),c=COURSE[s];return `<a class="cover s-${s}" href="#${s}">${ART[s]}<div class="meta"><h2>${c.n}</h2><p>${c.lessons.length} ${plural(c.lessons.length,'урок','урока','уроков')} · ${VARS} вариантов</p><div class="pbar"><i style="width:${p.done/p.all*100}%"></i></div><div class="pl"><span>пройдено ${p.done} из ${p.all}</span><span>${Math.round(p.done/p.all*100)}%</span></div></div></a>`}).join('')}</section>
  <section class="split">
    <div class="panel">${nl?`<h2>Продолжить</h2><div class="next s-${nl.sub}" style="margin-top:16px"><div class="num">${nl.id.split('-')[1]}</div><div><span class="mute small">${COURSE[nl.sub].n}</span><h3>${esc(nl.t)}</h3><span class="mute small">${S.lessons[nl.id]?'лучший результат '+S.lessons[nl.id].best+' из '+nl.tasks.length:S.read[nl.id]?'теория прочитана, осталась практика':nl.tasks.length+' заданий после теории'}</span></div><a class="btn go" href="#${nl.id}">Открыть урок</a></div>`:`<h2>Все уроки пройдены!</h2><p>Переходи к вариантам и пробникам.</p>`}
      <div class="promo"><a href="#variants"><b>Варианты</b><span class="mute small">${VARS*3} вариантов, тренировка или пробник на время</span></a><a href="#blitz"><b>Блиц</b><span class="mute small">Минута на скорость: ударения, счёт, термины</span></a></div></div>
    <div class="panel"><h2>Достижения <span class="mute" style="font-size:16px">${Object.keys(S.ach).length}/${ACH.length}</span></h2><div class="badges">${ACH.map((a,i)=>`<div class="badge ${S.ach[a[0]]?'':'off'}">${medal(!!S.ach[a[0]],i)}<div><b>${a[1]}</b><span>${a[2]}</span></div></div>`).join('')}</div></div>
  </section></div>`;
  $('exam').addEventListener('change',e=>{S.exam=e.target.value;save();home()});
}

function course(s){
  const c=COURSE[s],p=subProgress(s);
  view.innerHTML=`<section class="shead s-${s}"><div class="in"><div><div class="crumbs"><a href="#home">Главная</a> / курс</div><h1>${c.n}</h1><p>${c.lessons.length} ${plural(c.lessons.length,'урок','урока','уроков')}. В каждом: разбор темы с правилами и ловушками, затем практика с проверкой. Урок засчитывается при 70% верных ответов.</p>
  <div class="row"><a class="btn" href="#${(c.lessons.find(l=>!lessonDone(l))||c.lessons[0]).id}">${p.done?'Продолжить':'Начать с урока 1'}</a><a class="btn ghost" href="#variants" data-vs="${s}">Варианты</a><a class="btn ghost" href="#blitz">Блиц</a></div></div>${ART[s]}</div></section>
  <div class="in band s-${s}"><div class="row" style="justify-content:space-between;margin-bottom:18px"><h2>Программа курса</h2><span class="mute">пройдено ${p.done} из ${p.all}</span></div>
  <ol class="path">${c.lessons.map((l,i)=>{const r=S.lessons[l.id],dn=lessonDone(l);return `<li><div class="node ${dn?'done':(r||S.read[l.id])?'part':''}">${dn?'✓':i+1}</div><a class="lcard" href="#${l.id}"><div><h3>${esc(l.t)}</h3><p>${esc(l.d)}</p>
  <span class="tag ${S.read[l.id]?'ok':''}">${S.read[l.id]?'теория прочитана':'теория'}</span><span class="tag ${dn?'ok':''}">${r?'практика '+r.best+'/'+l.tasks.length:l.tasks.length+' заданий'}</span></div><span class="st">${dn?'Пройден':r?'Повторить':'Начать'} →</span></a></li>`}).join('')}</ol></div>`;
}

// ---------- task card (shared) ----------
const norm=v=>String(v).toLowerCase().replace(/ё/g,'е').replace(/,/g,'.').replace(/[\s−–]/g,m=>m.trim()?'-':'');
function check(t,v){
  if(v===null||v===undefined||v==='')return false;
  if(t.k==='ch')return v===t.a;
  if(t.k==='mu')return String(v).replace(/\D/g,'').split('').sort().join('')===t.o[0];
  const n=norm(v);return t.o.some(a=>{const x=norm(a);return x===n||(n!==''&&!isNaN(+n)&&!isNaN(+x)&&Math.abs(+x-+n)<1e-9)});
}
const rightText=t=>t.k==='ch'?(t.a+1)+') '+t.o[t.a]:String(t.o[0]).replace('.',',').replace(/^-/,'−');
const yourText=(t,v)=>v===null||v===undefined||v===''?'нет ответа':t.k==='ch'?(v+1)+') '+t.o[v]:String(v);
function taskHTML(t,n,v,shown){
  const ok=shown&&check(t,v);let body;
  if(t.k==='ch')body=`<div class="opts">${t.o.map((o,i)=>{let c='';if(shown){if(i===t.a)c='right';else if(i===v)c='wrong'}return `<button class="opt ${c}" data-opt="${i}" aria-pressed="${v===i}" ${shown?'disabled':''}><span>${i+1})</span>${esc(o)}</button>`}).join('')}</div>`;
  else body=`<label class="h" for="ans">Ответ ${t.k==='mu'?'— цифры без пробелов и запятых':'— как в бланке: одна клетка, один символ'}</label><input id="ans" class="cells" maxlength="17" autocomplete="off" spellcheck="false" value="${esc(v??'')}" ${shown?'readonly':''}>`;
  return `<div class="tmeta"><span class="tnum">№ ${n}</span><span>${esc(t.topic||'')}</span></div><p class="q">${esc(t.q)}</p>${body}
  ${shown?`<div class="verdict ${ok?'ok':'bad'}"><b>${ok?'Верно!':'Ответ: '+esc(rightText(t))}</b><p>${esc(t.e)}</p></div>`:''}`;
}
const readAns=t=>{if(t.k==='ch')return R.v;const a=$('ans');return a?a.value.trim():''};

// ---------- runner: lesson practice & variants ----------
let R=null,tick=null;
function stopTick(){if(tick){clearInterval(tick);tick=null}}
function startRun(o){R=Object.assign({i:0,ans:[],res:[],v:null,shown:false,finished:false},o);R.ans=R.list.map(()=>null);if(R.exam){R.end=Date.now()+R.list.length*120000;stopTick();tick=setInterval(timerTick,1000)}renderRun()}
function timerTick(){const el=$('timer');if(!R||!R.exam||R.finished){stopTick();return}const left=Math.max(0,R.end-Date.now());if(el){el.textContent=mmss(left);el.classList.toggle('low',left<60000)}if(left<=0)finishRun()}
const mmss=ms=>{const s=Math.ceil(ms/1000);return (s>=3600?Math.floor(s/3600)+':':'')+String(Math.floor(s%3600/60)).padStart(s>=3600?2:1,'0')+':'+String(s%60).padStart(2,'0')};
function runBox(){return R.kind==='lesson'?$('practice'):view.querySelector('#runbox')}
function renderRun(){
  const box=runBox();if(!box)return;
  if(R.finished){box.innerHTML=resultHTML();return}
  const t=R.list[R.i],v=R.exam?R.ans[R.i]:R.v;
  const side=`<div class="card"><div class="row" style="justify-content:space-between"><h3 style="font-size:18px">${R.title}</h3>${R.exam?`<span class="timer" id="timer">${mmss(R.end-Date.now())}</span>`:''}</div>
   <div class="sheet">${R.list.map((x,i)=>{const c=R.exam?(R.ans[i]!==null&&R.ans[i]!==''?'has':''):R.res[i]===true?'ok':R.res[i]===false?'bad':'';return `<button data-go="${i}" class="${c} ${i===R.i?'cur':''}" aria-label="Задание ${i+1}" ${!R.exam&&R.kind==='lesson'?'disabled':''}>${i+1}</button>`}).join('')}</div>
   <p class="small mute" style="margin:12px 0 0">${R.exam?'Ответы проверятся после завершения. На каждое задание — 2 минуты.':`Верно: ${R.res.filter(x=>x===true).length} из ${R.list.length}`}</p>
   ${R.exam?`<div class="row" style="margin-top:12px"><button class="btn dark" id="finish">Завершить пробник</button></div>`:''}</div>`;
  const shown=!R.exam&&R.shown;
  const btns=R.exam?`<button class="btn go" id="saveNext">${R.i<R.list.length-1?'Сохранить и дальше →':'Сохранить ответ'}</button>${R.i>0?'<button class="btn" id="prev">← Назад</button>':''}`
   :shown?`<button class="btn go" id="cont">${R.i<R.list.length-1?'Следующее задание →':'Посмотреть итог'}</button>`:`<button class="btn go" id="check">Проверить</button><button class="btn" id="skipT">Не знаю</button>`;
  box.innerHTML=`<div class="run"><div class="card">${taskHTML(t,R.i+1,R.exam?R.ans[R.i]:v,shown)}<div class="row">${btns}</div></div>${side}</div>`;
  const a=$('ans');if(a&&!shown&&matchMedia('(hover:hover)').matches)a.focus({preventScroll:true});
}
function checkCurrent(skip){
  const t=R.list[R.i],v=skip?'':readAns(t);if(!skip&&(v===null||v===''))return;
  R.v=skip?null:v;R.shown=true;const ok=!skip&&check(t,v);R.res[R.i]=ok;R.ans[R.i]=R.v;
  activity(ok,ok?R.xp:0);renderRun();$('cont')?.focus({preventScroll:true});
}
function moveOn(){if(R.i<R.list.length-1){R.i++;R.v=null;R.shown=false;renderRun();runBox().scrollIntoView({block:'start',behavior:'smooth'})}else finishRun()}
function finishRun(){
  stopTick();if(R.exam){R.res=R.list.map((t,i)=>check(t,R.ans[i]));R.list.forEach((t,i)=>activity(R.res[i],R.res[i]?R.xp:0))}
  R.finished=true;const sc=R.res.filter(x=>x===true).length,n=R.list.length;
  if(R.kind==='lesson'){const prev=S.lessons[R.lid],done=sc/n>=.7;S.lessons[R.lid]={best:Math.max(prev?.best||0,sc),done:!!(prev?.done||done)};if(done&&!prev?.done){addXP(40);burst()}}
  else{const k=R.vid;S.vars[k]=Math.max(S.vars[k]??-1,sc);if(R.exam)S.mock++;if(sc===n){S.perfect++;burst()}addXP(R.exam?30:15)}
  save();checkAch();chips();renderRun();runBox().scrollIntoView({block:'start',behavior:'smooth'});
}
function resultHTML(){
  const sc=R.res.filter(x=>x===true).length,n=R.list.length,p=sc/n;
  const g=p>=.85?'Отлично! Так держать.':p>=.7?'Хорошо! Тема засчитана.':p>=.45?'Неплохо, но стоит повторить теорию.':'Нужно вернуться к теории и попробовать ещё раз.';
  return `<div class="card"><div class="result"><div class="big">${sc}/${n}</div><div><h2>${g}</h2><p class="mute" style="margin:8px 0 14px">${R.kind==='lesson'?(p>=.7?'Урок пройден. ':'Для зачёта нужно 70% верных. ')+'Ошибки разобраны ниже.':R.exam?'Пробник завершён. Это первичные баллы за первую часть.':'Вариант решён.'}</p>
  <div class="row"><button class="btn go" id="again">Решить ещё раз</button>${R.kind==='lesson'?(R.nextId?`<a class="btn" href="#${R.nextId}">Следующий урок →</a>`:`<a class="btn" href="#variants">К вариантам →</a>`)+'<button class="btn" id="toTheory">Повторить теорию</button>':'<button class="btn" id="toList">Все варианты</button>'}</div></div></div>
  <ul class="rev">${R.list.map((t,i)=>R.res[i]?'':`<li class="bad"><span class="tnum">№ ${i+1}</span> <span class="mute small">${esc(t.topic||'')}</span><p class="q">${esc(t.q)}</p><p style="margin:0"><b>Твой ответ:</b> ${esc(yourText(t,R.ans[i]))} · <b>Верно:</b> ${esc(rightText(t))}</p><p class="mute" style="margin:6px 0 0">${esc(t.e)}</p></li>`).join('')||'<li>Ошибок нет — идеально!</li>'}</ul></div>`;
}

// ---------- lesson ----------
let lessonTab='th';
function lesson(l){
  const c=COURSE[l.sub],i=+l.id.split('-')[1],nx=c.lessons[i];
  stopTick();R=null;
  view.innerHTML=`<section class="shead s-${l.sub}"><div class="in"><div><div class="crumbs"><a href="#home">Главная</a> / <a href="#${l.sub}">${c.n}</a> / урок ${i} из ${c.lessons.length}</div><h1>${esc(l.t)}</h1><p>${esc(l.d)}</p>
  <div class="tabs" role="tablist"><button role="tab" data-tab="th" aria-selected="${lessonTab==='th'}">1. Разбор темы</button><button role="tab" data-tab="pr" aria-selected="${lessonTab==='pr'}">2. Практика · ${l.tasks.length}</button></div></div>${ART[l.sub]}</div></section>
  <div class="in band s-${l.sub}"><div id="theory" ${lessonTab==='th'?'':'hidden'}><article class="read">${l.th}</article>
  <div class="cta read"><div><b>Тема разобрана?</b><br><span class="mute">Закрепим на ${l.tasks.length} заданиях с проверкой и объяснениями.</span></div><button class="btn go" id="toPractice">Перейти к практике →</button></div></div>
  <div id="practice" ${lessonTab==='pr'?'':'hidden'}></div></div>`;
  view.dataset.lid=l.id;
  if(lessonTab==='pr')beginLesson(l,nx);
}
function beginLesson(l,nx){startRun({kind:'lesson',lid:l.id,title:'Практика',list:l.tasks,xp:10,nextId:nx?nx.id:null})}
function setLessonTab(tab){
  const l=findLesson(view.dataset.lid);if(!l)return;lessonTab=tab;
  if(tab==='pr'&&!S.read[l.id]){S.read[l.id]=today();save()}
  view.querySelectorAll('[data-tab]').forEach(b=>b.setAttribute('aria-selected',b.dataset.tab===tab));
  $('theory').hidden=tab!=='th';$('practice').hidden=tab!=='pr';
  if(tab==='pr'&&!R){const c=COURSE[l.sub],nx=c.lessons[+l.id.split('-')[1]];beginLesson(l,nx)}
  view.querySelector('.tabs').scrollIntoView({block:'start',behavior:'smooth'});
}
const findLesson=id=>{const m=/^(rus|math|soc)-(\d+)$/.exec(id||'');return m?COURSE[m[1]].lessons[+m[2]-1]:null};

// ---------- variants ----------
let vSub='rus';
function buildVariant(s,n){
  const r=seeded(hash(s+'#'+n)),out=[];
  COURSE[s].lessons.forEach(l=>{const pool=shuffle(l.tasks,r);out.push(pool[0]);
    if(l.gen){const g=l.gen(r);g.topic=l.t;g.id='g';out.push(g)}else out.push(pool[1])});
  if(s==='rus')out.splice(1,0,stressTask(r));
  return out;
}
function stressTask(r){const p=shuffle(STRESS,r).slice(0,4),w=Math.floor(r()*4);return Object.assign(C('В каком слове ударение выделено НЕВЕРНО?',p.map((x,i)=>i===w?x[1]:x[0]),w,`Правильно: ${p[w][0]}.`),{topic:'Орфоэпия: ударения'})}
function variants(){
  stopTick();R=null;
  view.innerHTML=`<div class="in band s-${vSub}"><h1>Варианты</h1><p class="mute" style="max-width:62ch;margin:10px 0 20px">В каждом варианте задания по всем темам курса. «Тренировка» — с проверкой после каждого ответа. «Пробник» — как на экзамене: таймер, ответы проверяются в конце.</p>
  <div class="seg">${SUBS.map(s=>`<button class="s-${s}" data-vsub="${s}" aria-pressed="${s===vSub}">${COURSE[s].n}</button>`).join('')}</div>
  <div id="runbox"><div class="vgrid">${Array.from({length:VARS},(_,i)=>{const k=vSub+'-'+(i+1),b=S.vars[k],n=buildVariant(vSub,i+1).length;return `<div class="vcard"><h3>Вариант ${i+1}</h3><span class="mute">${n} заданий · пробник ${n*2} мин</span><span>${b===undefined?'ещё не решён':'лучший результат: <b>'+b+' из '+n+'</b>'}</span><div class="row"><button class="btn" data-var="${i+1}">Тренировка</button><button class="btn go" data-var="${i+1}" data-exam="1">Пробник</button></div></div>`}).join('')}</div></div></div>`;
}
function openVariant(n,exam){const list=buildVariant(vSub,n);startRun({kind:'var',vid:vSub+'-'+n,title:`Вариант ${n}`+(exam?' · пробник':''),list,exam,xp:exam?12:8});view.querySelector('#runbox').scrollIntoView({block:'start'})}

// ---------- blitz ----------
const BM={rus:['Ударения','Выбери верное ударение из двух вариантов.'],math:['Устный счёт','Считай в уме: сложение, вычитание, умножение, квадраты.'],soc:['Термины','Определение — найди нужное понятие.']};
let B=null,braf=null;
function blitz(){
  stopTick();R=null;cancelAnimationFrame(braf);B=null;
  view.innerHTML=`<div class="in band"><h1>Блиц</h1><p class="mute" style="max-width:60ch;margin:10px 0 22px">60 секунд, чтобы ответить на как можно больше вопросов. Каждый верный ответ — 3 XP. Клавиши 1–4 тоже работают.</p>
  <div id="arena"><div class="bgrid">${SUBS.map(s=>`<div class="bcard s-${s}"><span>${COURSE[s].n}</span><h3>${BM[s][0]}</h3><p>${BM[s][1]}</p><p><b>Рекорд: ${S.blitz[s]||0}</b></p><button class="btn" data-blitz="${s}">Старт</button></div>`).join('')}</div></div></div>`;
}
function bq(s){
  if(s==='rus'){const p=STRESS[Math.floor(Math.random()*STRESS.length)],o=shuffle([p[0],p[1]]);return{p:'Как правильно?',o,a:o.indexOf(p[0])}}
  if(s==='math'){const t=Math.floor(Math.random()*4);let a,b,q,ans;
    if(t===0){a=10+Math.floor(Math.random()*90);b=10+Math.floor(Math.random()*90);q=`${a} + ${b}`;ans=a+b}
    else if(t===1){a=30+Math.floor(Math.random()*90);b=10+Math.floor(Math.random()*(a-10));q=`${a} − ${b}`;ans=a-b}
    else if(t===2){a=3+Math.floor(Math.random()*17);b=2+Math.floor(Math.random()*8);q=`${a} × ${b}`;ans=a*b}
    else{a=11+Math.floor(Math.random()*15);q=`${a}²`;ans=a*a}
    const set=new Set([ans]);while(set.size<4){const d=ans+(Math.floor(Math.random()*9)-4)*(t===3?a>15?10:2:t===2?b:1);if(d>0)set.add(d)}const o=shuffle([...set]);return{p:q,o:o.map(String),a:o.indexOf(ans)}}
  const p=TERMS[Math.floor(Math.random()*TERMS.length)],o=shuffle([p[1],...shuffle(TERMS.filter(x=>x[1]!==p[1])).slice(0,3).map(x=>x[1])]);return{p:p[0],o,a:o.indexOf(p[1]),small:1};
}
function startBlitz(s){B={s,score:0,end:performance.now()+60000,q:bq(s),lock:false};drawBlitz();const loop=()=>{if(!B||B.done)return;const left=B.end-performance.now(),bar=view.querySelector('.tbar i'),tm=$('btime');if(bar)bar.style.transform=`scaleX(${Math.max(left,0)/60000})`;if(tm)tm.textContent=Math.ceil(Math.max(left,0)/1000);if(left<=0)endBlitz();else braf=requestAnimationFrame(loop)};braf=requestAnimationFrame(loop)}
function drawBlitz(){const a=$('arena');if(!a||!B)return;a.innerHTML=`<div class="arena s-${B.s}"><div class="row" style="justify-content:space-between"><span class="timer"><span id="btime">60</span> с</span><span class="timer">${B.score} ${plural(B.score,'очко','очка','очков')}</span></div><div class="tbar"><i></i></div>
  <div class="prompt ${B.q.small?'small':''}">${esc(B.q.p)}</div><div class="answers">${B.q.o.map((o,i)=>`<button data-b="${i}">${esc(o)}</button>`).join('')}</div>${B.s==='rus'?'<p class="mute small" style="margin-top:14px">Заглавная буква — ударная гласная.</p>':''}</div>`}
function answerBlitz(i){if(!B||B.lock||B.done||i>=B.q.o.length)return;B.lock=true;const ok=i===B.q.a,bs=view.querySelectorAll('[data-b]');bs[B.q.a]?.classList.add('right');if(!ok)bs[i]?.classList.add('wrong');if(ok)B.score++;
  setTimeout(()=>{if(!B||B.done)return;B.q=bq(B.s);B.lock=false;drawBlitz()},ok?220:650)}
function endBlitz(){if(!B)return;B.done=true;cancelAnimationFrame(braf);const s=B.s,sc=B.score,rec=sc>(S.blitz[s]||0);if(rec)S.blitz[s]=sc;
  const t=today();if(sc&&!S.days.includes(t))S.days.push(t);if(sc)addXP(sc*3,true);save();checkAch();chips();if(rec&&sc)burst();
  $('arena').innerHTML=`<div class="arena s-${s}"><div class="big">${sc}</div><h2 style="margin:10px 0">${rec&&sc?'Новый рекорд!':'Рекорд: '+(S.blitz[s]||0)}</h2><p class="mute">+${sc*3} XP</p><div class="row" style="justify-content:center"><button class="btn go" data-blitz="${s}">Ещё раз</button><button class="btn" id="bback">Другой режим</button></div></div>`}

// ---------- router ----------
function route(){
  stopTick();cancelAnimationFrame(braf);if(B)B.done=true;
  const h=decodeURIComponent(location.hash.slice(1))||'home';navHTML(h);chips();
  const l=findLesson(h);
  if(l){if(view.dataset.lid!==l.id)lessonTab=S.read[l.id]?'pr':'th';lesson(l)}
  else{view.dataset.lid='';if(SUBS.includes(h))course(h);else if(h==='variants')variants();else if(h==='blitz')blitz();else home()}
  scrollTo(0,0);
}

// ---------- events ----------
document.addEventListener('click',e=>{
  const b=e.target.closest('button,a');if(!b)return;
  if(b.tagName==='A'&&b.getAttribute('href')===(location.hash||'#home')){if(b.dataset.vs)vSub=b.dataset.vs;e.preventDefault();route();return}
  if(b.dataset.vs){vSub=b.dataset.vs}
  if(b.dataset.tab){setLessonTab(b.dataset.tab);return}
  if(b.id==='toPractice'){setLessonTab('pr');return}
  if(b.id==='toTheory'){R=null;setLessonTab('th');return}
  if(b.dataset.opt!==undefined&&R){R.v=+b.dataset.opt;if(R.exam)R.ans[R.i]=R.v;renderRun();return}
  if(b.dataset.go!==undefined&&R){if(R.exam){const t=R.list[R.i];R.ans[R.i]=t.k==='ch'?R.ans[R.i]:readAns(t)}R.i=+b.dataset.go;R.v=null;R.shown=false;renderRun();return}
  if(b.id==='check'){checkCurrent(false);return}
  if(b.id==='skipT'){checkCurrent(true);return}
  if(b.id==='cont'){moveOn();return}
  if(b.id==='saveNext'||b.id==='prev'){const t=R.list[R.i];if(t.k!=='ch')R.ans[R.i]=readAns(t);if(b.id==='prev')R.i--;else if(R.i<R.list.length-1)R.i++;R.v=null;renderRun();return}
  if(b.id==='finish'){if(b.dataset.sure){const t=R.list[R.i];if(t.k!=='ch')R.ans[R.i]=readAns(t);finishRun()}else{b.dataset.sure=1;b.textContent='Точно завершить?';setTimeout(()=>{if(b.isConnected){delete b.dataset.sure;b.textContent='Завершить пробник'}},3000)}return}
  if(b.id==='again'&&R){startRun({kind:R.kind,lid:R.lid,vid:R.vid,title:R.title,list:R.kind==='var'?R.list:R.list,exam:R.exam,xp:R.xp,nextId:R.nextId});return}
  if(b.id==='toList'){variants();return}
  if(b.dataset.vsub){vSub=b.dataset.vsub;variants();return}
  if(b.dataset.var){openVariant(+b.dataset.var,!!b.dataset.exam);return}
  if(b.dataset.blitz){startBlitz(b.dataset.blitz);return}
  if(b.dataset.b!==undefined){answerBlitz(+b.dataset.b);return}
  if(b.id==='bback'){blitz();return}
});
document.addEventListener('keydown',e=>{
  if(B&&!B.done&&/^[1-4]$/.test(e.key)){answerBlitz(+e.key-1);return}
  if(e.key==='Enter'&&e.target.id==='ans'&&R){e.preventDefault();if(R.exam)$('saveNext')?.click();else if(R.shown)moveOn();else checkCurrent(false)}
});
addEventListener('hashchange',route);
route();
}
