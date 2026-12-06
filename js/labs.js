// Практические лаборатории: проекты с решениями и автопроверкой. Все компании и люди в лабораториях — вымышленные учебные примеры.
(function(){
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>(n<0?'−':'')+'AED '+Math.round(Math.abs(n)).toLocaleString('ru-RU');
const num=v=>parseFloat(String(v).replace(/\s/g,'').replace(',','.').replace(/[−–]/g,'-'));
function rng(seed){let s=seed%2147483647;if(s<=0)s+=2147483646;return()=>(s=s*16807%2147483647)/2147483647}
const gauss=r=>{let u=0,v=0;while(!u)u=r();while(!v)v=r();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)};
function invNorm(p){const a=[-39.6968,220.9461,-275.9285,138.3578,-30.6648,2.5066],b=[-54.4761,161.5858,-155.699,66.8013,-13.2807],c=[-0.00778,-0.32240,-2.40076,-2.54973,4.37466,2.93816],d=[0.00778,0.32247,2.44513,3.75441];const q=p<.5?p:1-p;let x;if(q<.02425){const t=Math.sqrt(-2*Math.log(q));x=(((((c[0]*t+c[1])*t+c[2])*t+c[3])*t+c[4])*t+c[5])/((((d[0]*t+d[1])*t+d[2])*t+d[3])*t+1)}else{const t=q-.5,r=t*t;x=(((((a[0]*r+a[1])*r+a[2])*r+a[3])*r+a[4])*r+a[5])*t/(((((b[0]*r+b[1])*r+b[2])*r+b[3])*r+b[4])*r+1)}return p<.5?(q<.02425?x:x):(q<.02425?-x:-x)}
const verdict=p=>p>=85?'HD':p>=75?'D':p>=65?'C':p>=50?'P':'F';
const scoreBox=(p,txt)=>`<div class="result"><div class="rg g-${verdict(p)}">${verdict(p)}</div><div><b>${Math.round(p)}%</b><p>${txt}</p></div></div>`;

/* ===== 1. Ценовая лаборатория ===== */
const pricing={id:'price',title:'Ценовая лаборатория',sub:'Найди цену, которая даёт максимум прибыли, за 6 тестовых недель',skills:['Эластичность','Эксперименты','Прибыль'],
 render(el,ctx){
  const st=ctx.state('price',()=>{const seed=Math.floor(Math.random()*1e6),r=rng(seed);const e=1.5+r()*1,c=6,P=c*e/(e-1),Q=4*4000*(.8+r()*.4)/(P-c);return{seed,e,A:Q*Math.pow(P,e),c,F:4000,tests:[],final:null}});
  const q=P=>st.A*Math.pow(P,-st.e),prof=P=>(P-st.c)*q(P)-st.F,opt=st.c*st.e/(st.e-1);
  const sale=(P,i)=>{const r=rng(st.seed+i*97);return Math.round(q(P)*(1+gauss(r)*.07))};
  const rows=st.tests.map((t,i)=>{const s=sale(t,i);return{P:t,s,p:(t-st.c)*s-st.F}});
  el.innerHTML=`<p>Ты запускаешь холодный кофе в банке в сети фитнес-клубов Дубая. Себестоимость банки AED ${st.c}, постоянные расходы ${fmt(st.F)} в неделю. Спрос неизвестен, и у тебя 6 недель тестов. Каждую неделю выбираешь цену и видишь реальные продажи (с шумом). Потом ставишь финальную цену.</p>
  <div class="lab2"><div class="panel">
   <label class="fld">Цена на неделю ${rows.length+1}, AED<input type="number" id="pr-p" min="6" max="40" step="0.5" value="${rows.length?rows[rows.length-1].P:15}"></label>
   <div class="row"><button class="btn" id="pr-t" ${rows.length>=6||st.final?'disabled':''}>Запустить неделю (${6-rows.length} осталось)</button></div>
   <table class="tb"><thead><tr><th>Нед.</th><th>Цена</th><th>Продано</th><th>Прибыль</th></tr></thead><tbody>${rows.map((r,i)=>`<tr><td>${i+1}</td><td>${r.P}</td><td>${r.s.toLocaleString('ru-RU')}</td><td class="${r.p<0?'neg':''}">${fmt(r.p)}</td></tr>`).join('')||'<tr><td colspan="4" class="mut">Пока нет данных</td></tr>'}</tbody></table>
   ${rows.length>=2&&!st.final?`<p class="hint">Подсказка: посчитай эластичность между двумя тестами: ln(Q₂/Q₁) / ln(P₂/P₁). При постоянной эластичности оптимум P* = c × e / (e − 1).</p>`:''}
   ${!st.final?`<label class="fld">Финальная цена, AED<input type="number" id="pr-f" step="0.1" placeholder="например, 14.5"></label><button class="btn primary" id="pr-go" ${rows.length<2?'disabled':''}>Зафиксировать финальную цену</button>`:''}
  </div><div class="panel fig" id="pr-fig"></div></div>
  ${st.final?scoreBox(Math.max(0,Math.min(100,prof(st.final)/prof(opt)*100)),`Твоя цена AED ${st.final} даёт прибыль ${fmt(prof(st.final))} в неделю. Оптимум — AED ${opt.toFixed(2)} (${fmt(prof(opt))}). Истинная эластичность спроса была ${st.e.toFixed(2)}.`)+'<button class="lnk" id="pr-re">Новая игра с другим рынком</button>':''}`;
  const fig=el.querySelector('#pr-fig');
  const draw=()=>{const W=fig.clientWidth,H=fig.clientHeight;if(!W)return;const L=48,B=30,T=14,R=12,px=P=>L+(P-6)/(34)*(W-L-R);const maxP=Math.max(prof(opt)*1.15,...rows.map(r=>r.p),1000),minP=Math.min(-st.F,...rows.map(r=>r.p));const py=v=>T+(1-(v-minP)/(maxP-minP))*(H-T-B);
   let path='';if(st.final){for(let P=6.2;P<=40;P+=.4)path+=(path?'L':'M')+px(P).toFixed(1)+','+py(prof(P)).toFixed(1)}
   fig.innerHTML=`<svg viewBox="0 0 ${W} ${H}"><line x1="${L}" x2="${W-R}" y1="${py(0)}" y2="${py(0)}" class="ax0"/>${[10,20,30,40].map(P=>`<text x="${px(P)}" y="${H-8}" text-anchor="middle" class="axt">${P}</text>`).join('')}<text x="${L-6}" y="${py(0)+4}" text-anchor="end" class="axt">0</text><text x="${L-6}" y="${py(maxP*.9)+4}" text-anchor="end" class="axt">${Math.round(maxP*.9/1000)}k</text>
   ${path?`<path d="${path}" class="curve"/><line x1="${px(opt)}" x2="${px(opt)}" y1="${T}" y2="${H-B}" class="optl"/><text x="${px(opt)+5}" y="${T+12}" class="axt">оптимум</text>`:''}
   ${rows.map(r=>`<circle cx="${px(r.P)}" cy="${py(r.p)}" r="6" class="dotp"/>`).join('')}${st.final?`<circle cx="${px(st.final)}" cy="${py(prof(st.final))}" r="8" class="dotf"/>`:''}<text x="${W-R}" y="${H-8}" text-anchor="end" class="axt">цена, AED</text></svg>`};
  new ResizeObserver(draw).observe(fig);
  const b=el.querySelector('#pr-t');if(b)b.onclick=()=>{const P=num(el.querySelector('#pr-p').value);if(!(P>=6&&P<=40))return;st.tests.push(P);ctx.save();this.render(el,ctx)};
  const g=el.querySelector('#pr-go');if(g)g.onclick=()=>{const P=num(el.querySelector('#pr-f').value);if(!(P>=6&&P<=40))return;st.final=P;ctx.done('price',Math.max(0,Math.min(100,prof(P)/prof(opt)*100)));this.render(el,ctx)};
  const re=el.querySelector('#pr-re');if(re)re.onclick=()=>{ctx.reset('price');this.render(el,ctx)};
 }};

/* ===== 2. Бухгалтер на месяц ===== */
const ACC=['Cash','Accounts receivable','Inventory','Prepaid rent','Equipment','Accumulated depreciation','Accounts payable','Owner\'s capital','Drawings','Sales revenue','COGS','Wages expense','Rent expense','Depreciation expense'];
const TX=[['Владелец внёс на счёт компании',100000,0,7],['Оплачена аренда за 3 месяца вперёд',45000,3,0],['Куплена кофемашина в кредит у поставщика',30000,4,6],['Закуплены продукты за наличные',12000,2,0],['Продажи за месяц, оплачены сразу',68000,0,9],['Себестоимость проданных напитков и еды',20000,10,2],['Выплачена зарплата',18000,11,0],['Корпоративный клиент получил кейтеринг, заплатит в следующем месяце',6000,1,9],['Списана аренда за текущий месяц',15000,12,3],['Начислена амортизация кофемашины',500,13,5],['Владелец забрал деньги на личные нужды',5000,8,0],['Частично оплачен долг поставщику кофемашины',10000,6,0]];
const ledger={id:'ledger',title:'Бухгалтер кофейни на месяц',sub:'12 операций, проводки, оборотка и итог месяца',skills:['Двойная запись','P&L','Баланс'],
 render(el,ctx){
  const st=ctx.state('ledger',()=>({a:{},chk:false,np:'',cash:'',ta:'',fin:false}));
  const okTx=i=>st.a[i]&&+st.a[i].d===TX[i][2]&&+st.a[i].c===TX[i][3];
  const bal={};ACC.forEach(a=>bal[a]=0);TX.forEach(t=>{bal[ACC[t[2]]]+=t[1];bal[ACC[t[3]]]-=t[1]});
  const np=68000+6000-20000-18000-15000-500,cash=bal.Cash,ta=bal.Cash+bal['Accounts receivable']+bal.Inventory+bal['Prepaid rent']+bal.Equipment+bal['Accumulated depreciation'];
  const opts=sel=>`<option value="">—</option>`+ACC.map((a,i)=>`<option value="${i}" ${String(sel)===String(i)?'selected':''}>${a}</option>`).join('');
  const nOk=TX.filter((_,i)=>okTx(i)).length;
  el.innerHTML=`<p>Кофейня «Majlis Brew» в Al Barsha (вымышленная). Для каждой операции выбери счёт дебета и счёт кредита. Потом посчитай итоги месяца — это то, что ты будешь делать в ACCY111.</p>
  <div class="scroll"><table class="tb jr"><thead><tr><th>#</th><th>Операция</th><th>Сумма</th><th>Дебет</th><th>Кредит</th>${st.chk?'<th></th>':''}</tr></thead><tbody>
  ${TX.map((t,i)=>`<tr class="${st.chk?(okTx(i)?'okr':'badr'):''}"><td>${i+1}</td><td>${t[0]}</td><td class="nw">${t[1].toLocaleString('ru-RU')}</td><td><select data-d="${i}" aria-label="Дебет ${i+1}">${opts(st.a[i]?.d)}</select></td><td><select data-c="${i}" aria-label="Кредит ${i+1}">${opts(st.a[i]?.c)}</select></td>${st.chk?`<td>${okTx(i)?'✓':'Dr '+ACC[t[2]]+' / Cr '+ACC[t[3]]}</td>`:''}</tr>`).join('')}</tbody></table></div>
  <div class="row"><button class="btn" id="lg-chk">Проверить проводки</button>${st.chk?`<span class="fb">${nOk} из 12 верно</span>`:''}</div>
  ${st.chk?`<h3>Оборотно-сальдовая ведомость (по верным проводкам)</h3><div class="scroll"><table class="tb"><thead><tr><th>Счёт</th><th>Дебет</th><th>Кредит</th></tr></thead><tbody>${ACC.filter(a=>bal[a]).map(a=>`<tr><td>${a}</td><td class="nw">${bal[a]>0?bal[a].toLocaleString('ru-RU'):''}</td><td class="nw">${bal[a]<0?(-bal[a]).toLocaleString('ru-RU'):''}</td></tr>`).join('')}<tr><td><b>Итого</b></td><td class="nw"><b>${ACC.reduce((s,a)=>s+Math.max(0,bal[a]),0).toLocaleString('ru-RU')}</b></td><td class="nw"><b>${ACC.reduce((s,a)=>s+Math.max(0,-bal[a]),0).toLocaleString('ru-RU')}</b></td></tr></tbody></table></div>
   <h3>Итоги месяца</h3><div class="grid3">
   <label class="fld">Чистая прибыль, AED<input id="lg-np" inputmode="decimal" value="${esc(st.np)}"></label>
   <label class="fld">Деньги на конец месяца, AED<input id="lg-cash" inputmode="decimal" value="${esc(st.cash)}"></label>
   <label class="fld">Итого активы (нетто), AED<input id="lg-ta" inputmode="decimal" value="${esc(st.ta)}"></label></div>
   <button class="btn primary" id="lg-fin">Сдать отчёт</button>`:''}
  ${st.fin?(()=>{const k=[num(st.np)===np,num(st.cash)===cash,num(st.ta)===ta].filter(Boolean).length;const p=nOk/12*55+k*15;return scoreBox(p,`Проводки: ${nOk}/12. Прибыль ${num(st.np)===np?'верно':'неверно (правильно '+fmt(np)+': выручка 74 000 − COGS 20 000 − зарплата 18 000 − аренда 15 000 − амортизация 500; drawings — не расход)'}. Деньги ${num(st.cash)===cash?'верно':'неверно (правильно '+fmt(cash)+')'}. Активы ${num(st.ta)===ta?'верно':'неверно (правильно '+fmt(ta)+' — с вычетом накопленной амортизации)'}.`)})():''}`;
  el.querySelectorAll('[data-d],[data-c]').forEach(s=>s.onchange=()=>{const i=s.dataset.d??s.dataset.c;st.a[i]=st.a[i]||{};st.a[i][s.dataset.d!==undefined?'d':'c']=s.value;ctx.save()});
  el.querySelector('#lg-chk').onclick=()=>{st.chk=true;ctx.save();this.render(el,ctx)};
  const f=el.querySelector('#lg-fin');if(f)f.onclick=()=>{st.np=el.querySelector('#lg-np').value;st.cash=el.querySelector('#lg-cash').value;st.ta=el.querySelector('#lg-ta').value;st.fin=true;const k=[num(st.np)===np,num(st.cash)===cash,num(st.ta)===ta].filter(Boolean).length;ctx.done('ledger',nOk/12*55+k*15);this.render(el,ctx)};
 }};

/* ===== 3. Ангел-инвестор ===== */
const SU=[
 {n:'FitBox',d:'Подписка на фитнес-обеды, Dubai Marina',m:[['MRR','AED 540 000'],['Рост','+25% в месяц (почти весь — платная реклама)'],['ARPU','AED 900 / мес'],['Валовая маржа','30%'],['Отток','15% в месяц'],['CAC','AED 1 500'],['Burn','AED 400 000 / мес'],['Деньги','AED 1 200 000']],note:'Основатели — бывшие менеджеры доставки. Хотят AED 3 млн при оценке 20 млн.',mult:0,why:'Отток 15% и LTV/CAC = 1.2: каждый новый клиент сжигает деньги. Runway 3 месяца. Компания закрылась, не найдя следующий раунд.'},
 {n:'ClinicOS',d:'SaaS для записи и оплаты в частных клиниках ОАЭ и KSA',m:[['MRR','AED 300 000'],['Рост','+12% в месяц, 70% из рекомендаций'],['ARPU','AED 2 500 / мес на клинику'],['Валовая маржа','80%'],['Отток','2% в месяц'],['CAC','AED 15 000'],['Burn','AED 150 000 / мес'],['Деньги','AED 2 700 000']],note:'CTO строил платёжные системы в банке. Есть интеграция с крупным страховщиком.',mult:8,why:'LTV/CAC ≈ 6.7, отток низкий, рост органический, runway 18 месяцев. Через 5 лет компанию купил региональный медтех-холдинг: ×8.'},
 {n:'DriveShare',d:'P2P-аренда частных машин',m:[['MRR','AED 420 000'],['Рост','+8% в месяц'],['ARPU','AED 300 / мес'],['Валовая маржа','40%'],['Отток','6% в месяц'],['CAC','AED 600'],['Burn','AED 250 000 / мес'],['Деньги','AED 2 000 000']],note:'Лицензия RTA на P2P-аренду в процессе получения. Страхование покрывает не все случаи.',mult:1.5,why:'Экономика средняя (LTV/CAC ≈ 3.3), но регуляторный риск замедлил рост. Продана небольшому игроку: ×1.5.'},
 {n:'CryptoYield',d:'Платформа «гарантированных» 25% годовых на крипто',m:[['AUM','AED 30 млн'],['Рост','+40% в месяц'],['Валовая маржа','95%'],['Отток','1% в месяц'],['CAC','AED 100'],['Лицензия','Нет лицензии VARA'],['Аудит','Основатель отказывается от аудита']],note:'Обещают гарантированный доход клиентам.',mult:0,why:'Гарантированная доходность + нет лицензии VARA + отказ от аудита = классические признаки пирамиды. Регулятор закрыл платформу, инвесторы потеряли всё.'}];
const FLAGS=[['Отток 15% в месяц при росте за счёт рекламы (FitBox)',1],['Органический рост 70% из рекомендаций (ClinicOS)',0],['Отказ от аудита (CryptoYield)',1],['Гарантированная доходность 25% (CryptoYield)',1],['Низкий отток 2% (ClinicOS)',0],['Регуляторная лицензия ещё не получена (DriveShare)',1],['Runway 3 месяца (FitBox)',1],['Опыт CTO в платёжных системах (ClinicOS)',0]];
const angel={id:'angel',title:'Ангел-инвестор: AED 1 млн',sub:'Изучи 4 стартапа, посчитай метрики, найди red flags и распредели деньги',skills:['Юнит-экономика','Due diligence','Риск'],
 render(el,ctx){
  const st=ctx.state('angel',()=>({ans:{},flags:[],alloc:[250000,250000,250000,250000],step:1,done:false}));
  const Q=[['LTV/CAC у FitBox (до двух знаков)',1.2,.02],['LTV/CAC у ClinicOS (до одного знака)',6.7,.06],['Runway FitBox в месяцах',3,.01],['Runway ClinicOS в месяцах',18,.01]];
  const qOk=i=>{const v=num(st.ans[i]);return Math.abs(v-Q[i][1])<=Math.max(Math.abs(Q[i][1])*Q[i][2],.01)};
  const sum=st.alloc.reduce((a,b)=>a+b,0);
  el.innerHTML=`<p>У тебя AED 1 000 000 и 4 стартапа из Дубая (вымышленные). Шаг 1 — посчитать, шаг 2 — найти красные флаги, шаг 3 — вложить. Через «5 лет» узнаешь результат.</p>
  <div class="grid2">${SU.map(s=>`<div class="panel dr"><h4>${s.n}</h4><p class="mut">${s.d}</p><table class="tb sm">${s.m.map(m=>`<tr><td>${m[0]}</td><td class="r">${m[1]}</td></tr>`).join('')}</table><p class="sm">${s.note}</p></div>`).join('')}</div>
  <h3>Шаг 1. Посчитай</h3><p class="hint">LTV = ARPU × маржа / отток. Runway = деньги / burn.</p><div class="grid2">${Q.map((q,i)=>`<label class="fld ${st.step>1?(qOk(i)?'ok':'bad'):''}">${q[0]}<input data-q="${i}" inputmode="decimal" value="${esc(st.ans[i]||'')}" ${st.step>1?'disabled':''}>${st.step>1&&!qOk(i)?`<small>Верно: ${q[1]}</small>`:''}</label>`).join('')}</div>
  ${st.step===1?'<button class="btn" id="an-1">Дальше</button>':''}
  ${st.step>=2?`<h3>Шаг 2. Отметь красные флаги</h3><div class="eo">${FLAGS.map((f,i)=>`<label class="opt ${st.step>2?(f[1]===(st.flags.includes(i)?1:0)?'okr':'badr'):''}"><input type="checkbox" data-f="${i}" ${st.flags.includes(i)?'checked':''} ${st.step>2?'disabled':''}><span>${f[0]}</span></label>`).join('')}</div>${st.step===2?'<button class="btn" id="an-2">Дальше</button>':''}`:''}
  ${st.step>=3?`<h3>Шаг 3. Распредели AED 1 000 000</h3>${SU.map((s,i)=>`<label class="ctl"><span>${s.n}</span><input type="range" min="0" max="1000000" step="50000" value="${st.alloc[i]}" data-al="${i}" ${st.done?'disabled':''}><output>${fmt(st.alloc[i])}</output></label>`).join('')}<p class="${sum>1000000?'neg':''}">Распределено: ${fmt(sum)} из AED 1 000 000 ${sum>1000000?'— больше бюджета':''}</p>${!st.done?`<button class="btn primary" id="an-3" ${sum>1000000?'disabled':''}>Перемотать на 5 лет вперёд</button>`:''}`:''}
  ${st.done?(()=>{const ret=SU.reduce((s,u,i)=>s+st.alloc[i]*u.mult,0)+(1000000-sum);const mult=ret/1000000;const qs=Q.filter((_,i)=>qOk(i)).length,fs=FLAGS.filter((f,i)=>f[1]===(st.flags.includes(i)?1:0)).length;const p=Math.min(100,qs/4*25+fs/8*25+Math.min(mult/8,1)*50);
   return scoreBox(p,`Портфель вернул ${fmt(ret)} (×${mult.toFixed(2)}). Расчёты ${qs}/4, флаги ${fs}/8.`)+SU.map(u=>`<div class="ex2"><b>${u.n}: ×${u.mult}.</b> ${u.why}</div>`).join('')+'<button class="lnk" id="an-re">Пройти заново</button>'})():''}`;
  el.querySelectorAll('[data-q]').forEach(i=>i.oninput=()=>{st.ans[i.dataset.q]=i.value;ctx.save()});
  el.querySelectorAll('[data-f]').forEach(i=>i.onchange=()=>{const k=+i.dataset.f;st.flags=i.checked?[...st.flags,k]:st.flags.filter(x=>x!==k);ctx.save()});
  el.querySelectorAll('[data-al]').forEach(i=>i.oninput=()=>{st.alloc[+i.dataset.al]=+i.value;i.nextElementSibling.textContent=fmt(+i.value);ctx.save()});
  el.querySelectorAll('[data-al]').forEach(i=>i.onchange=()=>this.render(el,ctx));
  const s1=el.querySelector('#an-1');if(s1)s1.onclick=()=>{st.step=2;ctx.save();this.render(el,ctx)};
  const s2=el.querySelector('#an-2');if(s2)s2.onclick=()=>{st.step=3;ctx.save();this.render(el,ctx)};
  const s3=el.querySelector('#an-3');if(s3)s3.onclick=()=>{st.done=true;const ret=SU.reduce((s,u,i)=>s+st.alloc[i]*u.mult,0)+(1000000-sum);const qs=Q.filter((_,i)=>qOk(i)).length,fs=FLAGS.filter((f,i)=>f[1]===(st.flags.includes(i)?1:0)).length;ctx.done('angel',Math.min(100,qs/4*25+fs/8*25+Math.min(ret/1e6/8,1)*50));this.render(el,ctx)};
  const re=el.querySelector('#an-re');if(re)re.onclick=()=>{ctx.reset('angel');this.render(el,ctx)};
 }};

/* ===== 4. Открой компанию: консультант ===== */
const JUR=['Mainland (DET)','DMCC','DIFC','IFZA / Meydan FZ','JAFZA','Dubai Internet City'];
const VAT=['Регистрация обязательна','Можно добровольно','Не нужна'];
const BRIEF=[
 {t:'Анна, дизайнер-фрилансер',x:'Работает удалённо с клиентами из Европы, нужна 1 виза для себя, минимальный бюджет. Ожидаемый оборот AED 150 000 в год.',j:3,v:2,e:'Дешёвая свободная зона с пакетами для фрилансеров. Оборот ниже AED 187 500 — VAT не нужен.'},
 {t:'Ресторан на 60 мест в Jumeirah',x:'Зал, кухня, работа с жителями района. Оборот около AED 3.5 млн.',j:0,v:0,e:'Работа с клиентами в городе и физическая точка → mainland-лицензия DET плюс разрешения Dubai Municipality. Оборот выше AED 375 000 — VAT обязателен.'},
 {t:'Фонд, управляющий деньгами клиентов',x:'Управление активами для состоятельных клиентов региона, нужен международный регулятор и английское право.',j:2,v:0,e:'DIFC: лицензия DFSA, common law, суды DIFC. Оборот по сборам большой — VAT обязателен (финансовые услуги частично освобождены, но регистрация нужна при облагаемых поставках выше порога).'},
 {t:'Импортёр автозапчастей из Китая',x:'Большой склад, реэкспорт в Африку и Оман, рядом нужен порт. Оборот AED 12 млн.',j:4,v:0,e:'JAFZA рядом с портом Jebel Ali: склад, таможенные льготы для реэкспорта. VAT обязателен (с особыми правилами для designated zones).'},
 {t:'Трейдер золота и сырьевых товаров',x:'Торговля драгметаллами и сырьём, нужен престижный адрес в индустрии. Оборот AED 40 млн.',j:1,v:0,e:'DMCC — главная свободная зона для сырьевой торговли и золота (Dubai Gold & Commodities). VAT обязателен.'},
 {t:'SaaS-стартап из двух основателей',x:'Ищет инкубатор, сообщество разработчиков и рядом инвесторов. Первый год оборот AED 250 000.',j:5,v:1,e:'Dubai Internet City / in5 — экосистема tech. Оборот 250 000 — между 187 500 и 375 000: регистрация добровольна.'}];
const setup={id:'setup',title:'Консультант по открытию компаний',sub:'6 клиентов: выбери юрисдикцию и налоговый статус',skills:['Free zones','VAT','Право ОАЭ'],
 render(el,ctx){
  const st=ctx.state('setup',()=>({a:{},chk:false}));
  el.innerHTML=`<p>Ты работаешь в консалтинге по открытию компаний в Дубае. Для каждого клиента выбери лучшую юрисдикцию и статус VAT. Корпоративный налог: регистрироваться нужно всем компаниям, это не спрашиваем.</p>
  <div class="grid2">${BRIEF.map((b,i)=>{const a=st.a[i]||{};const ok=st.chk&&+a.j===b.j&&+a.v===b.v;return `<div class="panel ${st.chk?(ok?'okr':'badr'):''}"><h4>${b.t}</h4><p>${b.x}</p>
   <label class="fld">Юрисдикция<select data-j="${i}" ${st.chk?'disabled':''}><option value="">—</option>${JUR.map((j,k)=>`<option value="${k}" ${String(a.j)===String(k)?'selected':''}>${j}</option>`).join('')}</select></label>
   <label class="fld">VAT<select data-v="${i}" ${st.chk?'disabled':''}><option value="">—</option>${VAT.map((j,k)=>`<option value="${k}" ${String(a.v)===String(k)?'selected':''}>${j}</option>`).join('')}</select></label>
   ${st.chk?`<p class="sm">${ok?'<b>Верно.</b> ':'<b>Лучше: '+JUR[b.j]+', VAT — '+VAT[b.v].toLowerCase()+'.</b> '}${b.e}</p>`:''}</div>`}).join('')}</div>
  ${!st.chk?'<button class="btn primary" id="su-chk">Отправить рекомендации клиентам</button>':(()=>{const n=BRIEF.filter((b,i)=>+st.a[i]?.j===b.j).length,m=BRIEF.filter((b,i)=>+st.a[i]?.v===b.v).length;return scoreBox((n+m)/12*100,`Юрисдикции ${n}/6, VAT ${m}/6. В реальности сравнивай актуальные пакеты зон: цены и правила меняются.`)+'<button class="lnk" id="su-re">Заново</button>'})()}`;
  el.querySelectorAll('[data-j],[data-v]').forEach(s=>s.onchange=()=>{const i=s.dataset.j??s.dataset.v;st.a[i]=st.a[i]||{};st.a[i][s.dataset.j!==undefined?'j':'v']=s.value;ctx.save()});
  const c=el.querySelector('#su-chk');if(c)c.onclick=()=>{st.chk=true;const n=BRIEF.filter((b,i)=>+st.a[i]?.j===b.j).length,m=BRIEF.filter((b,i)=>+st.a[i]?.v===b.v).length;ctx.done('setup',(n+m)/12*100);this.render(el,ctx)};
  const re=el.querySelector('#su-re');if(re)re.onclick=()=>{ctx.reset('setup');this.render(el,ctx)};
 }};

/* ===== 5. Переговоры об аренде ===== */
const NEG={
 s:{who:'Агент',say:'Добрый день! Магазин 80 м² у метро в JLT. Владелец хочет AED 180 000 в год, одним чеком.',info:'Ты знаешь: помещение пустует 5 месяцев. Твоя альтернатива (BATNA) — помещение в соседнем кластере за 150 000, но с меньшим трафиком; для тебя оно эквивалентно примерно 165 000.',o:[['Согласен, подписываем','e180'],['Предлагаю 120 000 — это моя цена','a1'],['Помещение пустует 5 месяцев. Готов подписать сегодня: 145 000, 4 чека и 2 месяца бесплатно на ремонт','b1'],['Какой у владельца минимум?','c1']]},
 a1:{who:'Агент',say:'Это несерьёзно. Владелец даже не станет это обсуждать. Ниже 170 он не пойдёт.',o:[['Хорошо, 150 000','a2'],['Только 120 000, иначе ухожу','ewalk'],['Ладно, 170 000','e170']]},
 a2:{who:'Агент',say:'Я поговорил с владельцем. 165 000, два чека.',o:[['Принимаю','e165'],['Ухожу к другому варианту','ewalk']]},
 b1:{who:'Агент',say:'Вы хорошо подготовились. Владелец готов на 165 000 и 2 чека.',o:[['Принимаю','e165b'],['У меня есть вариант за 150 000 рядом. Давайте 155 000, 4 чека и 1 месяц бесплатно — и подпишем сегодня','b2'],['Ухожу к другому варианту','ewalk']]},
 b2:{who:'Агент',say:'Владелец просит встретиться посередине: 158 000, 4 чека и 1 месяц бесплатно. Договорились?',o:[['Договорились','ebest'],['Только 150 000','b3']]},
 b3:{who:'Агент',say:'Тогда владелец предпочтёт подождать другого арендатора. Предложение 158 000 действует до вечера.',o:[['Хорошо, 158 000, 4 чека, 1 месяц бесплатно','ebest'],['Ухожу','ewalk']]},
 c1:{who:'Агент',say:'175 000 — последняя цена, и только из уважения к вам.',o:[['Принимаю','e175'],['Помещение пустует 5 месяцев, каждый месяц простоя — это минус AED 15 000 для владельца. Я готов на 155 000','c2']]},
 c2:{who:'Агент',say:'Хорошо, давайте 165 000 и 2 чека.',o:[['Принимаю','e165b'],['158 000, 4 чека, и подписываем сегодня','b2']]},
 e180:{end:1,rent:180000,free:0,ch:1,t:'Ты принял первое предложение. Никогда не принимай якорь продавца без вопросов: на рынке была возможность сэкономить десятки тысяч.'},
 e175:{end:1,rent:175000,free:0,ch:1,t:'Вопрос «какой минимум?» без аргументов даёт агенту назвать удобную ему цифру.'},
 e170:{end:1,rent:170000,free:0,ch:1,t:'Слишком агрессивный якорь без аргументов разрушил доверие, и ты уступил больше, чем мог.'},
 e165:{end:1,rent:165000,free:0,ch:2,t:'Нормальный результат, но без использования аргументов о простое помещения.'},
 e165b:{end:1,rent:165000,free:0,ch:2,t:'Ты использовал аргумент о простое, но остановился рано: условия (чеки, бесплатные месяцы) ещё можно было улучшить.'},
 ebest:{end:1,rent:158000,free:1,ch:4,t:'Отлично: обоснованный якорь, своя BATNA, торг по нескольким условиям (цена, чеки, бесплатный месяц). Эффективная аренда ≈ 144 800 в год.'},
 ewalk:{end:1,rent:165000,free:0,ch:1,walk:1,t:'Ты ушёл к альтернативе (BATNA). Иногда это правильно, но здесь сделка была выгоднее BATNA: зона возможного соглашения (ZOPA) существовала.'}};
const nego={id:'nego',title:'Переговоры об аренде в JLT',sub:'Диалог с агентом: якорь, BATNA, ZOPA и торг по нескольким условиям',skills:['Переговоры','Недвижимость','Решения'],
 render(el,ctx){
  const st=ctx.state('nego',()=>({path:['s']}));
  const cur=NEG[st.path[st.path.length-1]];
  const eff=n=>n.rent*(12-n.free)/12;
  el.innerHTML=`<div class="chat">${st.path.map((k,i)=>{const n=NEG[k];return n.end?'':`<div class="msg them"><b>${n.who}</b>${n.say}</div>${n.info&&i===0?`<div class="msg note">${n.info}</div>`:''}${st.ch&&st.ch[i]!==undefined?`<div class="msg me">${n.o[st.ch[i]][0]}</div>`:''}`}).join('')}</div>
  ${cur.end?(()=>{const e=eff(cur);const p=Math.max(0,Math.min(100,(180000-e)/(180000-144800)*100));return scoreBox(p,`Итог: AED ${cur.rent.toLocaleString('ru-RU')} в год, ${cur.ch} чек(а), бесплатных месяцев: ${cur.free}. Эффективная стоимость ≈ ${fmt(e)}. ${cur.t}`)+`<div class="ex2"><b>Термины.</b> <b>Anchoring</b> — первое число задаёт рамку. <b>BATNA</b> — твоя лучшая альтернатива без сделки. <b>ZOPA</b> — диапазон, где сделка выгодна обеим сторонам (здесь между минимумом владельца ~150 000 и твоей BATNA ~165 000). <b>Logrolling</b> — торг по нескольким условиям сразу. В Дубае число чеков — реальный предмет торга: больше чеков = легче cash flow.</div><button class="lnk" id="ng-re">Сыграть заново</button>`})()
  :`<div class="opts2">${cur.o.map((o,i)=>`<button class="opt-b" data-o="${i}">${o[0]}</button>`).join('')}</div>`}`;
  el.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{st.ch=st.ch||[];st.ch[st.path.length-1]=+b.dataset.o;const nx=cur.o[+b.dataset.o][1];st.path.push(nx);const n=NEG[nx];if(n.end)ctx.done('nego',Math.max(0,Math.min(100,(180000-eff(n))/(180000-144800)*100)));ctx.save();this.render(el,ctx)});
  const re=el.querySelector('#ng-re');if(re)re.onclick=()=>{ctx.reset('nego');this.render(el,ctx)};
 }};

