// Dubai Hustle — пошаговая бизнес-симуляция на 24 месяца.
(function(){
const MONTHS=['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'];
const BIZ={
  cafe:{name:'Karak & Coffee',where:'Киоск в Jumeirah Lakes Towers (mainland-лицензия DET)',unit:'чашек',setup:95000,licence:24000,
    price:16,ref:16,cost:4.5,rent:15000,salary:4500,cap:1900,base:5200,el:1.5,mk:.32,mkScale:3000,staff:2,mkt:3000,
    season:[1.2,1.15,1.0,1.0,.9,.75,.62,.62,.85,1.05,1.15,1.25],
    pitch:'Высокая маржа на напитке, но большая аренда и сильная сезонность. Всё решают трафик, скорость и персонал.'},
  shop:{name:'Glow Box',where:'Онлайн-магазин K-beauty косметики, лицензия IFZA (free zone)',unit:'заказов',setup:30000,licence:16000,
    price:140,ref:140,cost:62,rent:3500,salary:7000,cap:650,base:160,el:1.35,mk:1.05,mkScale:4000,staff:1,mkt:8000,
    season:[1.0,1.05,1.2,1.1,.95,.85,.85,.85,.95,1.05,1.4,1.2],
    pitch:'Низкие постоянные затраты, но продажи почти целиком зависят от рекламы. Главное — CAC и повторные покупки.'},
  agency:{name:'Pixel Majlis',where:'Digital-агентство в Dubai Internet City (free zone)',unit:'клиентов',setup:22000,licence:20000,
    price:7000,ref:7000,cost:2400,rent:5500,salary:13000,cap:3,base:5.5,el:1.1,mk:.55,mkScale:5000,staff:2,mkt:4000,
    season:[1.05,1.05,1.0,1.0,.95,.85,.8,.8,1.0,1.1,1.1,1.0],
    pitch:'Мало клиентов, дорогие сотрудники, долгие оплаты от корпораций. Репутация и нетворкинг — твой главный актив.'}
};
const QUAL=[['Эконом',1,-1.5],['Стандарт',1.12,0],['Премиум',1.28,1.8]];
const fmt=n=>(n<0?'−':'')+'AED '+Math.round(Math.abs(n)).toLocaleString('ru-RU');
const rnd=(a,b)=>a+Math.random()*(b-a);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));

function newGame(type){
  const b=BIZ[type];
  return {type,month:0,cash:200000-b.setup,rep:50,equity:100,price:b.price,mkt:b.mkt,staff:b.staff,q:1,delivery:false,
    loan:null,rentAdj:1,salaryAdj:0,ctReg:false,ctFine:false,vat:false,vatWarned:false,receivable:[],mods:[],
    hist:[],last:null,event:null,log:['Ты вложил(а) AED 200 000 накоплений. На запуск ушло '+fmt(b.setup)+' (лицензия, оборудование, депозит за аренду).'],
    yearProfit:0,over:false,mentor:null};
}

