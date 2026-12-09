{
const SUBS=['rus','math','soc'];
const KEY='ege-course-v3',OLD='ege-course-v2';
const $=id=>document.getElementById(id);
const view=$('view');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const plural=(n,a,b,c)=>{n=Math.abs(n);const m=n%10,h=n%100;return m===1&&h!==11?a:m>=2&&m<=4&&(h<12||h>14)?b:c};
const dkey=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const today=()=>dkey(new Date());
const shuffle=(a,r=Math.random)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const seeded=s=>{let x=s%2147483647||7;return()=>(x=x*16807%2147483647)/2147483647};
const hash=s=>{let h=0;for(const c of s)h=(h*31+c.charCodeAt(0))|0;return Math.abs(h)+1};
const DAILY=20,VARS=25,LVL=200;
const TITLES=['Новичок','Ученик','Хорошист','Отличник','Медалист','Знаток','Магистр ЕГЭ','Легенда'];

// ---------- state ----------
let S={xp:0,hist:{},solved:0,correct:0,read:{},lessons:{},vars:{},blitz:{},ach:{},exam:'2027-06-01',mock:0,perfect:0,topic:{},wrong:{},fixed:0,daily:{},dailyN:0,focus:0,flags:{}};
const load=d=>{if(!d||typeof d!=='object'||!('xp' in d))return;
  if(d.days&&!d.hist){d.hist={};d.days.forEach(k=>d.hist[k]=1);if(d.day&&d.day.d)d.hist[d.day.d]=d.day.n||1}
  if(d.blitz){for(const [o,n] of [['rus','rus-stress'],['math','math-mental'],['soc','soc-terms']])if(o in d.blitz){d.blitz[n]=Math.max(d.blitz[n]||0,d.blitz[o]);delete d.blitz[o]}}
  delete d.days;delete d.day;S=Object.assign(S,d)};
try{const n=localStorage.getItem(KEY);load(JSON.parse(n||localStorage.getItem(OLD)||'null'))}catch(e){}
if(window.claude?.hot?.data)load(window.claude.hot.data);
window.claude?.hot?.snapshot?.(()=>S);
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};

const TASKS={};
SUBS.forEach(s=>COURSE[s].lessons.forEach((l,i)=>{l.id=s+'-'+(i+1);l.sub=s;l.tasks.forEach((t,j)=>{t.id=l.id+'-'+j;t.topic=l.t;t.lid=l.id;TASKS[t.id]=t})}));
const ALLL=SUBS.flatMap(s=>COURSE[s].lessons);
const genFrom=(l,r)=>{const g=l.gen(r);g.topic=l.t;g.lid=l.id;g.gen=true;g.id='g';return g};
const pickFrom=(l,r)=>l.gen&&r()<.5?genFrom(l,r):shuffle(l.tasks,r)[0];

const streak=()=>{let d=new Date(),n=0;if(!S.hist[today()])d.setDate(d.getDate()-1);while(S.hist[dkey(d)]){n++;d.setDate(d.getDate()-1)}return n};
const level=()=>Math.floor(S.xp/LVL)+1;
const title=()=>TITLES[Math.min(level()-1,TITLES.length-1)];
const dayCount=()=>S.hist[today()]||0;
const daysLeft=()=>{const m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(S.exam||'');if(!m)return null;const n=new Date(),a=new Date(n.getFullYear(),n.getMonth(),n.getDate());return Math.round((new Date(+m[1],m[2]-1,+m[3])-a)/864e5)};

function activity(t,ok,xp){
  const k=today(),before=dayCount();S.hist[k]=before+1;S.solved++;if(ok)S.correct++;
  const h=new Date().getHours();if(h>=23||h<5)S.flags.night=1;if(h>=5&&h<8)S.flags.early=1;
  if(t&&t.lid){const s=S.topic[t.lid]||(S.topic[t.lid]={ok:0,n:0});s.n++;if(ok)s.ok++}
  if(t&&!t.gen&&t.id){if(ok){if(S.wrong[t.id]){delete S.wrong[t.id];S.fixed++}}else S.wrong[t.id]=1}
  if(xp)addXP(xp,true);
  if(before<DAILY&&before+1>=DAILY){addXP(50,true);toast('Цель дня выполнена! <b>+50 XP</b>');burst()}
  save();checkAch();chips();
}
function addXP(n,quiet){const l=level();S.xp+=n;if(level()>l){toast(`Новый уровень ${level()}: <b>${title()}</b>`);burst()}else if(!quiet)toast(`<b>+${n} XP</b>`);save()}

// ---------- achievements ----------
const lessonDone=l=>!!(S.lessons[l.id]&&S.lessons[l.id].done);
const subProgress=s=>{const L=COURSE[s].lessons;return{done:L.filter(lessonDone).length,all:L.length}};
const ACH=[
 ['first','Первый шаг','Реши первое задание верно',()=>S.correct>=1],
 ['lesson','Урок за плечами','Пройди урок на 70% и выше',()=>ALLL.some(lessonDone)],
 ['tri','Три кита','Пройди урок в каждом предмете',()=>SUBS.every(s=>COURSE[s].lessons.some(lessonDone))],
 ['half','Половина пути','Пройди половину уроков предмета',()=>SUBS.some(s=>{const p=subProgress(s);return p.done*2>=p.all})],
 ['course','Предмет освоен','Пройди все уроки одного предмета',()=>SUBS.some(s=>COURSE[s].lessons.every(lessonDone))],
 ['grad','Выпускник','Пройди все уроки курса',()=>ALLL.every(lessonDone)],
 ['s3','Три дня подряд','Занимайся три дня без пропусков',()=>streak()>=3],
 ['s7','Неделя силы','Семь дней подряд',()=>streak()>=7],
 ['s30','Железная воля','Тридцать дней подряд',()=>streak()>=30],
 ['t100','Сотня','Реши 100 заданий',()=>S.solved>=100],
 ['t500','Пятьсот','Реши 500 заданий',()=>S.solved>=500],
 ['perfect','Без единой ошибки','Реши вариант на 100%',()=>S.perfect>=1],
 ['mock','Как на экзамене','Сдай пробник на время',()=>S.mock>=1],
 ['mock5','Закалённый','Сдай пять пробников',()=>S.mock>=5],
 ['blitz','Молния','Набери 20 очков в любом блице',()=>Object.values(S.blitz).some(v=>v>=20)],
 ['blitzall','Многоборец','Набери 10 очков во всех режимах блица',()=>Object.keys(BL).every(k=>(S.blitz[k]||0)>=10)],
 ['daily1','Задание дня','Выполни задание дня',()=>S.dailyN>=1],
 ['daily7','Каждый день','Выполни задание дня 7 раз',()=>S.dailyN>=7],
 ['fix10','Работа над ошибками','Исправь 10 своих ошибок',()=>S.fixed>=10],
 ['focus1','Первая помидорка','Заверши сессию фокуса',()=>S.focus>=1],
 ['focus10','Мастер фокуса','Заверши 10 сессий фокуса',()=>S.focus>=10],
 ['lvl5','Медалист','Дойди до 5 уровня',()=>level()>=5],
 ['night','Ночная сова','Реши задание после 23:00',()=>!!S.flags.night],
 ['early','Жаворонок','Реши задание до 8 утра',()=>!!S.flags.early]];