/* ===== 6. Кризис в соцсетях ===== */
const CR={
 s:{t:'Пятница, 21:00',x:'В TikTok завирусилось видео: таракан на столе в твоём ресторане «Saffron Lane» (вымышленный) в Business Bay. 200 000 просмотров за 2 часа, комментарии «закройте это место».',o:[['Молчать до утра: к утру забудут',{rep:-25,sales:-30,legal:0},'n1'],['Ответить, что видео фейк, и пригрозить автору судом за клевету',{rep:-35,sales:-35,legal:15},'n2'],['Быстро извиниться публично, закрыть кухню на ночь для проверки, связаться с автором и вернуть деньги',{rep:+10,sales:-10,legal:0},'n3'],['Удалить все комментарии под своими постами',{rep:-20,sales:-20,legal:0},'n1']]},
 n1:{t:'Суббота, 09:00',x:'Видео набрало 1.5 млн просмотров. Его репостнули местные паблики. Звонит инспектор Dubai Municipality.',o:[['Полностью сотрудничать с инспекцией, вызвать pest control, опубликовать честное заявление',{rep:+15,sales:-5,legal:-5},'n4'],['Сказать инспектору, что всё в порядке, и продолжать работу',{rep:-15,sales:-20,legal:20},'n5']]},
 n2:{t:'Суббота, 09:00',x:'Автор видео публикует ответ с чеком из ресторана. Твоя угроза суда вызывает новую волну критики. Юрист предупреждает: публичные обвинения тоже могут создать риски для тебя.',o:[['Удалить угрозу, извиниться и пригласить инспекцию',{rep:+10,sales:0,legal:-10},'n4'],['Продолжать настаивать, что это фейк',{rep:-20,sales:-20,legal:10},'n5']]},
 n3:{t:'Суббота, 09:00',x:'Многие оценили быстрый ответ. Pest control нашёл проблему у входной двери в подсобку. Что дальше?',o:[['Показать в сторис процесс уборки, отчёт pest control и новые правила, пригласить Dubai Municipality',{rep:+20,sales:+5,legal:-5},'n4'],['Публично обвинить поставщика продуктов',{rep:-10,sales:-5,legal:5},'n5'],['Раздать всем скидку 50% на месяц',{rep:+5,sales:+10,legal:0,cost:1},'n4']]},
 n4:{end:1,t:'Ты прошёл через кризис с прозрачностью и ответственностью.'},
 n5:{end:1,t:'Кризис затянулся: попытки скрыть или переложить вину почти всегда усиливают его.'}};