const EVENTS=[
 {id:'infl',when:g=>g.month>1,title:'Предложение от инфлюенсера',
  text:'Блогер с 250k подписчиков в Дубае предлагает сторис о тебе за AED 8 000.',
  ch:[{l:'Заплатить, но сначала проверить advertiser permit',f:g=>{g.cash-=8000;g.mods.push({m:g.month+1,k:'dem',v:Math.random()<.65?1.3:1.05});return 'Ты проверил(а) лицензию UAE Media Council. Эффект увидишь в следующем месяце.'},t:'CAC'},
      {l:'Отказаться',f:g=>'Сохранил(а) деньги. Не каждый охват окупается.',t:'CAC'}]},
 {id:'rent',when:g=>g.month>4&&g.type!=='shop',title:'Арендодатель поднимает аренду',
  text:'При продлении Ejari арендодатель хочет +12%. В Дубае индекс аренды RERA ограничивает рост, но не всегда в твою пользу.',
  ch:[{l:'Согласиться',f:g=>{g.rentAdj*=1.12;return 'Аренда выросла на 12%. Постоянные затраты выше → точка безубыточности выше.'},t:'Fixed costs'},
      {l:'Торговаться, ссылаясь на RERA rental index',f:g=>{if(Math.random()<.6){g.rentAdj*=1.04;return 'Сошлись на +4%. Переговоры с данными работают.'}g.rentAdj*=1.12;g.rep-=1;return 'Не вышло, +12% и испорченные отношения.'},t:'Negotiation'}]},
 {id:'angel',when:g=>g.month>3&&g.equity===100,title:'Ангел-инвестор',
  text:'Знакомый из DIFC предлагает AED 150 000 за 20% компании.',
  ch:[{l:'Принять (post-money 750 000)',f:g=>{g.cash+=150000;g.equity=80;return 'Pre-money 600 000 + 150 000 = post-money 750 000. Твоя доля размыта до 80% (dilution).'},t:'Dilution'},
      {l:'Отказаться',f:g=>'Сохраняешь 100%. Но и подушка безопасности меньше.',t:'Equity financing'}]},
 {id:'comp',when:g=>g.month>2,title:'Конкурент рядом',
  text:'Сеть открыла точку/магазин с похожим предложением и демпингует.',
  ch:[{l:'Снизить цену на 10%',f:g=>{g.price=Math.round(g.price*.9*100)/100;return 'Цена ниже → больше спроса, но меньше маржа. Посмотри на contribution margin.'},t:'Price war'},
      {l:'Повысить качество (Премиум)',f:g=>{g.q=2;return 'Уходишь от ценовой войны в дифференциацию. Себестоимость выше, репутация будет расти.'},t:'Differentiation'},
      {l:'Ничего не делать',f:g=>{g.mods.push({m:g.month+1,k:'dem',v:.85},{m:g.month+2,k:'dem',v:.9});return 'Спрос просядет на пару месяцев.'},t:'Competitive advantage'}]},
 {id:'quit',when:g=>g.staff>1,title:'Лучший сотрудник уходит',
  text:'Конкурент предлагает твоему лучшему сотруднику +20% к зарплате.',
  ch:[{l:'Повысить зарплату на 20%',f:g=>{g.salaryAdj+=BIZ[g.type].salary*.2;return 'Удержал(а). Гигиенический фактор по Герцбергу закрыт — теперь дай рост и признание.'},t:'Hygiene factors'},
      {l:'Отпустить',f:g=>{g.staff-=1;g.rep-=3;return 'Минус один человек и немного качества сервиса. Найм займёт время.'},t:'Employee turnover'}]},
 {id:'corp',when:g=>g.month>2&&g.type!=='shop',title:'Корпоративный заказ',
  text:'Компания из DMCC хочет большой заказ на AED 30 000 с оплатой через 90 дней. Себестоимость — AED 12 000 сейчас.',
  ch:[{l:'Взять заказ',f:g=>{g.cash-=12000;g.receivable.push({m:g.month+3,v:30000});g.mods.push({m:g.month,k:'rev',v:30000,c:12000});return 'В P&L прибыль сейчас (accrual), а деньги придут через 3 месяца. Это и есть accounts receivable.'},t:'Accounts receivable'},
      {l:'Отказаться',f:g=>'Без риска для cash flow, но без роста.',t:'Working capital'}]},
 {id:'ct',when:g=>!g.ctReg&&g.month>1,title:'Письмо от FTA',
  text:'Федеральная налоговая служба напоминает: каждая компания в ОАЭ обязана зарегистрироваться на корпоративный налог в срок, даже с нулевой прибылью.',
  ch:[{l:'Зарегистрироваться через EmaraTax',f:g=>{g.ctReg=true;return 'Готово. Штраф за позднюю регистрацию — AED 10 000, ты его избежал(а).'},t:'Corporate tax'},
      {l:'Отложить',f:g=>{g.ctFine=true;return 'Рискованно: штраф может прийти позже.'},t:'Compliance'}]},
 {id:'cash',when:g=>g.cash<40000&&!g.loan,title:'Деньги заканчиваются',
  text:'На счету мало денег. Банк предлагает кредит AED 100 000 под 9% годовых на 24 месяца.',
  ch:[{l:'Взять кредит',f:g=>{takeLoan(g);return 'Кредит выдан. Ежемесячный аннуитет теперь в расходах.'},t:'Debt financing'},
      {l:'Обойтись',f:g=>'Сокращай расходы, следи за runway.',t:'Runway'}]}
];
const SEASONAL=[
 {m:1,title:'Рамадан',text:'Месяц Рамадана: днём продажи падают, но вечером после ифтара и до сухура — пик.',
  ch:[{l:'Ночные часы + наборы к ифтару (AED 5 000)',f:g=>{g.cash-=5000;g.mods.push({m:g.month,k:'dem',v:g.type==='agency'?1.02:1.25});g.rep+=2;return 'Адаптация к культуре = рост. Ramadan Kareem!'},t:'Seasonality'},
      {l:'Работать как обычно',f:g=>{g.mods.push({m:g.month,k:'dem',v:g.type==='agency'?.95:.85});return 'Днём пусто. Культурный контекст — часть стратегии.'},t:'Seasonality'}]},
 {m:5,title:'Начинается жара',text:'Летом туристов меньше, многие уезжают. Подключить доставку через агрегатор (комиссия ~25% с заказов через приложение)?',
  ch:[{l:'Подключить доставку',f:g=>{g.delivery=true;return 'Новый канал (Place). Спрос +20%, но комиссия съедает часть маржи.'},t:'Distribution channel'},
      {l:'Не подключать',f:g=>'Держишь маржу, теряешь объём летом.',t:'Trade-off'}],skip:g=>g.delivery||g.type==='agency'},
 {m:11,title:'Dubai Shopping Festival',text:'Участие в акции DSF стоит AED 6 000: город заполнен туристами и скидками.',
  ch:[{l:'Участвовать',f:g=>{g.cash-=6000;g.mods.push({m:g.month,k:'dem',v:1.2});return 'Больше трафика в пиковый сезон.'},t:'Promotion'},
      {l:'Пропустить',f:g=>'Сезон и так высокий.',t:'Opportunity cost'}]}
];
function takeLoan(g){const r=.09/12,n=24,P=100000;g.loan={bal:P,pay:P*r/(1-Math.pow(1+r,-n)),left:n};g.cash+=P;}