function checkAch(){ACH.forEach(a=>{if(!S.ach[a[0]]&&a[3]()){S.ach[a[0]]=today();save();setTimeout(()=>{toast(`Достижение: <b>${a[1]}</b>`);burst()},400)}})}
const medal=(on,i)=>`<svg viewBox="0 0 42 42" aria-hidden="true"><path d="M13 2h7l3 12h-7zM29 2h-7l-3 12h7z" fill="${on?['#e23a48','#2f5bea','#f28a1e'][i%3]:'#9aa0b5'}"/><circle cx="21" cy="26" r="14" fill="${on?'#ffcf33':'#c9cdd9'}"/><circle cx="21" cy="26" r="10" fill="none" stroke="${on?'#d9a400':'#aab0c0'}" stroke-width="2"/><path d="M21 19l2.2 4.5 4.8.7-3.5 3.4.8 4.9-4.3-2.3-4.3 2.3.8-4.9-3.5-3.4 4.8-.7z" fill="${on?'#fff':'#e6e8ee'}"/></svg>`;
const badgesHTML=list=>list.map(a=>{const i=ACH.indexOf(a),on=!!S.ach[a[0]];return `<div class="badge ${on?'':'off'}">${medal(on,i)}<div><b>${a[1]}</b><span>${a[2]}</span></div></div>`}).join('');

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

// mascot: owl that grows accessories with level
function owl(lv){
  return `<svg viewBox="0 0 140 150" aria-hidden="true">
  <ellipse cx="70" cy="144" rx="40" ry="5" fill="currentColor" opacity=".12"/>
  <path d="M34 60Q34 26 70 26Q106 26 106 60V110Q106 140 70 140Q34 140 34 110Z" fill="#7b4f2c"/>
  <path d="M34 70Q20 96 38 124Q44 100 42 78Z" fill="#603b1f"/><path d="M106 70Q120 96 102 124Q96 100 98 78Z" fill="#603b1f"/>
  <path d="M48 92Q70 78 92 92V118Q92 134 70 134Q48 134 48 118Z" fill="#f2d7ac"/>
  <path d="M56 104q4 4 8 0M68 104q4 4 8 0M62 116q4 4 8 0M74 116q4 4 8 0" stroke="#c9a978" stroke-width="2" fill="none"/>
  <path d="M38 36L46 18L58 30Z" fill="#603b1f"/><path d="M102 36L94 18L82 30Z" fill="#603b1f"/>
  <circle cx="54" cy="60" r="16" fill="#fff"/><circle cx="86" cy="60" r="16" fill="#fff"/>
  <circle class="eye" cx="56" cy="62" r="7" fill="#15172a"/><circle class="eye" cx="84" cy="62" r="7" fill="#15172a"/>
  <circle cx="58" cy="59" r="2.2" fill="#fff"/><circle cx="86" cy="59" r="2.2" fill="#fff"/>
  <path d="M64 72L70 84L76 72Z" fill="#f28a1e"/>
  <path d="M56 140l-4 6M62 140v6M78 140v6M84 140l4 6" stroke="#f28a1e" stroke-width="3" stroke-linecap="round"/>
  ${lv>=2?'<g fill="none" stroke="#15172a" stroke-width="3"><circle cx="54" cy="60" r="18"/><circle cx="86" cy="60" r="18"/><path d="M72 58h-4M36 56l-6-4M104 56l6-4"/></g>':''}
  ${lv>=3?'<path d="M36 28L70 14L104 28L70 42Z" fill="#15172a"/><rect x="58" y="30" width="24" height="9" fill="#15172a"/><path d="M100 28v18" stroke="#ffcf33" stroke-width="3"/><circle cx="100" cy="48" r="4" fill="#ffcf33"/>':''}
  ${lv>=5?'<path d="M64 98l6 10 6-10" fill="#e23a48"/><circle cx="70" cy="112" r="7" fill="#ffcf33" stroke="#d9a400" stroke-width="2"/>':''}
  ${lv>=7?'<path d="M50 14l8 8 12-14 12 14 8-8-4 18H54Z" fill="#ffcf33" stroke="#d9a400" stroke-width="2" transform="translate(0,-6)"/>':''}
  </svg>`;
}
const TIPS=['Читай задание до конца: «запишите больший корень» — частая ловушка.','Ответ в бланк пишется без пробелов, запятых и единиц измерения.','Повторяй ударения по 10 слов в день — блиц «Ударения» отлично помогает.','На экзамене сначала реши всё, в чём уверен, потом возвращайся к сложному.','Сон перед экзаменом полезнее ночи зубрёжки.','В логарифмах всегда проверяй ОДЗ: аргумент должен быть больше нуля.','В «выберите верные суждения» проверяй каждое суждение отдельно.','25 минут учёбы и 5 минут отдыха — попробуй режим «Фокус».','Ошибки — лучшие учителя. Загляни в раздел «Ошибки».','Учи маленькими порциями, но каждый день — серия дней это любит.','Если cos α = 0,5, угол 60°, а не 30°. Сверяйся с таблицей.','«Согласно приказу», а не «приказа». Это любимая ловушка составителей.','Решил вариант? Разбери каждую ошибку — так баллы растут быстрее всего.','Задание дня собирает темы из всех предметов — отличная разминка.'];
let tipI=Math.floor(Math.random()*TIPS.length);

// ---------- chrome ----------
function navHTML(route){
  const items=[['rus','Русский'],['math','Математика'],['soc','Общество'],['variants','Варианты'],['blitz','Блиц'],['daily','День'],['mistakes','Ошибки'],['stats','Прогресс'],['focus','Фокус']];
  $('nav').innerHTML=items.map(([k,n])=>`<a href="#${k}" class="${route===k||route.startsWith(k+'-')?'on':''}">${SUBS.includes(k)?`<i class="dot" style="background:var(--${k})"></i>`:''}${n}${k==='mistakes'&&Object.keys(S.wrong).length?`<small class="cnt">${Object.keys(S.wrong).length}</small>`:''}</a>`).join('');
}
function chips(){
  const st=streak();
  $('chips').innerHTML=`<a class="chip" href="#stats" title="Серия дней"><svg viewBox="0 0 24 24"><path d="M12 2c1 4 5 6 5 11a5 5 0 0 1-10 0c0-3 2-4 2-7 2 1 3 3 3 5 1-2 1-5 0-9z" fill="${st?'#f28a1e':'#9aa0b5'}"/></svg>${st}</a><a class="chip xp" href="#stats" title="Опыт"><svg viewBox="0 0 24 24"><path d="M12 2l3 7h7l-5.5 4.5 2 7.5L12 17l-6.5 4 2-7.5L2 9h7z" fill="#ffcf33"/></svg>${S.xp}</a>`;
}
const nextLesson=()=>{let best=ALLL.find(l=>!lessonDone(l)&&(S.read[l.id]||S.lessons[l.id]));if(best)return best;
  const order=SUBS.slice().sort((a,b)=>subProgress(a).done-subProgress(b).done);for(const s of order){const l=COURSE[s].lessons.find(x=>!lessonDone(x));if(l)return l}return null};

