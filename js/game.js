// Dubai Tycoon — бизнес-симулятор в реальном времени: точки на карте, покупатели, сезоны, налоги, конкуренты, события и миссии.
// Все компании в игре вымышленные. Экономика упрощена, но налоги, сезонность и регуляторы — как в Дубае.
(function(){
const fmt=n=>(n<0?'−':'')+'AED '+Math.round(Math.abs(n)).toLocaleString('ru-RU');
const fk=n=>{const a=Math.abs(n),s=n<0?'−':'';return s+(a>=1e6?(a/1e6).toFixed(a>=1e7?1:2)+'M':a>=1e4?Math.round(a/1e3)+'k':Math.round(a).toLocaleString('ru-RU'))};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const R=Math.random;
const MON=['янв','фев','мар','апр','май','июн','июл','авг','сен','окт','ноя','дек'];
const MDAYS=[31,28,31,30,31,30,31,31,30,31,30,31];
const SEASON=[1.15,1.15,1.1,1.0,.9,.72,.62,.66,.88,1.08,1.18,1.25];

const D={
 deira:{n:'Deira',x:505,y:92,tr:1.0,rent:.7,f:{kiosk:1.15,cafe:.9,kitchen:1.05,gym:.8,shop:1}},
 difc:{n:'DIFC',x:430,y:142,tr:.9,rent:1.8,f:{kiosk:1.25,cafe:1.5,kitchen:.9,gym:1.3,shop:1}},
 dt:{n:'Downtown',x:392,y:184,tr:1.45,rent:1.6,f:{kiosk:1.3,cafe:1.35,kitchen:1,gym:1.1,shop:1}},
 alq:{n:'Al Quoz',x:318,y:236,tr:.55,rent:.5,f:{kiosk:.55,cafe:.75,kitchen:1.35,gym:.8,shop:1.2}},
 kp:{n:'Knowledge Park',x:252,y:196,tr:.85,rent:.8,f:{kiosk:1.45,cafe:1.15,kitchen:1,gym:1.05,shop:1}},
 marina:{n:'Marina',x:132,y:226,tr:1.3,rent:1.4,f:{kiosk:1.1,cafe:1.3,kitchen:1,gym:1.45,shop:1}},
 jlt:{n:'JLT',x:176,y:268,tr:1.0,rent:1.0,f:{kiosk:1.2,cafe:1.1,kitchen:1.05,gym:1.15,shop:1}},
 jvc:{n:'JVC',x:250,y:312,tr:.8,rent:.7,f:{kiosk:.85,cafe:.95,kitchen:1.25,gym:1.05,shop:1}}};
const T={
 kiosk:{n:'Кофе-киоск',s:'Кофе',open:35000,rent:60000,p:16,c:5,cap:110,base:70,e:1.7,col:'#f2a900'},
 shop:{n:'Онлайн-магазин',s:'Шоп',open:60000,rent:40000,p:140,c:70,cap:45,base:26,e:1.8,col:'#8b5cf6',online:1},
 cafe:{n:'Кафе',s:'Кафе',open:180000,rent:200000,p:42,c:13,cap:55,base:80,e:1.5,col:'#e0412f'},
 kitchen:{n:'Облачная кухня',s:'Кухня',open:110000,rent:70000,p:52,c:20,cap:80,base:95,e:1.6,col:'#16a34a',deliv:1},
 gym:{n:'Фитнес-студия',s:'Фитнес',open:450000,rent:320000,p:70,c:6,cap:70,base:95,e:1.3,col:'#2563eb'}};
const MKT=[[0,0],[3000,.15],[8000,.3],[15000,.42]];
const SAL=4500;
const UP={
 loyalty:{n:'Программа лояльности',c:40000,d:'+8% к спросу во всех точках. Повторные покупатели дешевле новых.'},
 training:{n:'Академия бариста',c:60000,d:'Рейтинг всех точек растёт выше: +0.3 к потолку.'},
 supply:{n:'Прямой импорт через Jebel Ali',c:150000,d:'Себестоимость −15%: убираешь посредника.'},
 analytics:{n:'Дашборд аналитики',c:80000,d:'Показывает спрос против мощности и включает «автоштат».'},
 app:{n:'Своё приложение доставки',c:250000,d:'Комиссия на облачных кухнях 8% вместо 25%.'},
 brand:{n:'Бренд-кампания',c:300000,d:'+12% к спросу везде.',lock:'m7'}};
const PROP=[{id:'jvc',n:'Студия в JVC',v:850000,r:65000},{id:'mar',n:'Квартира в Marina',v:1600000,r:105000},{id:'dt',n:'Апартаменты в Downtown',v:2600000,r:160000}];
const MISS=[
 {id:'m1',t:'Открой первую точку',ok:g=>g.v.length>=1,rw:5000,un:'Совет: начни с киоска у Knowledge Park или в Downtown.'},
 {id:'m2',t:'Выручка за всё время AED 100 000',ok:g=>g.st.rev>=100000,rw:10000,un:'Открыто: Кафе.',u:['cafe']},
 {id:'m3',t:'Рейтинг 4.4+ в любой точке',ok:g=>g.v.some(v=>v.r>=4.4),rw:15000,un:'Открыто: Облачная кухня и улучшения.',u:['kitchen','up']},
 {id:'m4',t:'3 точки одновременно',ok:g=>g.v.length>=3,rw:20000,un:'Открыто: банковские кредиты.',u:['loan']},
 {id:'m5',t:'Пережить лето (июнь–август) без минуса на счёте',ok:g=>g.flags.summer,rw:50000,un:'Лето в Дубае убивает слабые бизнесы. Ты выжил.'},
 {id:'m6',t:'Капитал AED 1 000 000',ok:g=>nw(g)>=1e6,rw:0,un:'Открыто: Фитнес-студии и недвижимость.',u:['gym','prop']},
 {id:'m7',t:'8 точек в 5 разных районах',ok:g=>g.v.length>=8&&new Set(g.v.map(v=>v.d)).size>=5,rw:100000,un:'Открыто: Бренд-кампания.',u:['brand']},
 {id:'m8',t:'Капитал AED 5 000 000',ok:g=>nw(g)>=5e6,rw:0,un:'Ты в высшей лиге.'},
 {id:'m9',t:'Капитал AED 10 000 000 — стань магнатом',ok:g=>nw(g)>=1e7,rw:0,un:'Победа!'}];
const ACH=[['debtfree','Без долгов','Достигни AED 1 млн капитала без кредитов',g=>nw(g)>=1e6&&!g.loans.length&&!g.everLoan],['empire','Империя','15 точек одновременно',g=>g.v.length>=15],['landlord','Рантье','3 объекта недвижимости',g=>g.prop.length>=3],['star','Звезда отзывов','Рейтинг 4.8 в точке',g=>g.v.some(v=>v.r>=4.8)],['peak','Зимний пик','AED 1 млн выручки за 30 дней',g=>g.hist.slice(-30).reduce((s,h)=>s+h[0],0)>=1e6],['clean','Чистая репутация','Пройти 3 события, выбирая честный путь',g=>g.flags.honest>=3]];

function newGame(){return{day:0,cash:80000,v:[],rivals:[],up:{},prop:[],loans:[],un:{kiosk:1,shop:1},miss:0,ach:{},flags:{honest:0},mods:[],st:{rev:0,prof:0},hist:[],yr:{rev:0,prof:0},rev365:[],vat:0,vatDue:0,ctPaid:0,idx:1,news:['Добро пожаловать в Дубай. У тебя AED 80 000. Кликни на район на карте и открой первую точку.'],ev:null,spd:1,next:12,eq:0,over:0,id:1}}
function date(g){let d=g.day%365,m=0;while(d>=MDAYS[m]){d-=MDAYS[m];m++}return{d:d+1,m,y:2027+Math.floor(g.day/365)}}
function venueVal(v){return T[v.t].open*.6}
function nw(g){return g.cash+g.v.reduce((s,v)=>s+venueVal(v),0)+g.prop.reduce((s,p)=>s+PROP.find(x=>x.id===p.id).v*g.idx,0)-g.loans.reduce((s,l)=>s+l.bal,0)}
function modVal(g,k){return g.mods.filter(m=>m.k===k).reduce((s,m)=>s*m.v,1)}
function compute(g,v){
 const t=T[v.t],d=D[v.d],{m}=date(g);
 const fit=t.online?1:d.f[v.t]*d.tr;
 const price=t.p*v.pm;
 const rivals=g.rivals.filter(r=>r.d===v.d&&r.t===v.t).length;
 let appeal=(.55+.45*v.r/5)*(1+MKT[v.mk][1])*(g.up.loyalty?1.08:1)*(g.up.brand?1.12:1)*Math.pow(.82,rivals)*modVal(g,'dem')*modVal(g,'v'+v.id);
 if(t.online)appeal*=(1+MKT[v.mk][1]*1.6);
 const dem=t.base*fit*SEASON[m]*Math.pow(v.pm,-t.e)*appeal*(.92+R()*.16);
 const cap=t.cap*v.s*(v.closed>0?0:1);
 const sold=Math.min(dem,cap);
 const rev=sold*price,cogs=sold*t.c*(g.up.supply?.85:1);
 const comm=t.deliv?rev*(g.up.app?.08:modVal(g,'comm')>1?.3:.25):0;
 const fixed=t.rent*(t.online?1:d.rent)/365*modVal(g,'rent'+v.id)+v.s*SAL*12/365*modVal(g,'sal')+MKT[v.mk][0]*12/365;
 return{dem,cap,sold,rev,cost:cogs+comm+fixed,prof:rev-cogs-comm-fixed,price}}
function tick(g){
 g.day++;const{d,m}=date(g);let rev=0,prof=0;
 g.v.forEach(v=>{
  if(g.up.analytics&&v.auto){const t=T[v.t];v.s=clamp(Math.ceil(compute(g,{...v,s:20}).dem*1.05/t.cap),1,12)}
  const c=compute(g,v);v.last=c;rev+=c.rev;prof+=c.prof;v.tot=(v.tot||0)+c.prof;
  const over=c.dem>c.cap*1.08?Math.min(1.4,(c.dem/c.cap-1)*2):0;
  const room=c.cap>=c.dem*1.3?.5:c.cap>=c.dem?.25:0;const target=clamp(3.7+room+(g.up.training?.3:0)+(v.pm<.9?.25:0)-(v.pm>1.3?(v.pm-1.3)*1.5:0)-over+(v.boost||0),1,4.95);
  v.r+=(target-v.r)*.04;if(v.closed>0)v.closed--;
 });
 // недвижимость
 g.idx*=1+(.00018+(R()-.5)*.006);
 g.prop.forEach(p=>{const x=PROP.find(z=>z.id===p.id);const r=x.r/365*(1-.15);rev+=r;prof+=r});
 // HQ и кредиты
 const hq=Math.max(0,g.v.length-2)*8000*12/365;prof-=hq;
 if(d===1)g.loans.forEach(l=>{g.cash-=l.pay;l.bal=Math.max(0,l.bal*(1+.09/12)-l.pay);l.left--});
 g.loans=g.loans.filter(l=>l.left>0&&l.bal>1);
 // инвестор забирает долю прибыли
 const share=g.eq>0&&prof>0?prof*g.eq:0;prof-=share;
 // VAT: цены включают VAT, после регистрации отдаём 5/105 выручки минус входной VAT
 g.rev365.push(rev);if(g.rev365.length>365)g.rev365.shift();
 if(g.vat){const vt=g.v.reduce((s,v)=>s+(v.last?v.last.rev*5/105-v.last.sold*T[v.t].c*.05:0),0);g.vatDue+=vt;prof-=vt}
 g.cash+=prof;g.st.rev+=rev;g.st.prof+=prof;g.yr.rev+=rev;g.yr.prof+=prof;
 g.hist.push([Math.round(rev),Math.round(prof)]);if(g.hist.length>120)g.hist.shift();
 g.mods=g.mods.filter(x=>--x.d>0);
 if(d===28&&[2,5,8,11].includes(m)&&g.vatDue>0){g.news.unshift(`Квартальная декларация VAT: перечислено ${fmt(g.vatDue)} в FTA.`);g.vatDue=0}
 if(!g.vat&&!g.vatAsk&&g.rev365.reduce((a,b)=>a+b,0)>375000){g.vatAsk=1;g.ev=EVS.find(e=>e.id==='vat')}
 if(m===11&&d===31){const ct=Math.max(0,g.yr.prof-375000)*.09;g.cash-=ct;g.news.unshift(`Год закрыт. Прибыль ${fmt(g.yr.prof)}, корпоративный налог 9% сверх AED 375 000: ${fmt(ct)}.`);g.yr={rev:0,prof:0}}
 if(m===5&&d===1)g.flags.sumStart=1;
 if(g.flags.sumStart&&g.cash<0)g.flags.sumFail=1;
 if(m===8&&d===1&&g.flags.sumStart&&!g.flags.sumFail&&g.v.length)g.flags.summer=1;
 if(m===5&&d===1)g.news.unshift('Июнь: жара, жители разъезжаются. Спрос в офлайне падает до −40% — готовь cash flow.');
 if(m===9&&d===1)g.news.unshift('Октябрь: начало высокого сезона. Спрос растёт, GITEX и туристы.');
 // конкуренты
 if(g.v.length>=2&&R()<.006+g.v.length*.0015){const v=g.v[Math.floor(R()*g.v.length)];if(!T[v.t].online&&g.rivals.filter(r=>r.d===v.d&&r.t===v.t).length<2){g.rivals.push({d:v.d,t:v.t,id:g.id++});g.news.unshift(`Sandstone Group открыла ${T[v.t].n.toLowerCase()} в районе ${D[v.d].n}. Спрос на твою точку там упадёт.`)}}
 // события
 if(!g.ev&&--g.next<=0){const pool=EVS.filter(e=>!e.auto&&(!e.need||e.need(g)));g.ev=pool[Math.floor(R()*pool.length)];g.next=14+Math.floor(R()*14)}
 // миссии и достижения
 while(g.miss<MISS.length&&MISS[g.miss].ok(g)){const ms=MISS[g.miss];g.cash+=ms.rw;(ms.u||[]).forEach(u=>g.un[u]=1);g.news.unshift(`Миссия выполнена: ${ms.t}. ${ms.rw?'Награда '+fmt(ms.rw)+'. ':''}${ms.un}`);g.flash=ms.t;g.miss++}
 ACH.forEach(a=>{if(!g.ach[a[0]]&&a[3](g)){g.ach[a[0]]=1;g.news.unshift('Достижение: '+a[1])}});
 if(g.cash<-50000)g.over=1;
 g.news=g.news.slice(0,30);
 return{rev,prof}}

// ===== события =====
const pickV=(g,f)=>{const a=g.v.filter(f||(()=>1));return a[Math.floor(R()*a.length)]};
const EVS=[
 {id:'vat',auto:1,t:'Порог VAT превышен',x:g=>`Твоя выручка за 12 месяцев больше AED 375 000. В ОАЭ регистрация в FTA обязательна в течение 30 дней. Цены в меню включают VAT, значит 5/105 выручки нужно будет отдавать государству.`,o:[['Зарегистрироваться в FTA',g=>{g.vat=1;g.flags.honest++;return'Зарегистрирован. С этого дня 4.76% выручки уходит в VAT (за вычетом VAT на закупки). Декларации — раз в квартал.'}],['Подождать пару месяцев',g=>{g.vat=1;g.cash-=20000;return'FTA обнаружила просрочку: штраф AED 20 000, и регистрация всё равно обязательна. Урок: налоговые сроки в ОАЭ строгие.'}]]},
 {id:'infl',t:'Блогер предлагает обзор',x:g=>`Фуд-блогер с 800 000 подписчиков предлагает обзор твоей точки за AED 15 000.`,need:g=>g.v.some(v=>!T[v.t].online),o:[['Заплатить AED 15 000',g=>{const v=pickV(g,v=>!T[v.t].online);g.cash-=15000;g.mods.push({k:'v'+v.id,v:1.35,d:14});return`Обзор вышел. «${T[v.t].n}» в ${D[v.d].n}: спрос +35% на 2 недели. Проверь, хватит ли персонала — очереди портят рейтинг.`}],['Предложить бартер: ужин и коллаборацию',g=>{if(R()<.5){const v=pickV(g,v=>!T[v.t].online);g.mods.push({k:'v'+v.id,v:1.2,d:10});return'Блогер согласился. Эффект меньше, но бесплатно: +20% на 10 дней.'}return'Блогер отказался. Ничего не изменилось.'}],['Отказаться',g=>'Сэкономил деньги. Не каждая реклама окупается.']]},
 {id:'insp',t:'Инспекция Dubai Municipality',x:g=>`Инспектор нашёл нарушения в хранении продуктов на одной из точек.`,need:g=>g.v.some(v=>!T[v.t].online&&v.t!=='gym'),o:[['Исправить всё сразу: AED 20 000',g=>{g.cash-=20000;g.flags.honest++;return'Нарушения устранены, повторная проверка пройдена. Рейтинг не пострадал.'}],['Сделать минимум и надеяться',g=>{if(R()<.6){const v=pickV(g,v=>!T[v.t].online&&v.t!=='gym');g.cash-=50000;v.closed=5;v.r-=.4;return`Повторная проверка: штраф AED 50 000 и закрытие точки в ${D[v.d].n} на 5 дней.`}return'Повезло — повторной проверки не было. Но в следующий раз риск тот же.'}]]},
 {id:'rent',t:'Владелец поднимает аренду',x:g=>`Владелец помещения хочет +20% к аренде при продлении договора.`,need:g=>g.v.some(v=>!T[v.t].online),o:[['Согласиться',g=>{const v=pickV(g,v=>!T[v.t].online);g.mods.push({k:'rent'+v.id,v:1.2,d:9999});return'Аренда этой точки выросла на 20%.'}],['Сослаться на RERA Rental Index',g=>{const v=pickV(g,v=>!T[v.t].online);g.flags.honest++;if(R()<.75){g.mods.push({k:'rent'+v.id,v:1.05,d:9999});return'Калькулятор RERA показал, что ставка близка к рынку. Сошлись на +5%. Знание регуляции = деньги.'}g.mods.push({k:'rent'+v.id,v:1.15,d:9999});return'Ставка действительно была ниже рынка. Договорились на +15%.'}]]},
 {id:'barista',t:'Лучший сотрудник уходит',x:g=>`Твой лучший управляющий получил оффер от Sandstone Group на +30%.`,need:g=>g.v.length>0,o:[['Поднять зарплаты всем на 10%',g=>{g.mods.push({k:'sal',v:1.1,d:9999});g.v.forEach(v=>v.r=Math.min(4.95,v.r+.1));return'Команда осталась и мотивирована. Фонд оплаты труда +10%.'}],['Отпустить',g=>{const v=pickV(g);v.r-=.5;return`Рейтинг точки в ${D[v.d].n} упал на 0.5: новичок не справляется.`}],['Дать долю в прибыли этой точки (5%)',g=>{const v=pickV(g);g.mods.push({k:'v'+v.id,v:1.06,d:9999});return'Сотрудник остался и стал работать как владелец. Спрос точки +6%.'}]]},
 {id:'heat',t:'Аномальная жара',x:g=>`Синоптики обещают +48°C на 10 дней. Люди не выходят на улицу.`,o:[['Запустить ледяное меню и доставку: AED 10 000',g=>{g.cash-=10000;g.mods.push({k:'dem',v:.95,d:10});return'Падение спроса всего −5%.'}],['Ничего не делать',g=>{g.mods.push({k:'dem',v:.75,d:10});return'Спрос −25% на 10 дней.'}]]},
 {id:'gitex',t:'Неделя GITEX',x:g=>`В Дубай съезжаются 180 000 участников технологической выставки. Можно поставить pop-up у Dubai World Trade Centre.`,o:[['Pop-up за AED 25 000',g=>{g.cash-=25000;const r=60000+R()*40000;g.cash+=r;return`Pop-up принёс ${fmt(r)} выручки за неделю. Ивенты в Дубае — отдельный канал продаж.`}],['Пропустить',g=>'Ты пропустил неделю.']]},
 {id:'supplier',t:'Предложение поставщика',x:g=>`Поставщик предлагает: оплатишь закупку на AED 100 000 сразу — скидка 2%. Иначе — оплата через 60 дней без скидки.`,o:[['Платить сразу, взять скидку',g=>{if(g.cash<100000)return'Не хватило денег на счёте — пришлось взять отсрочку.';g.cash+=2000;return'Сэкономил AED 2 000. Эквивалент ~12% годовых — выгодно, если деньги не нужны на рост.'}],['Взять отсрочку',g=>'Сохранил ликвидность. Если деньги нужны на открытие новых точек — это правильный выбор.']]},
 {id:'fake',t:'Атака фальшивых отзывов',x:g=>`За ночь на Google Maps появилось 40 отзывов в одну звезду с новых аккаунтов.`,need:g=>g.v.length>0,o:[['Пожаловаться в Google и спокойно ответить настоящим гостям',g=>{g.flags.honest++;return'Большинство отзывов удалили. Спокойный тон ответа понравился клиентам.'}],['Публично обвинить конкурента',g=>{const v=pickV(g);v.r-=.3;g.cash-=30000;return'Без доказательств это выглядит плохо, а законы ОАЭ о клевете строгие: юристы обошлись в AED 30 000, рейтинг −0.3.'}],['Купить 100 хороших отзывов',g=>{g.v.forEach(v=>v.r=Math.max(1,v.r-.4));return'Платформа заметила накрутку и понизила тебя в выдаче. Все точки −0.4 рейтинга.'}]]},
 {id:'investor',t:'Инвестор хочет войти',x:g=>`Фонд предлагает AED ${fk(Math.max(500000,nw(g)*.6))} за 20% твоей компании.`,need:g=>!g.eq&&nw(g)>300000,o:[['Принять',g=>{const a=Math.max(500000,nw(g)*.6);g.cash+=a;g.eq=.2;return`Получил ${fmt(a)}. Теперь 20% прибыли уходит инвестору. Оценка = ${fmt(a*5)} — post-money valuation.`}],['Отказаться',g=>'Сохранил 100% компании. Растёшь медленнее, но вся прибыль твоя.']]},
 {id:'ramadan',t:'Скоро Рамадан',x:g=>`Днём многие не едят и не пьют, вечером — ифтар и сухур. Как подготовишься?`,o:[['Ифтар-боксы и ночные часы работы: AED 20 000',g=>{g.cash-=20000;g.mods.push({k:'dem',v:1.15,d:30});return'Спрос +15% на месяц. Ты подстроился под ритм города.'}],['Работать как обычно',g=>{g.mods.push({k:'dem',v:.88,d:30});return'Днём пусто, вечером закрыто. Спрос −12% на месяц.'}]]},
 {id:'pricewar',t:'Ценовая война',x:g=>`Sandstone Group снизила цены на 20% в районе, где у тебя точка.`,need:g=>g.rivals.length>0,o:[['Ответить скидкой',g=>{g.v.forEach(v=>{if(g.rivals.some(r=>r.d===v.d))v.pm=Math.max(.6,v.pm*.85)});return'Цены твоих точек в этих районах снижены на 15%. Объём сохранишь, маржа упадёт — проверь P&L.'}],['Вложиться в качество и сервис',g=>{g.cash-=15000;g.v.forEach(v=>{if(g.rivals.some(r=>r.d===v.d))v.boost=.25});return'Дифференциация вместо ценовой войны: рейтинг этих точек будет расти выше.'}],['Выкупить их точку: AED 200 000',g=>{if(g.cash<200000)return'Денег не хватило. Сделка сорвалась.';g.cash-=200000;g.rivals.pop();return'Ты купил точку конкурента и закрыл её. Дорого, но спрос вернулся.'}]]},
 {id:'platform',t:'Агрегатор поднимает комиссию',x:g=>`Платформа доставки поднимает комиссию с 25% до 30%.`,need:g=>g.v.some(v=>v.t==='kitchen')&&!g.up.app,o:[['Принять',g=>{g.mods.push({k:'comm',v:1.2,d:90});return'Комиссия 30% на 90 дней. Подумай о своём приложении.'}],['Перевести часть заказов на свой сайт и WhatsApp',g=>{g.mods.push({k:'dem',v:.95,d:30});return'Часть заказов потеряна (−5% на месяц), но комиссия осталась 25%.'}]]},
 {id:'b2b',t:'Идея сотрудника',x:g=>`Бариста предлагает продавать cold brew в бутылках офисам DIFC по подписке. Нужно AED 50 000 на оборудование.`,o:[['Вложиться',g=>{g.cash-=50000;if(R()<.6){g.mods.push({k:'dem',v:1.1,d:180});return'Сработало: B2B-подписки дали +10% к спросу на полгода. Хорошие идеи часто приходят снизу.'}return'Офисы не заинтересовались. Минус AED 50 000 — так тоже бывает, это цена эксперимента.'}],['Отказать',g=>'Ты сохранил деньги. Сотрудник немного расстроен.']]},
 {id:'expo',t:'Мега-концерт в Coca-Cola Arena',x:g=>`В выходные ожидают 20 000 гостей рядом с Business Bay и Downtown.`,need:g=>g.v.some(v=>v.d==='dt'||v.d==='difc'),o:[['Нанять временный персонал: AED 8 000',g=>{g.cash-=8000;g.mods.push({k:'dem',v:1.25,d:3});g.v.forEach(v=>{if(v.d==='dt'||v.d==='difc')v.s+=2});return'Спрос +25% на 3 дня, точки в Downtown и DIFC получили +2 сотрудника (не забудь потом убрать).'}],['Работать как обычно',g=>{g.mods.push({k:'dem',v:1.25,d:3});return'Спрос +25%, но персонала не хватит — очереди могут уронить рейтинг.'}]]}];

// ===== отрисовка =====
let G,store,el,timer,raf,dots=[],sel=null,tab='map',lastT=0,acc=0,floats=[];
const SPD=[0,1500,700,260];
function save(){store.save({...G,ev:G.ev?G.ev.id:null,_pos:undefined})}
function mapSVG(){
 const venues=G.v.map((v,i)=>{const d=D[v.d],k=G.v.filter(x=>x.d===v.d).indexOf(v),a=k*1.3+.6,rr=30+Math.floor(k/5)*12;return{v,x:T[v.t].online?d.x+Math.cos(a)*rr:d.x+Math.cos(a)*rr,y:d.y+Math.sin(a)*rr}});
 G._pos=venues;
 return `<svg viewBox="0 0 600 380" class="gmap" id="gmap">
 <rect width="600" height="380" class="land"/>
 <path d="M0 0 H600 V0 L600 0 L470 45 L370 80 L240 128 L110 185 L0 240 Z" class="sea"/>
 <path d="M470 45 Q500 70 515 70 Q545 95 560 130" class="creek"/>
 <g class="palm" transform="translate(150 160)"><path d="M0 0 V-34"/>${[-60,-35,-10,15,40,65].map(a=>`<path d="M0 -34 l${Math.round(Math.sin(a*Math.PI/180)*24)} ${Math.round(-Math.cos(a*Math.PI/180)*24)}"/>`).join('')}<path d="M-30 -48 A34 34 0 0 1 30 -48"/></g>
 <path d="M0 300 L130 245 L260 188 L390 140 L480 108 L600 72" class="szr"/>
 <path d="M70 312 L130 270 L180 250 L252 210 L318 200 L392 170 L430 150 L470 118 L505 100 L560 90" class="metro"/>
 ${G.rivals.map((r,i)=>{const d=D[r.d],a=-(i%6)*1.1-.4;return`<rect x="${d.x+Math.cos(a)*26-5}" y="${d.y+Math.sin(a)*26-5}" width="10" height="10" class="rival"/>`}).join('')}
 ${Object.entries(D).map(([k,d])=>`<g class="dist ${sel&&sel.d===k?'on':''}" data-d="${k}" tabindex="0" role="button" aria-label="${d.n}"><circle cx="${d.x}" cy="${d.y}" r="22"/><text x="${d.x}" y="${d.y+34}" text-anchor="middle">${d.n}</text></g>`).join('')}
 ${venues.map(p=>`<g class="ven ${sel&&sel.v===p.v.id?'on':''} ${p.v.closed>0?'closed':''}" data-v="${p.v.id}" role="button" aria-label="${T[p.v.t].n}"><circle cx="${p.x}" cy="${p.y}" r="11" fill="${T[p.v.t].col}"/><text x="${p.x}" y="${p.y+4}" text-anchor="middle">${T[p.v.t].s[0]}</text></g>`).join('')}
 <g id="gdots"></g><g id="gfloat"></g></svg>`}
function topbar(){const{d,m,y}=date(G);const h=G.hist.slice(-30);const p30=h.reduce((s,x)=>s+x[1],0);
 return `<div class="gtop"><div class="gk"><span>Деньги</span><b class="${G.cash<0?'neg':''}" id="g-cash">${fmt(G.cash)}</b></div><div class="gk"><span>Капитал</span><b>${fmt(nw(G))}</b></div><div class="gk"><span>Прибыль 30 дней</span><b class="${p30<0?'neg':'pos'}">${fmt(p30)}</b></div><div class="gk"><span>Дата</span><b>${d} ${MON[m]} ${y}</b></div>
 <div class="gspd" role="group" aria-label="Скорость">${['❚❚','▶','▶▶','▶▶▶'].map((s,i)=>`<button data-spd="${i}" class="${G.spd===i?'on':''}" aria-label="${['Пауза','Скорость 1','Скорость 2','Скорость 3'][i]}">${s}</button>`).join('')}</div></div>`}
function bars(){const h=G.hist.slice(-60);if(!h.length)return'<p class="mut sm">Здесь появится график прибыли по дням.</p>';const mx=Math.max(...h.map(x=>Math.abs(x[1])),1);
 return `<svg viewBox="0 0 240 60" class="gspark">${h.map((x,i)=>{const hh=Math.abs(x[1])/mx*28;return`<rect x="${i*4}" y="${x[1]>=0?30-hh:30}" width="3" height="${Math.max(.5,hh)}" class="${x[1]>=0?'bp':'bn'}"/>`}).join('')}<line x1="0" x2="240" y1="30" y2="30" class="b0"/></svg>`}
function panel(){
 if(G.over)return`<div class="gpanel"><h3>Банкротство</h3><p>Деньги ушли ниже −AED 50 000, банк заблокировал счета. Типичные причины: слишком быстрое расширение, лето без резерва, кредиты на проедание.</p><button class="btn primary" data-act="restart">Начать заново</button></div>`;
 if(G.miss>=MISS.length&&!G.flags.won){G.flags.won=1}
 const tabs=`<div class="gtabs">${[['map','Район'],['co','Компания'],['ms','Миссии'],['news','Новости']].map(t=>`<button data-tab="${t[0]}" class="${tab===t[0]?'on':''}">${t[1]}</button>`).join('')}</div>`;
 let b='';
 if(tab==='map'){
  if(sel&&sel.v){const v=G.v.find(x=>x.id===sel.v);if(!v){sel=null;return panel()}const t=T[v.t],c=v.last||compute(G,v);
   b=`<h3>${t.n} · ${D[v.d].n}</h3><div class="gstat"><div><span>Спрос/день</span><b>${Math.round(c.dem)}</b></div><div><span>Мощность</span><b class="${c.dem>c.cap*1.08?'neg':''}">${Math.round(c.cap)}</b></div><div><span>Выручка/день</span><b>${fk(c.rev)}</b></div><div><span>Прибыль/день</span><b class="${c.prof<0?'neg':'pos'}">${fk(c.prof)}</b></div><div><span>Рейтинг</span><b>${v.r.toFixed(2)} ★</b></div><div><span>Заработала всего</span><b>${fk(v.tot||0)}</b></div></div>
   ${v.closed>0?`<p class="neg">Закрыта ещё ${v.closed} дн.</p>`:''}${c.dem>c.cap*1.08?'<p class="warn">Очереди: спрос больше мощности. Добавь персонал или подними цену — иначе рейтинг падает.</p>':''}
   <label class="ctl"><span>Цена</span><input type="range" min="0.6" max="1.8" step="0.05" value="${v.pm}" data-vp="price"><output>AED ${(t.p*v.pm).toFixed(0)}</output></label>
   <label class="ctl"><span>Персонал</span><input type="range" min="1" max="12" step="1" value="${v.s}" data-vp="staff" ${v.auto?'disabled':''}><output>${v.s} чел.</output></label>
   <label class="ctl"><span>Маркетинг</span><input type="range" min="0" max="3" step="1" value="${v.mk}" data-vp="mk"><output>${MKT[v.mk][0]?fk(MKT[v.mk][0])+'/мес':'нет'}</output></label>
   ${G.up.analytics?`<label class="chk"><input type="checkbox" data-vp="auto" ${v.auto?'checked':''}> Автоштат по спросу</label>`:''}
   <p class="hint">Эластичность спроса ${t.e}: +10% цены ≈ −${Math.round(t.e*10)}% покупателей. Рейтинг растёт, когда мощность с запасом (персонал ≥ спрос × 1.3) и цена ниже рынка; падает от очередей и завышенной цены.</p>
   <div class="row"><button class="lnk" data-act="back">← К району</button><button class="lnk neg" data-act="sell">Продать за ${fk(venueVal(v)*.65)}</button></div>`}
  else if(sel&&sel.d){const d=D[sel.d],mine=G.v.filter(v=>v.d===sel.d),riv=G.rivals.filter(r=>r.d===sel.d);
   b=`<h3>${d.n}</h3><p class="sm mut">Трафик ×${d.tr} · Аренда ×${d.rent}${riv.length?` · Конкурентов: ${riv.length}`:''}</p>
   ${mine.length?`<div class="glist">${mine.map(v=>`<button data-sv="${v.id}"><i style="background:${T[v.t].col}"></i>${T[v.t].n}<span>${v.r.toFixed(1)}★ · ${fk(v.last?v.last.prof:0)}/день</span></button>`).join('')}</div>`:''}
   <h4>Открыть</h4><div class="glist">${Object.entries(T).map(([k,t])=>{const lock=!G.un[k],fit=t.online?1:d.f[k];return`<button data-open="${k}" ${lock||G.cash<t.open?'disabled':''}><i style="background:${t.col}"></i>${t.n}<span>${lock?'закрыто миссией':fmt(t.open)+' · аренда '+fk(t.rent*(t.online?1:d.rent))+'/год · спрос '+(fit>=1.2?'высокий':fit>=.95?'средний':'низкий')}</span></button>`}).join('')}</div>`}
  else b=`<h3>Выбери район</h3><p>Кликни на кружок района на карте. У каждого района свой трафик, аренда и аудитория: студенты у Knowledge Park, офисы в DIFC, жители в Marina, склады в Al Quoz.</p><p class="hint">Сезонность: зимой спрос +25%, летом −40%. Цены включают VAT. В конце года — корпоративный налог 9% сверх AED 375 000.</p>`}
 if(tab==='co'){const h=G.hist.slice(-30),r30=h.reduce((s,x)=>s+x[0],0),p30=h.reduce((s,x)=>s+x[1],0);
  b=`<h3>Компания</h3>${bars()}<div class="gstat"><div><span>Выручка 30 дн.</span><b>${fk(r30)}</b></div><div><span>Прибыль 30 дн.</span><b class="${p30<0?'neg':'pos'}">${fk(p30)}</b></div><div><span>Точек</span><b>${G.v.length}</b></div><div><span>VAT</span><b>${G.vat?'зарег.':'нет'}</b></div><div><span>Расходы HQ</span><b>${fk(Math.max(0,G.v.length-2)*8000)}/мес</b></div><div><span>Доля инвестора</span><b>${Math.round(G.eq*100)}%</b></div></div>
  ${G.un.up?`<h4>Улучшения</h4><div class="glist">${Object.entries(UP).map(([k,u])=>`<button data-up="${k}" ${G.up[k]||G.cash<u.c||(u.lock&&!G.un.brand)?'disabled':''}><b>${u.n}</b><span>${G.up[k]?'куплено':(u.lock&&!G.un.brand?'закрыто миссией · ':'')+fmt(u.c)} — ${u.d}</span></button>`).join('')}</div>`:'<p class="mut sm">Улучшения откроются после миссии 3.</p>'}
  ${G.un.loan?`<h4>Кредиты (9% годовых, 24 месяца)</h4>${G.loans.map(l=>`<p class="sm">Остаток ${fmt(l.bal)}, платёж ${fmt(l.pay)}/мес, ещё ${l.left} мес.</p>`).join('')}<div class="row">${[100000,500000].map(a=>`<button class="btn" data-loan="${a}" ${G.loans.length>=2||(a>100000&&nw(G)<400000)?'disabled':''}>Взять ${fk(a)}</button>`).join('')}</div>`:''}
  ${G.un.prop?`<h4>Недвижимость (индекс рынка ${(G.idx*100).toFixed(0)})</h4><div class="glist">${PROP.map(p=>{const own=G.prop.filter(x=>x.id===p.id).length;return`<button data-buy="${p.id}" ${G.cash<p.v*G.idx*1.06?'disabled':''}><b>${p.n}</b><span>${fmt(p.v*G.idx)} + 6% сборы · аренда ${fk(p.r)}/год${own?' · у тебя '+own:''}</span></button>`}).join('')}</div>${G.prop.length?`<button class="lnk" data-act="sellprop">Продать один объект</button>`:''}`:''}
  <h4>Достижения</h4><div class="gach">${ACH.map(a=>`<span class="${G.ach[a[0]]?'on':''}" title="${a[2]}">${a[1]}</span>`).join('')}</div>
  <button class="lnk neg" data-act="restart">Начать игру заново</button>`}
 if(tab==='ms')b=`<h3>Миссии</h3><ol class="gms">${MISS.map((m,i)=>`<li class="${i<G.miss?'done':i===G.miss?'cur':''}">${m.t}${m.rw&&i>=G.miss?` <small>+${fk(m.rw)}</small>`:''}</li>`).join('')}</ol>${G.flags.won?'<p class="pos"><b>Ты стал дубайским магнатом.</b> Играй дальше или начни заново с другой стратегией.</p>':''}`;
 if(tab==='news')b=`<h3>Новости</h3><ul class="gnews">${G.news.map(n=>`<li>${n}</li>`).join('')}</ul>`;
 return `<div class="gpanel">${tabs}${b}</div>`}
function evModal(){if(!G.ev)return'';const e=G.ev;return `<div class="gev" role="dialog" aria-modal="true" aria-label="${e.t}"><div class="gevb"><span class="tag">Событие</span><h3>${e.t}</h3><p>${e.x(G)}</p>${G.evRes?`<p class="evres">${G.evRes}</p><button class="btn primary" data-act="evok">Продолжить</button>`:`<div class="opts2">${e.o.map((o,i)=>`<button class="opt-b" data-ev="${i}">${o[0]}</button>`).join('')}</div>`}</div></div>`}
let down=false;
function render(full){
 if(!el.isConnected){stop();return}
 if(full||!el.querySelector('#g-top')){el.innerHTML=`<div class="game"><div id="g-top"></div><div class="gbody"><div class="gmapw"><div id="g-map"></div><div class="gtick" aria-live="polite"></div></div><div id="g-pan"></div></div><div id="g-ev"></div><div id="g-fl"></div></div>`;full=1}
 el.querySelector('#g-top').innerHTML=topbar();
 if(!down)el.querySelector('#g-map').innerHTML=mapSVG();
 el.querySelector('.gtick').textContent=G.news[0]||'';
 const ae=document.activeElement,pan=el.querySelector('#g-pan');
 if(full||(!down&&!(ae&&pan.contains(ae)&&ae.tagName==='INPUT')))pan.innerHTML=panel();
 const ev=el.querySelector('#g-ev'),evh=evModal();if(ev.dataset.k!==String(!!G.ev)+(G.evRes||'')){ev.innerHTML=evh;ev.dataset.k=String(!!G.ev)+(G.evRes||'')}
 if(G.flash){el.querySelector('#g-fl').innerHTML=`<div class="gflash">Миссия выполнена: ${G.flash}</div>`;G.flash=null;setTimeout(()=>{const f=el.querySelector('.gflash');if(f)f.remove()},2600)}}
function bind(){
 el.addEventListener('pointerdown',()=>{down=true});
 window.addEventListener('pointerup',()=>setTimeout(()=>{down=false},0));
 el.addEventListener('click',e=>{const q=s=>e.target.closest(s);let b;
  if(b=q('[data-spd]')){G.spd=+b.dataset.spd;save();render();return}
  if(b=q('[data-v]')){const v=G.v.find(x=>x.id===+b.dataset.v);if(v){sel={d:v.d,v:v.id};tab='map'}render(1);return}
  if(b=q('[data-d]')){sel={d:b.dataset.d};tab='map';render(1);return}
  if(b=q('[data-sv]')){sel={d:sel.d,v:+b.dataset.sv};render(1);return}
  if(b=q('[data-tab]')){tab=b.dataset.tab;render(1);return}
  if(b=q('[data-open]')){if(b.disabled)return;const k=b.dataset.open,t=T[k];if(G.cash<t.open)return;G.cash-=t.open;const v={id:G.id++,t:k,d:sel.d,pm:1,s:k==='cafe'||k==='gym'?2:1,mk:0,r:3.8};G.v.push(v);v.last=compute(G,v);sel={d:sel.d,v:v.id};G.news.unshift(`Открыт ${t.n.toLowerCase()} в районе ${D[sel.d].n}.`);if(!G.spd)G.spd=1;save();render(1);return}
  if(b=q('[data-up]')){const k=b.dataset.up;if(b.disabled||G.cash<UP[k].c)return;G.cash-=UP[k].c;G.up[k]=1;G.news.unshift('Куплено: '+UP[k].n);save();render(1);return}
  if(b=q('[data-loan]')){if(b.disabled)return;const P=+b.dataset.loan,r=.09/12,n=24,pay=P*r/(1-Math.pow(1+r,-n));G.loans.push({bal:P,pay,left:n});G.cash+=P;G.everLoan=1;G.news.unshift(`Кредит ${fmt(P)}: платёж ${fmt(pay)} в месяц 24 месяца.`);save();render(1);return}
  if(b=q('[data-buy]')){const p=PROP.find(x=>x.id===b.dataset.buy),c=p.v*G.idx*1.06;if(b.disabled||G.cash<c)return;G.cash-=c;G.prop.push({id:p.id});G.news.unshift(`Куплено: ${p.n} за ${fmt(c)} (с DLD 4% и брокером 2%).`);save();render(1);return}
  if(b=q('[data-ev]')){if(G.evRes)return;G.evRes=G.ev.o[+b.dataset.ev][1](G);G.news.unshift(G.ev.t+': '+G.evRes);save();render(1);return}
  if(b=q('[data-act]')){const a=b.dataset.act;
   if(a==='evok'){G.ev=null;G.evRes=null}
   if(a==='back')sel={d:sel.d};
   if(a==='sell'){const v=G.v.find(x=>x.id===sel.v);if(v&&confirm('Продать точку?')){G.cash+=venueVal(v)*.65;G.v=G.v.filter(x=>x!==v);sel={d:v.d}}}
   if(a==='sellprop'&&G.prop.length){const p=G.prop.pop(),x=PROP.find(z=>z.id===p.id);G.cash+=x.v*G.idx*.96;G.news.unshift(`Продано: ${x.n} за ${fmt(x.v*G.idx*.96)}.`)}
   if(a==='restart'){if(G.over||confirm('Начать заново? Прогресс игры удалится.')){G=newGame();sel=null;tab='map'}}
   save();render(1)}});
 el.addEventListener('keydown',e=>{const g=e.target.closest('[data-d],[data-v]');if(g&&(e.key==='Enter'||e.key===' ')){e.preventDefault();g.dispatchEvent(new MouseEvent('click',{bubbles:true}))}});
 const upd=(i,fin)=>{if(!i.dataset.vp||!sel||!sel.v)return;const v=G.v.find(x=>x.id===sel.v);if(!v)return;const k=i.dataset.vp,t=T[v.t];
  if(k==='price')v.pm=+i.value;if(k==='staff')v.s=+i.value;if(k==='mk')v.mk=+i.value;if(k==='auto')v.auto=i.checked;v.last=compute(G,v);
  const o=i.nextElementSibling;if(o&&o.tagName==='OUTPUT')o.textContent=k==='price'?'AED '+(t.p*v.pm).toFixed(0):k==='staff'?v.s+' чел.':(MKT[v.mk][0]?fk(MKT[v.mk][0])+'/мес':'нет');
  if(fin){save();i.blur();render(1)}};
 el.addEventListener('input',e=>upd(e.target));el.addEventListener('change',e=>upd(e.target,1));
}
// анимация покупателей
function spawn(){if(!G._pos||!G.spd||G.ev)return;const tot=G.v.reduce((s,v)=>s+(v.last?v.last.sold:0),0);if(!tot)return;
 let k=R()*tot,p=null;for(const q of G._pos){k-=q.v.last?q.v.last.sold:0;if(k<=0){p=q;break}}if(!p)return;
 const online=T[p.v.t].online,a=R()*Math.PI*2,r=online?160:60+R()*50;
 dots.push({x0:p.x+Math.cos(a)*r,y0:p.y+Math.sin(a)*r,x1:p.x,y1:p.y,t:0,dur:900+R()*900,col:T[p.v.t].col,v:p.v})}
function frame(ts){
 raf=requestAnimationFrame(frame);if(!el.isConnected){stop();return}
 const dt=Math.min(100,ts-(lastT||ts));lastT=ts;
 if(G.spd&&!G.ev&&!G.over){acc+=dt;if(acc>=SPD[G.spd]){acc=0;const r=tick(G);if(G.day%5===0)save();render();if(r.prof>0&&G._pos&&G._pos.length&&R()<.7){const p=G._pos[Math.floor(R()*G._pos.length)];floats.push({x:p.x,y:p.y-14,t:0,txt:'+'+fk(p.v.last?Math.max(0,p.v.last.prof):0)})}}
  if(dots.length<70&&R()<.35*G.spd)spawn()}
 const g=el.querySelector('#gdots'),f=el.querySelector('#gfloat');if(!g)return;
 dots.forEach(d=>d.t+=dt);dots=dots.filter(d=>d.t<d.dur);
 g.innerHTML=dots.map(d=>{const k=d.t/d.dur,e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;return`<circle cx="${(d.x0+(d.x1-d.x0)*e).toFixed(1)}" cy="${(d.y0+(d.y1-d.y0)*e).toFixed(1)}" r="2.6" fill="${d.col}" opacity="${(1-k*.6).toFixed(2)}"/>`}).join('');
 floats.forEach(x=>x.t+=dt);floats=floats.filter(x=>x.t<1400);
 f.innerHTML=floats.map(x=>`<text x="${x.x}" y="${(x.y-x.t/50).toFixed(1)}" text-anchor="middle" class="gfl" opacity="${(1-x.t/1400).toFixed(2)}">${x.txt}</text>`).join('')}
function stop(){cancelAnimationFrame(raf);raf=null}
window.GAME={mount(container,st){el=container;store=st;G=st.load();if(!G||!Array.isArray(G.v)||!G.st)G=newGame();if(typeof G.ev==='string')G.ev=EVS.find(e=>e.id===G.ev)||null;sel=null;tab='map';stop();lastT=0;dots=[];floats=[];render(1);bind();raf=requestAnimationFrame(frame)},
 summary(st){const g=st.load();return g&&Array.isArray(g.v)?{day:g.day,cash:g.cash,nw:nw(g),miss:g.miss,total:MISS.length,cur:MISS[g.miss]?.t}:null},
 _t:{newGame,tick,compute,nw,EVS,MISS}};
})();