function simulate(g){
  const b=BIZ[g.type],moy=g.month%12,mods=g.mods.filter(x=>x.m===g.month);
  let dem=b.base*b.season[moy]*Math.pow(b.ref/g.price,b.el)*(1+b.mk*Math.log(1+g.mkt/b.mkScale))*(.5+g.rep/100)*rnd(.9,1.1);
  mods.filter(x=>x.k==='dem').forEach(x=>dem*=x.v);
  if(g.delivery)dem*=1.2;
  dem*=1+QUAL[g.q][2]*.02;
  const cap=g.staff*b.cap;
  let sales=Math.min(dem,cap);
  if(b.unit==='клиентов')sales=Math.floor(sales*10)/10;else sales=Math.floor(sales);
  let gross=sales*g.price;
  const extra=mods.filter(x=>x.k==='rev');
  extra.forEach(x=>gross+=x.v);
  const vat=g.vat?gross*5/105:0;
  const rev=gross-vat;
  const cogs=sales*b.cost*QUAL[g.q][1]+extra.reduce((s,x)=>s+x.c,0);
  const comm=g.delivery?gross*.4*.25:0;
  const rent=b.rent*g.rentAdj, wages=g.staff*b.salary+g.salaryAdj, lic=b.licence/12;
  let interest=0,principal=0;
  if(g.loan&&g.loan.left>0){interest=g.loan.bal*.09/12;principal=g.loan.pay-interest;g.loan.bal-=principal;g.loan.left--;}
  const opex=rent+wages+g.mkt+lic+comm;
  const ebit=rev-cogs-opex, pbt=ebit-interest;
  g.yearProfit+=pbt;
  let tax=0,fine=0;
  if(moy===11){tax=Math.max(0,g.yearProfit-375000)*.09;g.yearProfit=0;}
  if(g.ctFine&&!g.ctReg&&g.month>=6){fine=10000;g.ctFine=false;g.ctReg=true;g.log.unshift('FTA выписала штраф AED 10 000 за позднюю регистрацию на корпоративный налог.');}
  let cashIn=0;g.receivable=g.receivable.filter(r=>{if(r.m===g.month){cashIn+=r.v;return false}return true});
  const accrualOnly=extra.reduce((s,x)=>s+x.v,0);
  g.cash+=pbt-tax-fine-principal-accrualOnly+cashIn+extra.reduce((s,x)=>s+x.c,0);
  // репутация
  const unmet=dem>cap?(dem-cap)/dem:0;
  g.rep=clamp(g.rep+QUAL[g.q][2]-unmet*12+(g.price>b.ref*1.3?-1.5:0)+(g.mkt>b.mkScale*2?.5:0)+rnd(-1,1),5,100);
  // VAT
  const last12=g.hist.slice(-11).reduce((s,h)=>s+h.gross,0)+gross;
  if(!g.vat&&last12>375000){g.vat=true;g.log.unshift('Оборот за 12 месяцев превысил AED 375 000 — регистрация по VAT обязательна. С этого момента 5% выручки уходит государству.');}
  const r={m:g.month,dem,sales,cap,gross,vat,rev,cogs,gp:rev-cogs,rent,wages,mkt:g.mkt,lic,comm,ebit,interest,pbt,tax,fine,cash:g.cash,unmet,cashIn};
  g.hist.push(r);g.last=r;
  g.mods=g.mods.filter(x=>x.m>g.month);
  return r;
}