// ---------- home ----------
function home(){
  const d=daysLeft(),lv=level(),inLv=S.xp%LVL,dc=dayCount(),pct=Math.min(dc/DAILY,1),st=streak(),nl=nextLesson(),nw=Object.keys(S.wrong).length,dd=S.daily[today()];
  const recent=ACH.filter(a=>S.ach[a[0]]).slice(-4),locked=ACH.filter(a=>!S.ach[a[0]]).slice(0,4-Math.min(recent.length,4)+0);
  view.innerHTML=`<div class="in band">
  <section class="hero"><div><h1>Готовимся к ЕГЭ по шагам</h1><p>Три предмета, ${ALLL.length} уроков, ${VARS*3} вариантов и бесконечные тренажёры.</p>
    <div class="owlcard"><button class="owl" id="owl" aria-label="Совет от совы">${owl(lv)}</button><div class="bubble" id="tip">${esc(TIPS[tipI])}<span class="small mute">Сова Ума · ${title()}. Нажми на неё за новым советом.</span></div></div></div>
  <div class="stats">
    <div class="stat"><b>${d===null?'—':Math.max(d,0)}</b><span>${d===null?'укажи дату':d<0?'экзамен прошёл':plural(Math.max(d,0),'день','дня','дней')+' до экзамена'}</span><input type="date" id="exam" value="${esc(S.exam||'')}" aria-label="Дата экзамена"></div>
    <div class="stat"><b>${st}</b><span>${plural(st,'день','дня','дней')} подряд</span><span class="small">${S.hist[today()]?'Сегодня ты уже занимался':'Реши задание, чтобы продлить серию'}</span></div>
    <div class="stat"><b>${lv}</b><span>уровень · ${title()}</span><div class="xpbar"><i style="width:${inLv/LVL*100}%"></i></div><span class="small">${inLv} / ${LVL} XP</span></div>
    <div class="stat ring"><svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="26" fill="none" stroke="var(--line)" stroke-width="8"/><circle cx="32" cy="32" r="26" fill="none" stroke="var(--ok)" stroke-width="8" stroke-linecap="round" stroke-dasharray="${163.4*pct} 999" transform="rotate(-90 32 32)"/><text x="32" y="37" text-anchor="middle" font-family="Unbounded,sans-serif" font-weight="700" font-size="14" fill="currentColor">${dc}</text></svg><div><span>цель дня</span><br><span class="small">${DAILY} заданий</span></div></div>
  </div></section>
  <section class="covers">${SUBS.map(s=>{const p=subProgress(s),c=COURSE[s];return `<a class="cover s-${s}" href="#${s}">${ART[s]}<div class="meta"><h2>${c.n}</h2><p>${c.lessons.length} уроков · ${VARS} вариантов</p><div class="pbar"><i style="width:${p.done/p.all*100}%"></i></div><div class="pl"><span>пройдено ${p.done} из ${p.all}</span><span>${Math.round(p.done/p.all*100)}%</span></div></div></a>`}).join('')}</section>
  <section class="acts">
    <a class="act sun" href="#daily"><span class="small">${new Date().toLocaleDateString('ru-RU',{day:'numeric',month:'long'})}</span><h3>Задание дня</h3><p>${dd!==undefined?`Выполнено: ${dd} из 8. Можно перерешать.`:'8 заданий из всех предметов. Бонус +60 XP.'}</p><span class="btn dark">${dd!==undefined?'Ещё раз':'Начать'}</span></a>
    ${nl?`<a class="act s-${nl.sub}" href="#${nl.id}"><span class="small">${COURSE[nl.sub].n} · урок ${nl.id.split('-')[1]}</span><h3>${esc(nl.t)}</h3><p>${S.lessons[nl.id]?'Лучший результат '+S.lessons[nl.id].best+' из '+nl.tasks.length:S.read[nl.id]?'Теория прочитана, осталась практика':'Разбор темы и '+nl.tasks.length+' заданий'}</p><span class="btn go">Продолжить</span></a>`:`<a class="act" href="#variants"><h3>Все уроки пройдены!</h3><p>Время для вариантов и пробников.</p><span class="btn dark">К вариантам</span></a>`}
    <a class="act" href="#mistakes"><span class="small">Работа над ошибками</span><h3>${nw?nw+' '+plural(nw,'ошибка','ошибки','ошибок'):'Ошибок нет'}</h3><p>${nw?'Реши их ещё раз — исправленные исчезнут из списка.':'Здесь будут задания, где ты ошибся.'}</p><span class="btn">${nw?'Исправить':'Открыть'}</span></a>
  </section>
  <section class="promo4">
    <a href="#variants"><b>Варианты</b><span>${VARS*3} вариантов: тренировка или пробник на время</span></a>
    <a href="#blitz"><b>Блиц</b><span>${Object.keys(BL).length} режимов на скорость, по минуте</span></a>
    <a href="#focus"><b>Фокус</b><span>Таймер 25/5 для учёбы без отвлечений</span></a>
    <a href="#stats"><b>Прогресс</b><span>Календарь занятий, слабые темы, достижения</span></a>
  </section>
  <section class="panel" style="margin-top:16px"><div class="row" style="justify-content:space-between"><h2>Достижения <span class="mute" style="font-size:16px">${Object.keys(S.ach).length}/${ACH.length}</span></h2><a class="btn" href="#stats">Все достижения</a></div><div class="badges">${badgesHTML(recent.concat(locked).slice(0,4))}</div></section>
  </div>`;
  $('exam').addEventListener('change',e=>{S.exam=e.target.value;save();home()});
}

// ---------- course ----------
function course(s){
  const c=COURSE[s],p=subProgress(s);
  view.innerHTML=`<section class="shead s-${s}"><div class="in"><div><div class="crumbs"><a href="#home">Главная</a> / курс</div><h1>${c.n}</h1><p>${c.lessons.length} уроков. В каждом — разбор темы с правилами и ловушками, практика с проверкой${s==='math'||s==='soc'?' и бесконечный тренажёр':''}. Урок засчитывается при 70% верных ответов.</p>
  <div class="row"><a class="btn" href="#${(c.lessons.find(l=>!lessonDone(l))||c.lessons[0]).id}">${p.done?'Продолжить':'Начать с урока 1'}</a><a class="btn ghost" href="#variants" data-vs="${s}">Варианты</a><a class="btn ghost" href="#blitz">Блиц</a></div></div>${ART[s]}</div></section>
  <div class="in band s-${s}"><div class="row" style="justify-content:space-between;margin-bottom:18px"><h2>Программа курса</h2><span class="mute">пройдено ${p.done} из ${p.all}</span></div>
  <ol class="path">${c.lessons.map((l,i)=>{const r=S.lessons[l.id],dn=lessonDone(l),tp=S.topic[l.id];return `<li><div class="node ${dn?'done':(r||S.read[l.id])?'part':''}">${dn?'✓':i+1}</div><a class="lcard" href="#${l.id}"><div><h3>${esc(l.t)}</h3><p>${esc(l.d)}</p>
  <span class="tag ${S.read[l.id]?'ok':''}">${S.read[l.id]?'теория прочитана':'теория'}</span><span class="tag ${dn?'ok':''}">${r?'практика '+r.best+'/'+l.tasks.length:l.tasks.length+' заданий'}</span>${l.gen?'<span class="tag">тренажёр ∞</span>':''}${tp&&tp.n>=3?`<span class="tag">точность ${Math.round(tp.ok/tp.n*100)}%</span>`:''}</div><span class="st">${dn?'Пройден':r?'Повторить':'Начать'} →</span></a></li>`}).join('')}</ol></div>`;
}