const crisis={id:'crisis',title:'Кризис: вирусное видео',sub:'48 часов, чтобы спасти репутацию ресторана',skills:['PR','Этика','Право ОАЭ'],
 render(el,ctx){
  const st=ctx.state('crisis',()=>({path:['s'],m:{rep:50,sales:100,legal:10},ch:[],cost:0}));
  const cur=CR[st.path[st.path.length-1]];
  const bar=(l,v,max,bad)=>`<div class="mtr"><span>${l}</span><div class="bar"><i style="width:${Math.max(0,Math.min(100,v/max*100))}%;background:${bad?'var(--y1)':'var(--y2)'}"></i></div><b>${Math.round(v)}${l==='Продажи'?'%':''}</b></div>`;
  el.innerHTML=`<div class="grid2"><div>${st.path.map((k,i)=>{const n=CR[k];return n.end?'':`<div class="msg them"><b>${n.t}</b>${n.x}</div>${st.ch[i]!==undefined?`<div class="msg me">${n.o[st.ch[i]][0]}</div>`:''}`}).join('')}
   ${cur.end?'':`<div class="opts2">${cur.o.map((o,i)=>`<button class="opt-b" data-o="${i}">${o[0]}</button>`).join('')}</div>`}</div>
   <div class="panel"><h4>Показатели</h4>${bar('Репутация',st.m.rep,100)}${bar('Продажи',st.m.sales,120)}${bar('Юридический риск',st.m.legal,50,1)}</div></div>
  ${cur.end?(()=>{const p=Math.max(0,Math.min(100,st.m.rep*.6+st.m.sales*.4-st.m.legal*.8-(st.cost?8:0)));return scoreBox(p,cur.t+(st.cost?' Скидка 50% подняла трафик, но съела маржу месяца — это дорогое извинение.':''))+`<div class="ex2"><b>Что работает.</b> Скорость, признание, конкретные действия, прозрачность и сотрудничество с регулятором (Dubai Municipality). <b>Чего избегать в ОАЭ:</b> публичных обвинений и угроз — законы о клевете и киберпреступлениях строгие для всех сторон; удалять критику без ответа. Это кейс по stakeholder management и CSR.</div><button class="lnk" id="cr-re">Заново</button>`})():''}`;
  el.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{const o=cur.o[+b.dataset.o];st.ch[st.path.length-1]=+b.dataset.o;st.m.rep+=o[1].rep;st.m.sales+=o[1].sales;st.m.legal=Math.max(0,st.m.legal+o[1].legal);if(o[1].cost)st.cost=1;st.path.push(o[2]);if(CR[o[2]].end)ctx.done('crisis',Math.max(0,Math.min(100,st.m.rep*.6+st.m.sales*.4-st.m.legal*.8-(st.cost?8:0))));ctx.save();this.render(el,ctx)});
  const re=el.querySelector('#cr-re');if(re)re.onclick=()=>{ctx.reset('crisis');this.render(el,ctx)};
 }};