function pickEvent(g){
  const s=SEASONAL.find(e=>e.m===g.month%12&&!(e.skip&&e.skip(g)));
  if(s)return s;
  if(Math.random()<.5){const pool=EVENTS.filter(e=>e.when(g)&&!(g.seen||[]).includes(e.id));if(pool.length){const e=pool[Math.floor(Math.random()*pool.length)];(g.seen=g.seen||[]).push(e.id);return e;}}
  return null;
}

function valuation(g){
  const h=g.hist.slice(-6);const avg=h.length?h.reduce((s,x)=>s+x.pbt,0)/h.length:0;
  const debt=g.loan?g.loan.bal:0;
  return Math.max(0,g.cash-debt+Math.max(0,avg*12*3));
}
function rank(v){return v>2000000?'Магнат Дубая':v>1000000?'Серийный предприниматель':v>500000?'Успешный основатель':v>200000?'Выживший стартапер':'Ценный опыт'}

window.Game={
  render(el,S,save,addXp,pickQ){
    const g=S.game;
    if(!g){el.innerHTML=`<div class="gintro"><h2>Dubai Hustle</h2><p class="lead">24 месяца, AED 200 000 стартового капитала и один шанс. Каждый месяц ты ставишь цену, бюджет рекламы, число сотрудников и качество, а потом смотришь в настоящий P&L. События, налоги ОАЭ, Рамадан, летний спад и инвесторы — как в жизни.</p>
      <div class="bizpick">${Object.entries(BIZ).map(([k,b])=>`<button class="biz" data-biz="${k}"><b>${b.name}</b><span>${b.where}</span><span class="muted">${b.pitch}</span><span class="tag">Запуск ${fmt(b.setup)} · аренда ${fmt(b.rent)}/мес</span></button>`).join('')}</div></div>`;
      el.querySelectorAll('[data-biz]').forEach(x=>x.onclick=()=>{S.game=newGame(x.dataset.biz);save();this.render(el,S,save,addXp,pickQ)});
      return;
    }
    const b=BIZ[g.type],L=g.last;
    if(!g.mentor&&!g.over){g.mentor=pickQ();}
    const mLabel=m=>MONTHS[m%12]+' '+(2027+Math.floor(m/12));
    const done=g.over;
    const val=valuation(g);
    el.innerHTML=`
    <div class="ghead"><div><h2>${b.name}</h2><p class="muted">${b.where}</p></div>
      <button class="ghost" id="g-reset">Новая игра</button></div>
    <div class="kpis">
      <div><span>Месяц</span><b>${done?'Финал':mLabel(g.month)}</b><small>${Math.min(g.month+1,24)} из 24</small></div>
      <div><span>Деньги</span><b class="${g.cash<0?'neg':''}">${fmt(g.cash)}</b><small>${g.loan&&g.loan.left?'кредит '+fmt(g.loan.bal):'без долга'}</small></div>
      <div><span>Репутация</span><b>${Math.round(g.rep)}</b><small><i class="meter"><i style="width:${g.rep}%"></i></i></small></div>
      <div><span>Твоя доля</span><b>${g.equity}%</b><small>оценка ${fmt(val)}</small></div>
    </div>
    <div class="gfig fig" id="g-chart"></div>
    ${done?`<div class="card final"><h3>${g.cash<0?'Компания закрылась':'Итог: '+rank(val*g.equity/100)}</h3><p>${g.cash<0?'Деньги закончились на '+g.hist.length+'-м месяце. Это самая частая причина смерти стартапов — не отсутствие прибыли, а кончившийся cash. Посмотри график: где можно было сократить burn rate?':'Оценка бизнеса (деньги − долг + 3× годовая прибыль) — '+fmt(val)+'. Твоя доля '+g.equity+'% стоит '+fmt(val*g.equity/100)+'.'}</p><button class="primary" id="g-again">Сыграть ещё</button></div>`:
    g.event?`<div class="card event"><h3>${g.event.title}</h3><p>${g.event.text}</p><div class="row">${g.event.ch.map((c,i)=>`<button class="primary" data-ch="${i}">${c.l}</button>`).join('')}</div></div>`:
    `<div class="gcontrols card">
      <h3>Решения на ${mLabel(g.month)}</h3>
      <label class="ctl"><span>Цена за единицу</span><input type="range" id="g-price" min="${b.ref*.5}" max="${b.ref*1.8}" step="${b.ref>1000?100:b.ref>50?5:.5}" value="${g.price}"><output>${fmt(g.price)}</output></label>
      <label class="ctl"><span>Маркетинг в месяц</span><input type="range" id="g-mkt" min="0" max="${b.mkScale*8}" step="500" value="${g.mkt}"><output>${fmt(g.mkt)}</output></label>
      <div class="ctl"><span>Сотрудники</span><div class="step"><button id="g-sm" aria-label="Меньше">−</button><b>${g.staff}</b><button id="g-sp" aria-label="Больше">+</button></div><output>мощность ${Math.round(g.staff*b.cap)} ${b.unit}</output></div>
      <div class="ctl"><span>Качество</span><div class="seg">${QUAL.map((q,i)=>`<button data-q="${i}" class="${g.q===i?'on':''}">${q[0]}</button>`).join('')}</div><output>себест. ${fmt(b.cost*QUAL[g.q][1])}</output></div>
      <p class="hint">Безубыточность при этих настройках ≈ <b id="g-be"></b> ${b.unit} в месяц. ${g.delivery?'Доставка подключена.':''} ${g.vat?'Ты плательщик VAT.':''}</p>
      <div class="row"><button class="primary big" id="g-go">Закрыть месяц →</button>${!g.loan?'<button class="ghost" id="g-loan">Взять кредит AED 100 000</button>':''}</div>
    </div>`}
    <div class="ggrid">
      ${L?`<div class="card"><h3>P&L за ${mLabel(L.m)}</h3><table class="pl">
        <tr><td>Спрос / продано</td><td>${Math.round(L.dem)} / ${L.sales} ${b.unit}${L.unmet>0?' <em class="neg">(упущено '+Math.round(L.unmet*100)+'%)</em>':''}</td></tr>
        <tr><td title="Выручка с VAT">Gross sales</td><td>${fmt(L.gross)}</td></tr>
        ${L.vat?`<tr><td>VAT 5% к уплате</td><td class="neg">${fmt(-L.vat)}</td></tr>`:''}
        <tr><td><b>Revenue</b></td><td><b>${fmt(L.rev)}</b></td></tr>
        <tr><td>COGS</td><td class="neg">${fmt(-L.cogs)}</td></tr>
        <tr><td><b>Gross profit</b> <small>маржа ${L.rev?Math.round(L.gp/L.rev*100):0}%</small></td><td><b>${fmt(L.gp)}</b></td></tr>
        <tr><td>Аренда</td><td class="neg">${fmt(-L.rent)}</td></tr>
        <tr><td>Зарплаты</td><td class="neg">${fmt(-L.wages)}</td></tr>
        <tr><td>Маркетинг</td><td class="neg">${fmt(-L.mkt)}</td></tr>
        <tr><td>Лицензия (1/12)</td><td class="neg">${fmt(-L.lic)}</td></tr>
        ${L.comm?`<tr><td>Комиссия доставки</td><td class="neg">${fmt(-L.comm)}</td></tr>`:''}
        <tr><td><b>EBIT</b></td><td><b class="${L.ebit<0?'neg':'pos'}">${fmt(L.ebit)}</b></td></tr>
        ${L.interest?`<tr><td>Проценты по кредиту</td><td class="neg">${fmt(-L.interest)}</td></tr>`:''}
        <tr><td><b>Прибыль до налога</b></td><td><b class="${L.pbt<0?'neg':'pos'}">${fmt(L.pbt)}</b></td></tr>
        ${L.tax?`<tr><td>Corporate tax 9%</td><td class="neg">${fmt(-L.tax)}</td></tr>`:''}
        ${L.cashIn?`<tr><td>Оплата дебиторки</td><td class="pos">${fmt(L.cashIn)}</td></tr>`:''}
      </table></div>`:`<div class="card"><h3>Как играть</h3><ul><li>Цена влияет на спрос через эластичность.</li><li>Реклама даёт убывающую отдачу: удвоение бюджета не удваивает продажи.</li><li>Если спрос больше мощности, клиенты уходят и падает репутация.</li><li>Деньги ≠ прибыль: следи за кредитом, дебиторкой и налогами.</li><li>Цель — дожить до конца 24 месяцев с максимальной оценкой.</li></ul></div>`}
      <div class="card">${g.mentor&&!done?`<h3>Вопрос ментора</h3><p>${g.mentor.q}</p><div class="opts">${g.mentor.a.map((a,i)=>`<button data-mq="${i}">${a}</button>`).join('')}</div><p class="muted small">Верный ответ: +3 репутации и +10 XP.</p>`:''}
        <h3>Журнал</h3><ul class="log">${g.log.slice(0,8).map(x=>`<li>${x}</li>`).join('')}</ul></div>
    </div>`;
    const re=()=>{save();this.render(el,S,save,addXp,pickQ)};
    const fig=el.querySelector('#g-chart');
    const draw=()=>{const W=fig.clientWidth,H=fig.clientHeight;if(!W)return;const pts=[{cash:200000-b.setup},...g.hist];const pad={l:W<520?8:64,r:16,t:20,b:28};
      const max=Math.max(250000,...pts.map(p=>p.cash)),min=Math.min(0,...pts.map(p=>p.cash));
      const x=i=>pad.l+(W-pad.l-pad.r)*i/24,y=v=>pad.t+(H-pad.t-pad.b)*(1-(v-min)/(max-min));
      const line=pts.map((p,i)=>`${i?'L':'M'}${x(i).toFixed(1)},${y(p.cash).toFixed(1)}`).join('');
      const area=line+`L${x(pts.length-1)},${y(min)}L${x(0)},${y(min)}Z`;
      const ticks=[min,0,max/2,max].filter((v,i,a)=>a.indexOf(v)===i);
      fig.innerHTML=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Деньги на счету по месяцам">
        ${W>=520?ticks.map(t=>`<line x1="${pad.l}" x2="${W-pad.r}" y1="${y(t)}" y2="${y(t)}" class="grid"/><text x="${pad.l-8}" y="${y(t)+4}" text-anchor="end" class="ax">${Math.round(t/1000)}k</text>`).join(''):''}
        <line x1="${pad.l}" x2="${W-pad.r}" y1="${y(0)}" y2="${y(0)}" class="zero"/>
        <path d="${area}" class="area"/><path d="${line}" class="ln"/>
        ${[0,6,12,18,24].map(i=>`<text x="${x(i)}" y="${H-8}" text-anchor="${i===0?'start':i===24?'end':'middle'}" class="ax">${i?'мес '+i:'старт'}</text>`).join('')}
        <circle cx="${x(pts.length-1)}" cy="${y(pts[pts.length-1].cash)}" r="5" class="dot"/>
        <text x="${Math.min(x(pts.length-1)+8,W-90)}" y="${y(pts[pts.length-1].cash)-10}" class="lbl">${Math.round(pts[pts.length-1].cash/1000)}k AED</text></svg>`;};
    const ro=new ResizeObserver(draw);ro.observe(fig);
    const q=id=>el.querySelector(id);
    if(q('#g-reset'))q('#g-reset').onclick=()=>{if(q('#g-reset').dataset.sure){S.game=null;re()}else{q('#g-reset').dataset.sure=1;q('#g-reset').textContent='Точно? Нажми ещё раз'}};
    if(q('#g-again'))q('#g-again').onclick=()=>{S.game=null;re()};
    el.querySelectorAll('[data-ch]').forEach(x=>x.onclick=()=>{const c=g.event.ch[+x.dataset.ch];const msg=c.f(g);g.log.unshift('<b>'+g.event.title+':</b> '+msg+' <span class="term">'+c.t+'</span>');g.event=null;g.rep=clamp(g.rep,5,100);re()});
    el.querySelectorAll('[data-mq]').forEach(x=>x.onclick=()=>{const ok=+x.dataset.mq===g.mentor.c;g.log.unshift((ok?'Ментор доволен: ':'Ментор поправил: ')+g.mentor.why);if(ok){g.rep=clamp(g.rep+3,5,100);addXp(10)}g.mentor=null;re()});
    const be=()=>{const o=q('#g-be');if(!o)return;const vc=b.cost*QUAL[g.q][1]+(g.delivery?g.price*.1:0);const fixed=b.rent*g.rentAdj+g.staff*b.salary+g.salaryAdj+g.mkt+b.licence/12;const cm=g.price*(g.vat?100/105:1)-vc;o.textContent=cm>0?Math.ceil(fixed/cm).toLocaleString('ru-RU'):'∞ (цена ниже себестоимости)';};
    be();
    const bind=(id,k)=>{const i=q(id);if(!i)return;i.oninput=()=>{g[k]=+i.value;i.nextElementSibling.textContent=fmt(g[k]);be()};i.onchange=save};
    bind('#g-price','price');bind('#g-mkt','mkt');
    if(q('#g-sm'))q('#g-sm').onclick=()=>{if(g.staff>1){g.staff--;re()}};
    if(q('#g-sp'))q('#g-sp').onclick=()=>{if(g.staff<12){g.staff++;re()}};
    el.querySelectorAll('[data-q]').forEach(x=>x.onclick=()=>{g.q=+x.dataset.q;re()});
    if(q('#g-loan'))q('#g-loan').onclick=()=>{takeLoan(g);g.log.unshift('Взят кредит AED 100 000 под 9% на 24 месяца. Платёж '+fmt(g.loan.pay)+' в месяц. <span class="term">Debt financing</span>');re()};
    if(q('#g-go'))q('#g-go').onclick=()=>{
      const r=simulate(g);addXp(5);
      g.log.unshift(mLabel(r.m)+': продано '+r.sales+' '+b.unit+', прибыль до налога '+fmt(r.pbt)+'.');
      g.month++;
      if(g.cash<0||g.month>=24){g.over=true;addXp(g.cash<0?10:50)}
      else{g.event=pickEvent(g);g.mentor=pickQ();}
      re();
    };
  }
};
})();