// ---------- tasks ----------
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
  return `<div class="tmeta"><span class="tnum">№ ${n}</span><span>${esc(t.topic||'')}</span>${t.gen?'<span class="tag">новое</span>':''}</div><p class="q">${esc(t.q)}</p>${body}
  ${shown?`<div class="verdict ${ok?'ok':'bad'}"><b>${ok?rp0(['Верно!','Отлично!','Точно!','Так держать!']):'Ответ: '+esc(rightText(t))}</b><p>${esc(t.e)}</p></div>`:''}`;
}
const rp0=a=>a[Math.floor(Math.random()*a.length)];

// ---------- runner ----------
let R=null,tick=null;
function stopTick(){if(tick){clearInterval(tick);tick=null}}
function startRun(o){R=Object.assign({i:0,res:[],v:null,shown:false,finished:false},o);R.ans=R.list.map(()=>null);if(R.exam){R.end=Date.now()+R.list.length*120000;stopTick();tick=setInterval(timerTick,1000)}renderRun()}
function timerTick(){const el=$('timer');if(!R||!R.exam||R.finished){stopTick();return}const left=Math.max(0,R.end-Date.now());if(el){el.textContent=mmss(left);el.classList.toggle('low',left<60000)}if(left<=0)finishRun()}
const mmss=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return (s>=3600?Math.floor(s/3600)+':':'')+String(Math.floor(s%3600/60)).padStart(s>=3600?2:1,'0')+':'+String(s%60).padStart(2,'0')};
const runBox=()=>$('runbox');
const readAns=t=>{if(t.k==='ch')return R.exam?R.ans[R.i]:R.v;const a=$('ans');return a?a.value.trim():''};
function renderRun(){
  const box=runBox();if(!box||!R)return;
  if(R.finished){box.innerHTML=resultHTML();return}
  const t=R.list[R.i],shown=!R.exam&&R.shown,v=R.exam?R.ans[R.i]:R.v;
  const side=`<div class="card"><div class="row" style="justify-content:space-between"><h3 style="font-size:18px">${esc(R.title)}</h3>${R.exam?`<span class="timer" id="timer">${mmss(R.end-Date.now())}</span>`:''}</div>
   <div class="sheet">${R.list.map((x,i)=>{const c=R.exam?(R.ans[i]!==null&&R.ans[i]!==''?'has':''):R.res[i]===true?'ok':R.res[i]===false?'bad':'';return `<button data-go="${i}" class="${c} ${i===R.i?'cur':''}" aria-label="Задание ${i+1}" ${R.exam?'':'disabled'}>${i+1}</button>`}).join('')}</div>
   <p class="small mute" style="margin:12px 0 0">${R.exam?'Ответы проверятся после завершения. На каждое задание — 2 минуты.':`Верно: ${R.res.filter(x=>x===true).length} из ${R.list.length}`}</p>
   ${R.exam?`<div class="row" style="margin-top:12px"><button class="btn dark" id="finish">Завершить пробник</button></div>`:''}</div>`;
  const btns=R.exam?`<button class="btn go" id="saveNext">${R.i<R.list.length-1?'Сохранить и дальше →':'Сохранить ответ'}</button>${R.i>0?'<button class="btn" id="prev">← Назад</button>':''}`
   :shown?`<button class="btn go" id="cont">${R.i<R.list.length-1?'Следующее задание →':'Посмотреть итог'}</button>`:`<button class="btn go" id="check">Проверить</button><button class="btn" id="skipT">Не знаю</button>`;
  box.innerHTML=`<div class="run"><div class="card">${taskHTML(t,R.i+1,v,shown)}<div class="row">${btns}</div></div>${side}</div>`;
  const a=$('ans');if(a&&!shown&&matchMedia('(hover:hover)').matches)a.focus({preventScroll:true});
}
function checkCurrent(skip){
  const t=R.list[R.i],v=skip?null:readAns(t);if(!skip&&(v===null||v===''))return;
  R.v=v;R.shown=true;const ok=!skip&&check(t,v);R.res[R.i]=ok;R.ans[R.i]=v;
  activity(t,ok,ok?R.xp:0);renderRun();$('cont')?.focus({preventScroll:true});
}
function moveOn(){if(R.i<R.list.length-1){R.i++;R.v=null;R.shown=false;renderRun();runBox().scrollIntoView({block:'start',behavior:'smooth'})}else finishRun()}
function finishRun(){
  stopTick();if(R.finished)return;
  if(R.exam){R.res=R.list.map((t,i)=>check(t,R.ans[i]));R.list.forEach((t,i)=>activity(t,R.res[i],R.res[i]?R.xp:0))}
  R.finished=true;const sc=R.res.filter(x=>x===true).length,n=R.list.length;
  if(R.kind==='lesson'){const prev=S.lessons[R.lid],done=sc/n>=.7;S.lessons[R.lid]={best:Math.max(prev?.best||0,sc),done:!!(prev?.done||done)};if(done&&!prev?.done){addXP(40);burst()}}
  else if(R.kind==='var'){S.vars[R.vid]=Math.max(S.vars[R.vid]??-1,sc);if(R.exam)S.mock++;if(sc===n){S.perfect++;burst()}addXP(R.exam?30:15)}
  else if(R.kind==='daily'){const first=S.daily[today()]===undefined;S.daily[today()]=Math.max(S.daily[today()]||0,sc);if(first){S.dailyN++;addXP(60);burst()}}
  else if(R.kind==='endless'){addXP(10)}
  save();checkAch();chips();navHTML(curRoute);renderRun();runBox().scrollIntoView({block:'start',behavior:'smooth'});
}
function resultHTML(){
  const sc=R.res.filter(x=>x===true).length,n=R.list.length,p=sc/n;
  const g=p>=.85?'Отлично! Так держать.':p>=.7?'Хорошо! Уверенный результат.':p>=.45?'Неплохо, но стоит повторить теорию.':'Нужно вернуться к теории и попробовать ещё раз.';
  const note={lesson:(p>=.7?'Урок пройден. ':'Для зачёта урока нужно 70% верных. ')+'Ошибки разобраны ниже.',var:R.exam?'Пробник завершён: это первичные баллы за задания с кратким ответом.':'Вариант решён.',daily:'Задание дня выполнено. Возвращайся завтра за новым!',endless:'Тренажёр генерирует новые задания каждый раз.',mist:'Исправленные задания убраны из списка ошибок.'}[R.kind];
  let btn='';
  if(R.kind==='lesson')btn=(R.nextId?`<a class="btn" href="#${R.nextId}">Следующий урок →</a>`:`<a class="btn" href="#variants">К вариантам →</a>`)+(findLesson(R.lid)?.gen?'<button class="btn" id="toEndless">Тренажёр ∞</button>':'')+'<button class="btn" id="toTheory">Повторить теорию</button>';
  else if(R.kind==='var')btn='<button class="btn" id="toList">Все варианты</button>';
  else if(R.kind==='endless')btn='<button class="btn" id="toTheory">Повторить теорию</button>';
  else if(R.kind==='mist')btn='<a class="btn" href="#mistakes">К списку ошибок</a>';
  else btn='<a class="btn" href="#home">На главную</a>';
  return `<div class="card"><div class="result"><div class="big">${sc}/${n}</div><div><h2>${g}</h2><p class="mute" style="margin:8px 0 14px">${note}</p>
  <div class="row"><button class="btn go" id="again">${R.kind==='endless'?'Ещё 10 новых':R.kind==='mist'?'Продолжить исправлять':'Решить ещё раз'}</button>${btn}</div></div></div>
  <ul class="rev">${R.list.map((t,i)=>R.res[i]?'':`<li class="bad"><span class="tnum">№ ${i+1}</span> <span class="mute small">${esc(t.topic||'')}</span><p class="q">${esc(t.q)}</p><p style="margin:0"><b>Твой ответ:</b> ${esc(yourText(t,R.ans[i]))} · <b>Верно:</b> ${esc(rightText(t))}</p><p class="mute" style="margin:6px 0 0">${esc(t.e)}</p></li>`).join('')||'<li>Ошибок нет — идеально!</li>'}</ul></div>`;
}
function again(){
  if(R.kind==='endless')return startEndless(findLesson(R.lid));
  if(R.kind==='mist')return startMistakes(R.sub);
  startRun({kind:R.kind,lid:R.lid,vid:R.vid,title:R.title,list:R.list,exam:R.exam,xp:R.xp,nextId:R.nextId,sub:R.sub});
}