/* ===== 7. Закупка к Рамадану (задача газетчика) ===== */
const RM={mu:800,sd:200,c:70,p:180,s:40};
const ramadan={id:'ramadan',title:'Закупка подарочных коробок к Рамадану',sub:'Сколько заказать, если спрос неизвестен? Статистика + операции',skills:['Нормальное распределение','Запасы','Риск'],
 render(el,ctx){
  const st=ctx.state('ramadan',()=>({Q:800,cr:'',qs:'',sim:null,done:false}));
  const cr=(RM.p-RM.c)/(RM.p-RM.s),z=invNorm(cr),Qopt=RM.mu+z*RM.sd;
  const profit=(Q,D)=>RM.p*Math.min(Q,D)+RM.s*Math.max(0,Q-D)-RM.c*Q;
  const avg=Q=>{const r=rng(777);let s=0;for(let i=0;i<4000;i++){const D=Math.max(0,RM.mu+gauss(r)*RM.sd);s+=profit(Q,D)}return s/4000};
  el.innerHTML=`<p>Ты продаёшь подарочные коробки с финиками и кофе к Рамадану (вымышленный бренд). Заказ нужно сделать за 2 месяца — дозаказать нельзя. Спрос примерно нормальный: среднее <b>${RM.mu}</b>, стандартное отклонение <b>${RM.sd}</b>. Себестоимость AED ${RM.c}, цена AED ${RM.p}, непроданные коробки после Eid уходят оптовику по AED ${RM.s}.</p>
  <div class="lab2"><div class="panel">
   <label class="ctl"><span>Заказ, коробок</span><input type="range" id="rm-q" min="300" max="1500" step="10" value="${st.Q}"><output>${st.Q}</output></label>
   <button class="btn" id="rm-sim">Прожить 30 сезонов с этим заказом</button>
   ${st.sim?`<p>Средняя прибыль за сезон: <b>${fmt(st.sim.avg)}</b>. Худший сезон: ${fmt(st.sim.min)}, лучший: ${fmt(st.sim.max)}. Распродано полностью в ${st.sim.so} из 30 сезонов.</p>`:''}
   <h4>Посчитай оптимум</h4><p class="hint">Critical ratio = (цена − себестоимость) / (цена − ликвидационная). Оптимальный заказ = μ + z × σ, где z — квантиль нормального распределения для critical ratio.</p>
   <label class="fld">Critical ratio (три знака)<input id="rm-cr" inputmode="decimal" value="${esc(st.cr)}" ${st.done?'disabled':''}></label>
   <label class="fld">Оптимальный заказ, коробок<input id="rm-qs" inputmode="decimal" value="${esc(st.qs)}" ${st.done?'disabled':''}></label>
   ${!st.done?'<button class="btn primary" id="rm-go">Сдать решение</button>':''}
  </div><div class="panel fig" id="rm-fig"></div></div>
  ${st.done?(()=>{const okc=Math.abs(num(st.cr)-cr)<.01,okq=Math.abs(num(st.qs)-Qopt)/Qopt<.03;const eff=avg(st.Q)/avg(Qopt);const p=(okc?30:0)+(okq?40:0)+Math.max(0,Math.min(1,eff))*30;return scoreBox(p,`Critical ratio = ${cr.toFixed(3)} ${okc?'— верно':'(у тебя '+esc(st.cr)+')'}. z ≈ ${z.toFixed(2)}, оптимальный заказ ≈ ${Math.round(Qopt)} ${okq?'— верно':''}. Твой ползунок (${st.Q}) даёт ${Math.round(eff*100)}% от максимальной ожидаемой прибыли. Почему заказывать больше среднего? Потерять продажу стоит AED ${RM.p-RM.c}, а лишняя коробка — только AED ${RM.c-RM.s}.`)+'<button class="lnk" id="rm-re">Заново</button>'})():''}`;
  const fig=el.querySelector('#rm-fig');
  const draw=()=>{const W=fig.clientWidth,H=fig.clientHeight;if(!W)return;const L=50,B=30,T=16,R=12;const xs=[];for(let Q=300;Q<=1500;Q+=25)xs.push([Q,avg(Q)]);const mx=Math.max(...xs.map(a=>a[1])),mn=Math.min(...xs.map(a=>a[1]),0);const px=Q=>L+(Q-300)/1200*(W-L-R),py=v=>T+(1-(v-mn)/(mx-mn))*(H-T-B);
   fig.innerHTML=`<svg viewBox="0 0 ${W} ${H}"><path d="${xs.map((a,i)=>(i?'L':'M')+px(a[0]).toFixed(1)+','+py(a[1]).toFixed(1)).join('')}" class="curve"/>${[400,800,1200].map(Q=>`<text x="${px(Q)}" y="${H-8}" text-anchor="middle" class="axt">${Q}</text>`).join('')}<text x="${L-6}" y="${py(mx)+4}" text-anchor="end" class="axt">${Math.round(mx/1000)}k</text><line x1="${px(st.Q)}" x2="${px(st.Q)}" y1="${T}" y2="${H-B}" class="optl"/><circle cx="${px(st.Q)}" cy="${py(avg(st.Q))}" r="7" class="dotf"/>${st.done?`<circle cx="${px(Qopt)}" cy="${py(avg(Qopt))}" r="6" class="dotp"/><text x="${px(Qopt)+8}" y="${py(avg(Qopt))+16}" class="axt">оптимум</text>`:''}<text x="${W-R}" y="${H-8}" text-anchor="end" class="axt">заказ</text><text x="${L}" y="${T-2}" class="axt">ожидаемая прибыль</text></svg>`};
  new ResizeObserver(draw).observe(fig);
  const qi=el.querySelector('#rm-q');qi.oninput=()=>{st.Q=+qi.value;qi.nextElementSibling.textContent=st.Q;draw()};qi.onchange=()=>ctx.save();
  el.querySelector('#rm-sim').onclick=()=>{const r=rng(Date.now()%1e6);const ps=[];let so=0;for(let i=0;i<30;i++){const D=Math.max(0,Math.round(RM.mu+gauss(r)*RM.sd));if(D>=st.Q)so++;ps.push(profit(st.Q,D))}st.sim={avg:ps.reduce((a,b)=>a+b,0)/30,min:Math.min(...ps),max:Math.max(...ps),so};ctx.save();this.render(el,ctx)};
  const g=el.querySelector('#rm-go');if(g)g.onclick=()=>{st.cr=el.querySelector('#rm-cr').value;st.qs=el.querySelector('#rm-qs').value;st.done=true;const okc=Math.abs(num(st.cr)-cr)<.01,okq=Math.abs(num(st.qs)-Qopt)/Qopt<.03;ctx.done('ramadan',(okc?30:0)+(okq?40:0)+Math.max(0,Math.min(1,avg(st.Q)/avg(Qopt)))*30);this.render(el,ctx)};
  const re=el.querySelector('#rm-re');if(re)re.onclick=()=>{ctx.reset('ramadan');this.render(el,ctx)};
 }};

window.LABS=[pricing,ledger,angel,setup,nego,crisis,ramadan];
window.LABUTIL={invNorm,rng,gauss,fmt,scoreBox,verdict};
})();