// ---------- lesson ----------
let lessonTab='th';
const findLesson=id=>{const m=/^(rus|math|soc)-(\d+)$/.exec(id||'');return m?COURSE[m[1]].lessons[+m[2]-1]||null:null};
function lesson(l){
  const c=COURSE[l.sub],i=+l.id.split('-')[1];
  stopTick();R=null;
  if(lessonTab==='en'&&!l.gen)lessonTab='pr';
  view.innerHTML=`<section class="shead s-${l.sub}"><div class="in"><div><div class="crumbs"><a href="#home">Главная</a> / <a href="#${l.sub}">${c.n}</a> / урок ${i} из ${c.lessons.length}</div><h1>${esc(l.t)}</h1><p>${esc(l.d)}</p>
  <div class="tabs" role="tablist"><button role="tab" data-tab="th" aria-selected="${lessonTab==='th'}">1. Разбор темы</button><button role="tab" data-tab="pr" aria-selected="${lessonTab==='pr'}">2. Практика · ${l.tasks.length}</button>${l.gen?`<button role="tab" data-tab="en" aria-selected="${lessonTab==='en'}">3. Тренажёр ∞</button>`:''}</div></div>${ART[l.sub]}</div></section>
  <div class="in band s-${l.sub}"><div id="theory" ${lessonTab==='th'?'':'hidden'}><article class="read">${l.th}</article>
  <div class="cta read"><div><b>Тема разобрана?</b><br><span class="mute">Закрепим на ${l.tasks.length} заданиях с проверкой и объяснениями.</span></div><button class="btn go" id="toPractice">Перейти к практике →</button></div>
  <div class="row read" style="justify-content:space-between;margin-top:14px">${i>1?`<a class="btn ghost" href="#${c.lessons[i-2].id}">← ${esc(c.lessons[i-2].t)}</a>`:'<span></span>'}${i<c.lessons.length?`<a class="btn ghost" href="#${c.lessons[i].id}">${esc(c.lessons[i].t)} →</a>`:''}</div></div>
  <div id="runbox" ${lessonTab==='th'?'hidden':''}></div></div>`;
  view.dataset.lid=l.id;
  if(lessonTab==='pr')beginLesson(l);else if(lessonTab==='en')startEndless(l);
}
function beginLesson(l){const c=COURSE[l.sub],nx=c.lessons[+l.id.split('-')[1]];startRun({kind:'lesson',lid:l.id,title:'Практика',list:l.tasks,xp:10,nextId:nx?nx.id:null})}
function startEndless(l){const r=Math.random,list=Array.from({length:10},()=>genFrom(l,r));startRun({kind:'endless',lid:l.id,title:'Тренажёр: новые задания',list,xp:10})}
function setLessonTab(tab){
  const l=findLesson(view.dataset.lid);if(!l)return;lessonTab=tab;
  if(tab!=='th'&&!S.read[l.id]){S.read[l.id]=today();save()}
  view.querySelectorAll('[data-tab]').forEach(b=>b.setAttribute('aria-selected',b.dataset.tab===tab));
  $('theory').hidden=tab!=='th';$('runbox').hidden=tab==='th';
  if(tab==='pr'&&(!R||R.kind!=='lesson'))beginLesson(l);
  if(tab==='en'&&(!R||R.kind!=='endless'))startEndless(l);
  view.querySelector('.tabs').scrollIntoView({block:'start',behavior:'smooth'});
}

// ---------- variants ----------
let vSub='rus';
function buildVariant(s,n){
  const r=seeded(hash(s+'#'+n)),out=COURSE[s].lessons.map(l=>pickFrom(l,r));
  if(s==='rus'){const L=COURSE.rus.lessons;out.splice(1,0,genFrom(L[0],r));out.splice(5,0,genFrom(L[4],r))}
  return out;
}
function variants(){
  stopTick();R=null;
  view.innerHTML=`<div class="in band s-${vSub}"><h1>Варианты</h1><p class="mute" style="max-width:64ch;margin:10px 0 20px">${VARS} вариантов по каждому предмету, задания по всем темам курса. «Тренировка» — проверка после каждого ответа. «Пробник» — как на экзамене: таймер, ответы проверяются в конце.</p>
  <div class="seg">${SUBS.map(s=>`<button class="s-${s}" data-vsub="${s}" aria-pressed="${s===vSub}">${COURSE[s].n}</button>`).join('')}</div>
  <div id="runbox"><div class="vgrid">${Array.from({length:VARS},(_,i)=>{const k=vSub+'-'+(i+1),b=S.vars[k],n=buildVariant(vSub,i+1).length;return `<div class="vcard ${b===n?'perf':''}"><h3>Вариант ${i+1}</h3><span class="mute small">${n} заданий · пробник ${n*2} мин</span><span class="small">${b===undefined?'ещё не решён':'лучший результат: <b>'+b+' из '+n+'</b>'}</span><div class="row"><button class="btn" data-var="${i+1}">Тренировка</button><button class="btn go" data-var="${i+1}" data-exam="1">Пробник</button></div></div>`}).join('')}</div></div></div>`;
}
function openVariant(n,exam){startRun({kind:'var',vid:vSub+'-'+n,title:`Вариант ${n}`+(exam?' · пробник':''),list:buildVariant(vSub,n),exam,xp:exam?12:8});runBox().scrollIntoView({block:'start'})}

// ---------- daily ----------
function dailyList(){
  const r=seeded(hash('day'+today())),out=[];
  [['rus',3],['math',3],['soc',2]].forEach(([s,k])=>shuffle(COURSE[s].lessons,r).slice(0,k).forEach(l=>out.push(pickFrom(l,r))));
  return out;
}
function daily(){
  stopTick();R=null;const dd=S.daily[today()],list=dailyList();
  const days=Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()-6+i);return d});
  view.innerHTML=`<section class="shead s-day"><div class="in"><div><div class="crumbs"><a href="#home">Главная</a> / задание дня</div><h1>Задание дня</h1><p>${new Date().toLocaleDateString('ru-RU',{weekday:'long',day:'numeric',month:'long'})}. Восемь заданий из всех предметов, каждый день новый набор. За первое прохождение — +60 XP.</p>
  <div class="week">${days.map(d=>{const k=dkey(d),v=S.daily[k];return `<span class="${v!==undefined?'done':''} ${k===today()?'now':''}"><small>${d.toLocaleDateString('ru-RU',{weekday:'short'})}</small>${v!==undefined?v+'/8':'·'}</span>`}).join('')}</div></div>
  <div class="dayart" aria-hidden="true">${list.map(t=>`<i class="s-${t.lid.split('-')[0]}"></i>`).join('')}</div></div></section>
  <div class="in band"><div id="runbox">${dd!==undefined?`<div class="card"><h2>Сегодня уже сделано: ${dd} из 8</h2><p class="mute">Можно перерешать, бонус начисляется один раз в день.</p><div class="row"><button class="btn dark" id="dailyGo">Решить ещё раз</button></div></div>`:''}</div></div>`;
  if(dd===undefined)startRun({kind:'daily',title:'Задание дня',list,xp:10});
}

// ---------- mistakes ----------
const wrongList=s=>Object.keys(S.wrong).map(id=>TASKS[id]).filter(t=>t&&(!s||t.lid.startsWith(s+'-')));
function mistakes(){
  stopTick();R=null;const all=wrongList();
  const by={};all.forEach(t=>{(by[t.lid]=by[t.lid]||[]).push(t)});
  view.innerHTML=`<div class="in band"><h1>Работа над ошибками</h1><p class="mute" style="max-width:62ch;margin:10px 0 20px">Сюда попадают задания из уроков и вариантов, где ты ошибся. Реши правильно — и задание исчезнет из списка. Исправлено всего: ${S.fixed}.</p>
  <div id="runbox">${all.length?`<div class="mgrid">${SUBS.map(s=>{const n=wrongList(s).length;return `<div class="mcard s-${s}"><span>${COURSE[s].n}</span><b>${n}</b><span>${plural(n,'ошибка','ошибки','ошибок')}</span><button class="btn" data-mist="${s}" ${n?'':'disabled'}>Исправить</button></div>`}).join('')}</div>
  <div class="row" style="margin:18px 0"><button class="btn dark" data-mist="all">Исправлять всё подряд (${Math.min(all.length,20)})</button></div>
  <div class="card"><h2>По темам</h2><ul class="mlist">${Object.entries(by).sort((a,b)=>b[1].length-a[1].length).map(([lid,ts])=>{const l=findLesson(lid);return `<li class="s-${l.sub}"><i class="dot"></i><a href="#${lid}">${esc(l.t)}</a><span class="mute">${COURSE[l.sub].short}</span><b>${ts.length}</b></li>`}).join('')}</ul></div>`
  :`<div class="card empty"><div class="owlmini">${owl(level())}</div><div><h2>Ошибок пока нет</h2><p class="mute">Либо ты всё решаешь верно, либо ещё не начинал. Открой урок или вариант — а ошибки соберутся здесь сами.</p><a class="btn go s-rus" href="#daily">Задание дня</a></div></div>`}</div></div>`;
}
function startMistakes(s){const list=shuffle(wrongList(s==='all'?null:s)).slice(0,20);if(!list.length){mistakes();return}startRun({kind:'mist',sub:s,title:'Работа над ошибками',list,xp:10})}

// ---------- stats ----------
function stats(){
  stopTick();R=null;
  const acc=S.solved?Math.round(S.correct/S.solved*100):0;
  const now=new Date(),start=new Date(now.getFullYear(),now.getMonth(),now.getDate()-((now.getDay()+6)%7)-77),cells=[];
  for(let d=new Date(start);d<=now;d.setDate(d.getDate()+1))cells.push(new Date(d));
  const lvl=n=>n===0?0:n<5?1:n<15?2:n<30?3:4;
  const weak=ALLL.filter(l=>S.topic[l.id]&&S.topic[l.id].n>=3).sort((a,b)=>S.topic[a.id].ok/S.topic[a.id].n-S.topic[b.id].ok/S.topic[b.id].n).slice(0,4);
  const active=Object.keys(S.hist).length;
  view.innerHTML=`<div class="in band"><h1>Прогресс</h1>
  <div class="stats wide" style="margin:20px 0">
    <div class="stat"><b>${S.solved}</b><span>заданий решено</span></div>
    <div class="stat"><b>${acc}%</b><span>верных ответов</span></div>
    <div class="stat"><b>${active}</b><span>${plural(active,'день','дня','дней')} занятий · серия ${streak()}</span></div>
    <div class="stat"><b>${level()}</b><span>уровень · ${S.xp} XP</span></div>
  </div>
  <div class="split"><div class="card"><h2>Календарь занятий</h2><p class="mute small" style="margin:6px 0 14px">Последние 12 недель. Чем темнее клетка, тем больше заданий решено.</p><div class="scroll"><div class="heat">${cells.map(d=>{const n=S.hist[dkey(d)]||0;return `<i class="h${lvl(n)}" title="${d.toLocaleDateString('ru-RU')}: ${n}"></i>`}).join('')}</div></div>
    <div class="legend small mute">меньше <i class="h0"></i><i class="h1"></i><i class="h2"></i><i class="h3"></i><i class="h4"></i> больше</div></div>
  <div class="card"><h2>Слабые темы</h2>${weak.length?`<ul class="mlist">${weak.map(l=>{const t=S.topic[l.id];return `<li class="s-${l.sub}"><i class="dot"></i><a href="#${l.id}">${esc(l.t)}</a><span class="mute">${COURSE[l.sub].short}</span><b>${Math.round(t.ok/t.n*100)}%</b></li>`}).join('')}</ul><p class="mute small">Открой тему, перечитай разбор и пройди тренажёр.</p>`:'<p class="mute">Реши хотя бы по 3 задания в нескольких темах — и здесь появятся темы, которые стоит подтянуть.</p>'}
    <h2 style="margin-top:18px">Рекорды блица</h2><ul class="mlist">${Object.entries(BL).map(([k,b])=>`<li class="s-${b.sub}"><i class="dot"></i><span>${b.n}</span><span class="mute">${COURSE[b.sub].short}</span><b>${S.blitz[k]||0}</b></li>`).join('')}</ul></div></div>
  <div class="card" style="margin-top:16px"><h2>Точность по темам</h2><div class="tcols">${SUBS.map(s=>`<div class="s-${s}"><h3>${COURSE[s].n}</h3>${COURSE[s].lessons.map(l=>{const t=S.topic[l.id],p=t?Math.round(t.ok/t.n*100):null;return `<a class="trow" href="#${l.id}"><span>${esc(l.t)}</span><span class="tb2"><i style="width:${p??0}%"></i></span><b>${p===null?'—':p+'%'}</b></a>`}).join('')}</div>`).join('')}</div></div>
  <div class="panel" style="margin-top:16px"><h2>Достижения <span class="mute" style="font-size:16px">${Object.keys(S.ach).length}/${ACH.length}</span></h2><div class="badges">${badgesHTML(ACH)}</div></div></div>`;
}

// ---------- focus ----------
let F={work:25,rest:5,mode:'work',left:25*60000,end:0,run:false},ftick=null;
function focusTick(){if(!F.run)return;F.left=Math.max(0,F.end-Date.now());if(F.left<=0){F.run=false;clearInterval(ftick);ftick=null;
  if(F.mode==='work'){S.focus++;addXP(20,true);save();checkAch();chips();toast('Сессия завершена! <b>+20 XP</b>. Время отдохнуть.');burst();F.mode='rest';F.left=F.rest*60000}else{toast('Перерыв окончен — снова в бой!');F.mode='work';F.left=F.work*60000}}
  document.title=F.run?mmss(F.left)+(F.mode==='work'?' · учёба':' · перерыв'):'Курс ЕГЭ';if(curRoute==='focus')drawFocus()}
function drawFocus(){
  const tot=(F.mode==='work'?F.work:F.rest)*60000,p=1-F.left/tot,box=$('fbox');if(!box)return;
  box.innerHTML=`<div class="fring ${F.mode}"><svg viewBox="0 0 220 220"><circle cx="110" cy="110" r="96" fill="none" stroke="var(--line)" stroke-width="14"/><circle cx="110" cy="110" r="96" fill="none" stroke="${F.mode==='work'?'var(--rus)':'var(--ok)'}" stroke-width="14" stroke-linecap="round" stroke-dasharray="${603.2*p} 999" transform="rotate(-90 110 110)"/></svg><div><b>${mmss(F.left)}</b><span>${F.mode==='work'?'учёба':'перерыв'}</span></div></div>
  <div class="row" style="justify-content:center;margin-top:18px"><button class="btn go s-rus" id="fgo">${F.run?'Пауза':F.left<tot?'Продолжить':'Старт'}</button><button class="btn" id="freset">Сброс</button><button class="btn" id="fskip">${F.mode==='work'?'К перерыву':'К учёбе'}</button></div>`;
}
function focus(){
  stopTick();R=null;
  view.innerHTML=`<div class="in band"><div class="focus"><div><h1>Режим фокуса</h1><p class="mute" style="margin:10px 0 18px;max-width:46ch">Метод «помидора»: учишься без отвлечений, потом короткий перерыв. За каждую завершённую сессию — +20 XP. Таймер продолжит идти, даже если перейдёшь в урок.</p>
  <div class="seg">${[[25,5],[50,10],[15,3]].map(([w,r])=>`<button data-fp="${w}-${r}" aria-pressed="${F.work===w}">${w} / ${r} мин</button>`).join('')}</div>
  <p><b>Завершено сессий: ${S.focus}</b></p><ul class="mute small tips"><li>Убери телефон в другую комнату.</li><li>Выбери одну тему на сессию: например, урок и его тренажёр.</li><li>В перерыве встань, разомнись, попей воды.</li></ul></div>
  <div id="fbox" class="card"></div></div></div>`;
  drawFocus();
}

// ---------- blitz ----------
const BL={
 'rus-stress':{sub:'rus',n:'Ударения',d:'Какой вариант ударения правильный?',q:()=>{const p=rp0(STRESS),o=shuffle([p[0],p[1]]);return{p:'Как правильно?',o,a:o.indexOf(p[0])}}},
 'rus-nn':{sub:'rus',n:'Н или НН',d:'Сколько Н пишется в слове?',q:()=>{const e=rp0(NN),m=missing(e[0],e[1]).toUpperCase();return{p:e[0].replace('..','_').toUpperCase(),o:['Н','НН'],a:m==='Н'?0:1,why:e[1]}}},
 'rus-pre':{sub:'rus',n:'Пре или при',d:'Какая буква в приставке?',q:()=>{const e=rp0(PRE),m=missing(e[0],e[1]).toUpperCase();return{p:e[0].replace('..','_').toUpperCase(),o:['Е','И'],a:m==='Е'?0:1,why:e[1]}}},
 'rus-root':{sub:'rus',n:'Корни',d:'Чередующиеся гласные в корне.',q:()=>{const e=rp0(ROOTS),m=missing(e[0],e[1]).toUpperCase(),o='АО'.includes(m)?['А','О']:['Е','И'];return{p:e[0].replace('..','_').toUpperCase(),o,a:o.indexOf(m),why:e[1]}}},
 'math-mental':{sub:'math',n:'Устный счёт',d:'Сложение, вычитание, умножение, квадраты.',q:()=>{const t=Math.floor(Math.random()*4),R=n=>Math.floor(Math.random()*n);let a,b,q,ans;
    if(t===0){a=10+R(90);b=10+R(90);q=`${a} + ${b}`;ans=a+b}else if(t===1){a=30+R(90);b=10+R(a-10);q=`${a} − ${b}`;ans=a-b}else if(t===2){a=3+R(17);b=2+R(8);q=`${a} × ${b}`;ans=a*b}else{a=11+R(15);q=`${a}²`;ans=a*a}
    const set=new Set([ans]);while(set.size<4){const d=ans+(R(9)-4)*(t===3?(a>15?10:2):t===2?b:1);if(d>=0)set.add(d)}const o=shuffle([...set]);return{p:q,o:o.map(String),a:o.indexOf(ans)}}},
 'math-trig':{sub:'math',n:'Тригонометрия',d:'Значения синуса, косинуса и тангенса.',q:()=>{const p=rp0(TRIG),vals=[...new Set(TRIG.map(x=>x[1]))].filter(v=>v!==p[1]),o=shuffle([p[1],...shuffle(vals).slice(0,3)]);return{p:p[0],o,a:o.indexOf(p[1])}}},
 'soc-terms':{sub:'soc',n:'Термины',d:'Определение — найди понятие.',q:()=>{const p=rp0(TERMS),o=shuffle([p[1],...shuffle(TERMS.filter(x=>x[1]!==p[1])).slice(0,3).map(x=>x[1])]);return{p:p[0],o,a:o.indexOf(p[1]),small:1}}},
 'soc-truth':{sub:'soc',n:'Правда или ложь',d:'Верно ли суждение?',q:()=>{const f=rp0(COURSE.soc.lessons.flatMap(l=>l.facts||[]));return{p:f[0],o:['Верно','Неверно'],a:f[1]?0:1,small:1}}}};
let B=null,braf=null;
function blitz(){
  stopTick();R=null;cancelAnimationFrame(braf);B=null;
  view.innerHTML=`<div class="in band"><h1>Блиц</h1><p class="mute" style="max-width:62ch;margin:10px 0 22px">60 секунд — ответь на как можно больше вопросов. Каждый верный ответ — 3 XP, а ошибка забирает 2 секунды. Клавиши 1–4 тоже работают.</p>
  <div id="arena">${SUBS.map(s=>`<h2 class="bh">${COURSE[s].n}</h2><div class="bgrid">${Object.entries(BL).filter(([,b])=>b.sub===s).map(([k,b])=>`<div class="bcard s-${s}"><h3>${b.n}</h3><p>${b.d}</p><p><b>Рекорд: ${S.blitz[k]||0}</b></p><button class="btn" data-blitz="${k}">Старт</button></div>`).join('')}</div>`).join('')}</div></div>`;
}
function startBlitz(k){B={k,s:BL[k].sub,score:0,miss:0,end:performance.now()+60000,q:BL[k].q(),lock:false};drawBlitz();$('arena').scrollIntoView({block:'start'});
  const loop=()=>{if(!B||B.done)return;const left=B.end-performance.now(),bar=view.querySelector('.tbar i'),tm=$('btime');if(bar)bar.style.transform=`scaleX(${Math.max(left,0)/60000})`;if(tm)tm.textContent=Math.ceil(Math.max(left,0)/1000);if(left<=0)endBlitz();else braf=requestAnimationFrame(loop)};braf=requestAnimationFrame(loop)}
function drawBlitz(){const a=$('arena');if(!a||!B)return;a.innerHTML=`<div class="arena s-${B.s}"><div class="row" style="justify-content:space-between"><span class="timer"><span id="btime">60</span> с</span><span class="mute">${BL[B.k].n}</span><span class="timer">${B.score}</span></div><div class="tbar"><i></i></div>
  <div class="prompt ${B.q.small?'small':''}">${esc(B.q.p)}</div><div class="answers ${B.q.o.length===2?'two':''}">${B.q.o.map((o,i)=>`<button data-b="${i}">${esc(o)}</button>`).join('')}</div><p class="mute small" style="margin-top:14px;min-height:1.5em" id="bwhy">${B.s==='rus'&&B.k==='rus-stress'?'Заглавная буква — ударная гласная.':''}</p></div>`}
function answerBlitz(i){if(!B||B.lock||B.done||i>=B.q.o.length)return;B.lock=true;const ok=i===B.q.a,bs=view.querySelectorAll('[data-b]');bs[B.q.a]?.classList.add('right');if(!ok){bs[i]?.classList.add('wrong');B.end-=2000;B.miss++;if(B.q.why)$('bwhy').textContent='Правильно: '+B.q.why}else B.score++;
  setTimeout(()=>{if(!B||B.done)return;B.q=BL[B.k].q();B.lock=false;drawBlitz()},ok?220:800)}
function endBlitz(){if(!B)return;B.done=true;cancelAnimationFrame(braf);const k=B.k,sc=B.score,rec=sc>(S.blitz[k]||0);if(rec)S.blitz[k]=sc;
  if(sc){S.hist[today()]=S.hist[today()]||1;addXP(sc*3,true)}save();checkAch();chips();if(rec&&sc)burst();
  $('arena').innerHTML=`<div class="arena s-${B.s}"><div class="big">${sc}</div><h2 style="margin:10px 0">${rec&&sc?'Новый рекорд!':'Рекорд: '+(S.blitz[k]||0)}</h2><p class="mute">Верно: ${sc} · ошибок: ${B.miss} · +${sc*3} XP</p><div class="row" style="justify-content:center"><button class="btn go" data-blitz="${k}">Ещё раз</button><button class="btn" id="bback">Другой режим</button></div></div>`}

// ---------- router ----------
let curRoute='home';
function route(){
  stopTick();cancelAnimationFrame(braf);if(B)B.done=true;
  const h=decodeURIComponent(location.hash.slice(1))||'home';curRoute=h;navHTML(h);chips();
  const l=findLesson(h);
  if(l){if(view.dataset.lid!==l.id)lessonTab=S.read[l.id]?'pr':'th';lesson(l)}
  else{view.dataset.lid='';({rus:course,math:course,soc:course,variants,blitz,daily,mistakes,stats,focus}[h]||home)(h)}
  scrollTo(0,0);
}

// ---------- events ----------
document.addEventListener('click',e=>{
  const b=e.target.closest('button,a');if(!b)return;
  if(b.dataset.vs)vSub=b.dataset.vs;
  if(b.tagName==='A'&&b.getAttribute('href')===(location.hash||'#home')){e.preventDefault();route();return}
  if(b.tagName==='A')return;
  const id=b.id;
  if(id==='owl'){tipI=(tipI+1)%TIPS.length;$('tip').firstChild.textContent=TIPS[tipI];b.classList.remove('wig');void b.offsetWidth;b.classList.add('wig');return}
  if(b.dataset.tab){setLessonTab(b.dataset.tab);return}
  if(id==='toPractice'){setLessonTab('pr');return}
  if(id==='toTheory'){R=null;setLessonTab('th');return}
  if(id==='toEndless'){R=null;setLessonTab('en');return}
  if(b.dataset.opt!==undefined&&R){R.v=+b.dataset.opt;if(R.exam)R.ans[R.i]=R.v;renderRun();return}
  if(b.dataset.go!==undefined&&R){const t=R.list[R.i];if(t.k!=='ch')R.ans[R.i]=readAns(t);R.i=+b.dataset.go;renderRun();return}
  if(id==='check'){checkCurrent(false);return}
  if(id==='skipT'){checkCurrent(true);return}
  if(id==='cont'){moveOn();return}
  if(id==='saveNext'||id==='prev'){const t=R.list[R.i];if(t.k!=='ch')R.ans[R.i]=readAns(t);if(id==='prev')R.i--;else if(R.i<R.list.length-1)R.i++;renderRun();return}
  if(id==='finish'){if(b.dataset.sure){const t=R.list[R.i];if(t.k!=='ch')R.ans[R.i]=readAns(t);finishRun()}else{b.dataset.sure=1;b.textContent='Точно завершить?';setTimeout(()=>{if(b.isConnected){delete b.dataset.sure;b.textContent='Завершить пробник'}},3000)}return}
  if(id==='again'&&R){again();return}
  if(id==='toList'){variants();return}
  if(id==='dailyGo'){startRun({kind:'daily',title:'Задание дня',list:dailyList(),xp:10});return}
  if(b.dataset.vsub){vSub=b.dataset.vsub;variants();return}
  if(b.dataset.var){openVariant(+b.dataset.var,!!b.dataset.exam);return}
  if(b.dataset.mist){startMistakes(b.dataset.mist);return}
  if(b.dataset.blitz){startBlitz(b.dataset.blitz);return}
  if(b.dataset.b!==undefined){answerBlitz(+b.dataset.b);return}
  if(id==='bback'){blitz();return}
  if(b.dataset.fp&&!F.run){const [w,r]=b.dataset.fp.split('-').map(Number);F.work=w;F.rest=r;F.mode='work';F.left=w*60000;focus();return}
  if(id==='fgo'){if(F.run){F.run=false;F.left=Math.max(0,F.end-Date.now());clearInterval(ftick);ftick=null;document.title='Курс ЕГЭ'}else{F.run=true;F.end=Date.now()+F.left;ftick=setInterval(focusTick,500)}drawFocus();return}
  if(id==='freset'){F.run=false;clearInterval(ftick);ftick=null;F.mode='work';F.left=F.work*60000;document.title='Курс ЕГЭ';drawFocus();return}
  if(id==='fskip'){F.run=false;clearInterval(ftick);ftick=null;F.mode=F.mode==='work'?'rest':'work';F.left=(F.mode==='work'?F.work:F.rest)*60000;document.title='Курс ЕГЭ';drawFocus();return}
});
document.addEventListener('keydown',e=>{
  if(B&&!B.done&&/^[1-4]$/.test(e.key)){answerBlitz(+e.key-1);return}
  if(e.key==='Enter'&&e.target.id==='ans'&&R){e.preventDefault();if(R.exam)$('saveNext')?.click();else if(R.shown)moveOn();else checkCurrent(false)}
});
addEventListener('hashchange',route);
route();
// офлайн-режим, когда курс открыт как приложение со своего адреса
if('serviceWorker' in navigator&&location.protocol==='https:'&&!/claude\.ai|claudeusercontent/.test(location.hostname)){try{navigator.serviceWorker.register('sw.js',{scope:'./'}).catch(()=>{})}catch(e){}}
}
