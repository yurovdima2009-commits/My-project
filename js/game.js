// Стартап-студия: ты не отвечаешь на вопросы, а ведёшь проект. Разведка рынка (интервью, smoke-тест, пилот),
// бизнес-план со своими цифрами и 12 месяцев работы, где скрытая «реальность рынка» проверяет твои допущения.
// Компании вымышленные; цены, аренда и зарплаты — ориентиры по Дубаю 2025–2026.
(function(){
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>(n<0?'−':'')+'AED '+Math.round(Math.abs(n)).toLocaleString('ru-RU');
const fk=n=>{const a=Math.abs(n),s=n<0?'−':'';return s+(a>=1e6?(a/1e6).toFixed(2)+'M':a>=1e4?Math.round(a/1e3)+'k':Math.round(a).toLocaleString('ru-RU'))};
const num=n=>Math.round(n).toLocaleString('ru-RU');
const pc=x=>Math.round(x*100)+'%';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const U=(a,b)=>a+Math.random()*(b-a);
const MON=['январь','февраль','март','апрель','май','июнь','июль','август','сентябрь','октябрь','ноябрь','декабрь'];
const calI=c=>(8+c)%12, calN=c=>MON[calI(c)]+' '+(2027+Math.floor((8+c)/12));
const MAXW=12;

/* ---------- проекты ---------- */
const VEN=[
{id:'cafe',name:'Chai Corner',tag:'Кофейня · карак и сэндвичи',color:'#d8352a',
 brief:'Ты с другом собрали AED 120 000. Идея — место, где берут карак, кофе и сэндвич за пару минут. Главный вопрос не «нравится ли идея», а кто будет приходить каждую неделю, сколько он платит и переживёт ли касса летний провал, когда студенты разъезжаются.',
 goal:'Пережить 12 месяцев и выйти на прибыльный месяц без новых денег.',
 capital:120000,setup:62000,setupD:'fit-out, кофемашина, лицензия DET, разрешение Dubai Municipality на еду',
 preWeek:700,fixed:3800,fixedD:'DEWA, POS, страховка, бухгалтер',unit:'заказ',units:'заказов',vc:7.5,elast:1.7,wom:.035,
 staff:{n:'бариста',sal:4800,cap:1200,min:1,d:'зарплата, виза и жильё; ~40 заказов в день на человека'},
 locs:[{id:'kp',n:'Knowledge Park',d:'у кампусов',rent:14000,walk:{stu:260,off:40,del:0}},
  {id:'jlt',n:'JLT, офисный кластер',d:'офисы и жильё',rent:17000,walk:{stu:50,off:220,del:0}},
  {id:'alq',n:'Al Quoz, dark kitchen',d:'только доставка',rent:6000,walk:{stu:0,off:0,del:30}}],
 segs:[
  {id:'stu',n:'Студенты',d:'UOWD, Middlesex, Heriot-Watt и соседи. Ходят часто, платят мало, громкие в соцсетях',size:2600,wtp:15,ret:.7,freq:7,pain:.6,
   q:['«Между парами у меня 15 минут. В Costa очередь — просто не успеваю.»','«В кафетерии карак за 3 дирхама, но он никакой. Последний раз брал в Karak House за 7.»','«Я трачу на кофе где-то 200 в месяц, мама думает, что меньше.»']},
  {id:'off',n:'Офисные сотрудники',d:'25–40 лет, по будням, платят больше и ценят скорость',size:1900,wtp:23,ret:.75,freq:6,pain:.5,vcM:1.3,
   q:['«Утром у меня 5 минут между парковкой и созвоном. Я плачу за то, что заказ уже готов.»','«На прошлой неделе я трижды брал сэндвич с кофе, выходило около 30.»','«По пятницам заказываем на всю команду — кто-то из нас всегда ищет, где взять на 12 человек.»']},
  {id:'del',n:'Доставка через агрегаторы',d:'Talabat, Deliveroo: большой поток, но комиссия ~30% с чека',size:5000,wtp:21,ret:.55,freq:3,pain:.4,comm:.3,
   q:['«Я открываю приложение и беру то, где бесплатная доставка и рейтинг выше 4,5.»','«Карак через доставку приезжает холодным, поэтому заказываю кофе со льдом.»','«Последние три заказа были по акции. Без акции — не помню, когда брал.»']}],
 chans:[
  {id:'ig',n:'Instagram / TikTok реклама',cac:{stu:26,off:48,del:40},cap:5000},
  {id:'fly',n:'Промоутеры у кампусов и башен',cac:{stu:16,off:34,del:0},cap:2500},
  {id:'agg',n:'Продвижение внутри агрегатора',cac:{stu:0,off:0,del:19},cap:5000},
  {id:'corp',n:'Корпоративные договоры с офисами',cac:{stu:0,off:24,del:0},cap:3000,lag:1}],
 season:[1,.95,1,.95,.85,.62,.5,.6,1.05,1.1,1.1,.92],
 comps:['Карак-шопы в каждом районе: чай 1–3 AED, но ни сидеть, ни работать','Сетевые кофейни (Costa, Tim Hortons): латте 17–24 AED, очереди в час пик','Specialty-кофейни в Alserkal и DIFC: 22–30 AED, атмосфера, дорого','Агрегаторы берут 25–30% с чека и диктуют акции'],
 pilot:{cost:5500,wk:3,d:'поп-ап на ярмарке кампуса и в лобби башни, 3 недели'},
 events:[
  {id:'ram',cal:1,t:'Рамадан',d:'Днём кафе пустеют: люди держат пост. Вечером и ночью город оживает до сухура.',ch:[{t:'Работать до 2 ночи: +1 бариста на месяц',cash:-4800,fx:{dem:.97}},{t:'Работать как обычно',fx:{dem:.7}}]},
  {id:'comp',p:.12,t:'Рядом открылась сетевая кофейня',d:'Новые клиенты стали дороже, часть постоянных ушла пробовать.',fx:{cac:1.25,ret:.95},dur:3},
  {id:'insp',p:.08,t:'Проверка Dubai Municipality',d:'Инспектор нашёл нарушения в хранении продуктов.',ch:[{t:'Исправить сразу: новый холодильник',cash:-3500},{t:'Отложить: штраф и минус в рейтинге',cash:-10000,fx:{dem:.85},dur:1}]},
  {id:'milk',p:.1,t:'Подорожали молоко и зерно',d:'Поставщик поднял цены на 12%.',fx:{vc:1.12},dur:4},
  {id:'blog',p:.07,t:'Студент снял вирусный ролик про ваш карак',d:'Поток людей на две недели вырос.',fx:{dem:1.25},dur:1},
  {id:'quit',p:.08,t:'Лучший бариста уходит к конкуренту',d:'Новая виза и обучение стоят денег, пару недель сервис медленнее.',cash:-2500,fx:{ret:.95},dur:1}],
 lessons:['Кофейня — бизнес частоты: выигрывает тот, к кому приходят 6–10 раз в месяц, а не тот, у кого самый дорогой чек.','Локация выбирает сегмент за тебя: аренда в JLT окупается только при офисном потоке, а у кампусов летом пусто.','Доставка через агрегатор растит выручку, но с комиссией 30% маржа часто уходит в ноль — считай вклад на заказ после комиссии.','Сначала проверь сегмент интервью и поп-апом за несколько тысяч, а не fit-out за 60 000.']},

{id:'wash',name:'FoldUp',tag:'Подписка на стирку с доставкой',color:'#2357d6',
 brief:'В Marina, JLT и JVC тысячи квартир без места для сушки, а люди работают по 10 часов. Ты запускаешь подписку: забираем бельё, стираем у партнёрской прачечной, привозим сложенным. В подписке всё решают три числа: сколько стоит привлечь клиента, сколько он платит в месяц и как быстро уходит.',
 goal:'Довести LTV/CAC выше 3 и не кончиться по деньгам до конца года.',
 capital:110000,setup:38000,setupD:'приложение на no-code, лицензия, брендинг, депозит за фургон',
 preWeek:600,fixed:6000,fixedD:'софт, склад-хаб, страховка, лицензия',rent:0,unit:'подписка',units:'подписок',vc:140,elast:1.3,wom:.015,
 staff:{n:'водитель с фургоном',sal:6500,cap:120,min:1,d:'зарплата + аренда фургона; ~120 клиентов на маршрут'},
 segs:[
  {id:'sgl',n:'Молодые специалисты',d:'одиночки и пары в Marina/JLT, 25–35 лет',size:3200,wtp:260,ret:.84,freq:1,pain:.55,
   q:['«Прошлое воскресенье я потратил полдня на стирку и глажку. Ненавижу.»','«Сейчас отдаю в прачечную в доме, это около 200 в месяц, но надо самому носить.»','«Я пробовал одно приложение, но они дважды опоздали и я отменил.»']},
  {id:'fam',n:'Семьи с детьми',d:'JVC, Arabian Ranches: много белья, у многих есть няня',size:2100,wtp:470,ret:.86,freq:1,pain:.45,vcM:1.7,
   q:['«У нас стирает няня. Но на постельное и шторы — да, отдаём, раз в две недели.»','«В месяц на прачечную уходит около 400.»','«Главное — чтобы не потеряли детские вещи. Один раз потеряли — больше не отдаю.»']},
  {id:'host',n:'Хосты краткосрочной аренды',d:'Airbnb-квартиры: бельё после каждого гостя',size:420,wtp:900,ret:.9,freq:1,pain:.8,vcM:2.6,
   q:['«Каждый выезд гостя — комплект белья и полотенец. У меня 4 квартиры, это кошмар.»','«Плачу клинерам и прачечной вместе около 1 200 на квартиру в месяц.»','«Если вы гарантируете возврат за 24 часа — я сразу переведу всё к вам.»']}],
 chans:[
  {id:'ig',n:'Instagram реклама по районам',cac:{sgl:170,fam:260,host:620},cap:6000},
  {id:'gg',n:'Google поиск «laundry pickup»',cac:{sgl:210,fam:190,host:340},cap:5000},
  {id:'bld',n:'Партнёрства с консьержами башен',cac:{sgl:110,fam:150,host:0},cap:3500},
  {id:'pm',n:'Property-менеджеры и чаты хостов',cac:{sgl:0,fam:0,host:230},cap:4000,lag:1},
  {id:'ref',n:'Реферальная программа (AED 50 другу и тебе)',cac:{sgl:85,fam:85,host:120},cap:2500,ref:.1}],
 season:[1,1,1,1,.95,.85,.7,.75,1,1.05,1.05,1],
 comps:['Washmen: крупный игрок, оплата за вещь/кг, свой цех','Прачечные в домах: 10–15 AED за кг, носишь сам','Подписок в Дубае мало: большинство платит за заказ, а не в месяц','Хостам обычно стирают клинеры — дорого и медленно'],
 pilot:{cost:5000,wk:4,d:'30 клиентов в одной башне, один фургон, 4 недели'},
 events:[
  {id:'summer',cal:6,t:'Летний разъезд',d:'Половина клиентов уезжает на июль–август. Можно предложить «паузу» вместо отмены.',ch:[{t:'Ввести паузу подписки за AED 0',fx:{ret:1.08},dur:2},{t:'Ничего не делать',fx:{ret:.9},dur:2}]},
  {id:'lost',p:.1,t:'Потеряли пакет с вещами клиента',d:'Клиент пишет гневный отзыв в Google.',ch:[{t:'Компенсировать AED 1 500 и извиниться публично',cash:-1500},{t:'Отказать: вещи не застрахованы',fx:{ret:.93},dur:2}]},
  {id:'fuel',p:.1,t:'Выросли цены на топливо',d:'Каждый маршрут стал дороже.',fx:{vc:1.08},dur:3},
  {id:'partner',p:.08,t:'Партнёрская прачечная поднимает цены',d:'Хочет +15% за кг, иначе разрыв.',ch:[{t:'Согласиться',fx:{vc:1.15},dur:6},{t:'Искать новую: месяц хаоса',fx:{ret:.9,vc:.95},dur:2}]},
  {id:'press',p:.06,t:'Про вас написал Time Out Dubai',d:'Органика и узнаваемость выросли.',fx:{dem:1.2,cac:.85},dur:1}],
 lessons:['В подписке главная метрика — churn: при уходе 15% в месяц средний клиент живёт ~7 месяцев, при 8% — уже 12,5.','Хосты платят втрое больше и почти не уходят, но их мало, и стоят они дорого: маленький сегмент с высокой болью часто лучший старт.','Реферальная программа дешёвая, но работает, только когда уже есть довольная база.','Капасити = люди: недогруженный фургон съедает маржу, перегруженный — сервис и удержание.']},

{id:'lunch',name:'Lunchbox Co.',tag:'B2B обеды для офисов',color:'#12924a',
 brief:'Офисы в Business Bay и DIFC каждый день решают, где обедать. Ты строишь облачную кухню и продаёшь компаниям подписку на обеды для сотрудников. Здесь мало клиентов, но каждый крупный. Учишься B2B: длинные продажи, оплата через 30–60 дней и кассовые разрывы при росте.',
 goal:'Вырасти и не утонуть в дебиторке: касса в плюсе все 12 месяцев.',
 capital:150000,setup:55000,setupD:'лицензия кухни в Al Quoz, оборудование, упаковка, санкнижки',
 preWeek:800,fixed:4200,fixedD:'софт, страхование, бухгалтер, лицензии',rent:9000,unit:'обед',units:'обедов',vc:14,elast:1.4,wom:.012,
 staff:{n:'повар/курьер',sal:5500,cap:2200,min:2,d:'~100 обедов в день на человека'},
 segs:[
  {id:'smb',n:'Малые офисы и стартапы',d:'5–20 человек, решает основатель, платят за 30 дней',size:420,wtp:31,ret:.9,freq:200,pain:.55,dso:1,
   q:['«Мы скидываемся на обеды в Slack, и каждый день 20 минут спорим, что заказать.»','«В прошлом месяце потратили около 6 000 на доставки на команду.»','«Мне нужен один счёт в месяц, а не 15 чеков от разных ресторанов.»']},
  {id:'corp',n:'Крупные компании (HR-бенефит)',d:'50+ человек, закупка через HR и procurement, оплата через 60 дней',size:110,wtp:37,ret:.95,freq:900,pain:.5,dso:2,lag:2,
   q:['«Мы рассматриваем это как бенефит. Но поставщик должен пройти наш vendor onboarding — это 6–8 недель.»','«Сейчас у нас договор с кейтерингом, люди жалуются на однообразие.»','«Платёжные условия у нас 60 дней, без исключений.»']},
  {id:'cow',n:'Коворкинги',d:'перепродают обеды резидентам, платят за 30 дней',size:45,wtp:26,ret:.88,freq:600,pain:.4,dso:1,
   q:['«Резиденты просят нормальную еду, но готовить мы не хотим.»','«Мы берём 15–20% за то, что даём вам доступ к людям.»','«Последний партнёр ушёл, потому что заказов было мало в пятницу.»']}],
 chans:[
  {id:'li',n:'LinkedIn реклама и контент',cac:{smb:1500,corp:5200,cow:2400},cap:6000},
  {id:'sdr',n:'Холодные продажи (SDR на комиссии)',cac:{smb:900,corp:2600,cow:1300},cap:8000,lag:1},
  {id:'taste',n:'Бесплатные дегустации в офисах',cac:{smb:650,corp:3200,cow:1100},cap:5000},
  {id:'ref',n:'Рекомендации клиентов',cac:{smb:500,corp:1800,cow:900},cap:2000,ref:.15}],
 season:[1,1,1,1,1,.9,.72,.75,1,1.05,1.05,.88],
 comps:['Агрегаторы доставки: каждый сотрудник заказывает сам, 35–60 AED за обед','Классический кейтеринг: дешевле, но однообразно и только для больших компаний','Корпоративные карты на еду (Smart Dubai, бенефиты): гибко, но без еды «на месте»','Новые сервисы офисных обедов в Business Bay: 28–40 AED за набор'],
 pilot:{cost:9000,wk:4,d:'бесплатный месяц для 3 офисов, чтобы увидеть, сколько едят и сколько остаётся'},
 events:[
  {id:'ram',cal:1,t:'Рамадан',d:'Обеды в офисах падают в разы. Компании заказывают ифтары для команд.',ch:[{t:'Запустить ифтар-сеты для команд (+маркетинг AED 4 000)',cash:-4000,fx:{dem:.85}},{t:'Пережить спад',fx:{dem:.5}}]},
  {id:'late',p:.12,t:'Крупный клиент задерживает оплату',d:'Счёт «в процессе одобрения». Деньги придут на месяц позже.',delay:true},
  {id:'food',p:.07,t:'Жалоба на качество еды',d:'Трое сотрудников клиента пожаловались в HR.',ch:[{t:'Бесплатная неделя и новый шеф',cash:-6000},{t:'Ответить письмом',fx:{ret:.9},dur:2}]},
  {id:'tender',p:.08,t:'Приглашение в тендер',d:'Компания на 300 человек ищет поставщика. Подготовка — неделя работы.',ch:[{t:'Участвовать (AED 2 000 на дегустацию)',cash:-2000,fx:{dem:1.12},dur:4},{t:'Пропустить',fx:{}}]},
  {id:'veg',p:.1,t:'Скачок цен на овощи',d:'Импорт подорожал.',fx:{vc:1.1},dur:3}],
 lessons:['В B2B прибыль и деньги живут в разное время: при оплате через 60 дней быстрый рост съедает кассу.','Крупный клиент закрывается 2–3 месяца — продажи надо начинать до того, как нужны деньги.','Дегустация в офисе — самый честный тест: люди либо едят, либо нет.','Один клиент больше 30% выручки — риск: если он уйдёт, уйдёт половина бизнеса.']},

{id:'noor',name:'Noor Atelier',tag:'Онлайн-бренд modest fashion',color:'#b4235f',
 brief:'Ты запускаешь бренд абай и повседневной modest-одежды: дизайн в Дубае, пошив у фабрики. Продажи в Instagram и на своём сайте. Здесь деньги сначала уходят в товар, а возвращаются потом. Пик спроса — Рамадан и Ид, и к нему нужно успеть с запасом.',
 goal:'Попасть в сезон с запасом, не заморозить деньги в складе и выйти в плюс.',
 capital:90000,setup:28000,setupD:'образцы, фотосессия, сайт на Shopify, лицензия, упаковка',
 preWeek:500,fixed:6000,fixedD:'Shopify, мини-студия, фото контента, бухгалтер',rent:0,unit:'вещь',units:'вещей',vc:120,elast:1.6,wom:.02,stock:true,
 staff:{n:'ассистент',sal:4000,cap:600,min:0,d:'упаковка, ответы клиентам'},
 segs:[
  {id:'gcc',n:'Эмиратки и женщины из GCC',d:'премиум-абаи, важны ткань и эксклюзивность',size:7000,wtp:430,ret:.82,freq:.45,pain:.5,rtn:.1,
   q:['«Я покупаю абаю к каждому Иду и к свадьбам. Последнюю брала за 650 в бутике в Jumeirah.»','«Instagram-бренды часто шьют плохо. Я сначала смотрю отзывы подруг.»','«Если ткань японская и крой мой — цена вторична.»']},
  {id:'exp',n:'Экспаты: повседневный modest',d:'офис и учёба, 25–40 лет, чувствительны к цене',size:11000,wtp:220,ret:.78,freq:.5,pain:.45,rtn:.15,
   q:['«Для офиса трудно найти длинные платья, которые не выглядят как абая.»','«Последний раз заказала на Namshi, вернула два из трёх — размер не тот.»','«До 250 за платье — норм. Дороже — жду распродажу.»']},
  {id:'bout',n:'Бутики (опт)',d:'оптовая цена, большие партии, оплата через 60 дней',size:70,wtp:170,ret:.85,freq:25,pain:.4,rtn:0,dso:2,
   q:['«Мы берём 30–50 штук на модель, если есть эксклюзив на район.»','«Оплата после продажи или через 60 дней.»','«Новые бренды у нас часто срывают сроки поставки к Рамадану.»']}],
 chans:[
  {id:'ig',n:'Instagram / Snapchat реклама',cac:{gcc:150,exp:95,bout:0},cap:8000},
  {id:'inf',n:'Коллаборации с инфлюенсерами',cac:{gcc:115,exp:125,bout:0},cap:7000,lag:1},
  {id:'gg',n:'Google Shopping',cac:{gcc:180,exp:105,bout:0},cap:5000},
  {id:'b2b',n:'Шоурумы и выставки для бутиков',cac:{gcc:0,exp:0,bout:2600},cap:6000,lag:1}],
 season:[1.05,1,1,1,1.1,.8,.7,.75,.95,1,1.15,1.2],
 comps:['Масс-маркет онлайн (Namshi, Ounass): огромный выбор, возвраты до 15–25%','Бутики в Jumeirah и Al Barsha: абаи 500–2 500 AED','Сотни Instagram-брендов: дизайн похож, качество разное','Кутюр-ателье: шьют на заказ от 1 500 AED'],
 pilot:{cost:7000,wk:3,d:'дроп из 40 вещей одной модели и предзаказ в Instagram'},
 events:[
  {id:'ram',cal:1,t:'Рамадан и Ид аль-Фитр',d:'Главный сезон года: спрос на абаи вырос в разы. Кто не завёз товар — смотрит, как продают другие.',fx:{dem:1.9}},
  {id:'adha',cal:4,t:'Ид аль-Адха',d:'Второй пик года: покупают наряды к празднику.',fx:{dem:1.3}},
  {id:'dsf',cal:11,t:'Dubai Shopping Festival',d:'Город на скидках, люди ждут акций.',ch:[{t:'Скидка 20%: больше продаж, меньше маржа',fx:{dem:1.35,price:.8}},{t:'Без скидки',fx:{dem:.95}}]},
  {id:'factory',p:.1,t:'Фабрика задерживает партию',d:'Половина заказа приедет на месяц позже.',lateStock:true},
  {id:'copy',p:.08,t:'Масс-маркет скопировал твою модель',d:'Похожая вещь в 2 раза дешевле.',fx:{cac:1.2},dur:3},
  {id:'viral',p:.07,t:'Инфлюенсер сама купила и выложила твою абаю',d:'Бесплатный охват.',fx:{dem:1.4},dur:1}],
 lessons:['В товарном бизнесе деньги замораживаются в складе: прибыль на бумаге, а платить аренду нечем.','Сезон надо закупать заранее: фабрика привозит через месяц, и опоздать к Рамадану — значит потерять год.','Возвраты — скрытый налог онлайна: при 15% возвратов и бесплатной доставке маржа тает.','Опт даёт объём, но платит через 60 дней и по низкой цене — считай, что тебе важнее, рост или касса.']}];

/* библиотека каналов для своей идеи: CAC — типичный ориентир для B2C/B2B в Дубае */
const LIB=[
 {id:'ig',n:'Instagram / TikTok реклама',cac:120,cap:6000},
 {id:'gg',n:'Google поиск',cac:150,cap:5000},
 {id:'inf',n:'Инфлюенсеры',cac:130,cap:6000,lag:1},
 {id:'part',n:'Партнёрства',cac:90,cap:3000,lag:1},
 {id:'sales',n:'Прямые продажи (B2B)',cac:1500,cap:8000,lag:1},
 {id:'ref',n:'Рефералы',cac:70,cap:2000,ref:.1},
 {id:'ev',n:'Ивенты и поп-апы',cac:100,cap:4000}];

function customVen(c){
 const chans=LIB.filter(l=>c.ch[l.id]).map(l=>({...l,cac:{c:+c.ch[l.id]||l.cac}}));
 return {id:'custom',name:c.name||'Мой стартап',tag:c.what||'Своя идея',color:'#0e7c86',
  brief:c.pitch||'Твоя идея — твои допущения. Рынок проверит их без скидок.',goal:'Узнать, где твои допущения были слишком оптимистичны, и выжить 12 месяцев.',
  capital:+c.capital,setup:+c.setup,setupD:'запуск по твоей оценке',preWeek:600,fixed:+c.fixed,fixedD:'по твоей оценке',rent:+c.rent,
  unit:c.unit||'продажа',units:c.unit||'продаж',vc:+c.vc,elast:1.5,wom:.02,stock:!!c.stock,
  staff:{n:c.role||'сотрудник',sal:+c.sal,cap:+c.cap,min:0,d:'по твоей оценке'},
  segs:[{id:'c',n:c.cust||'Твой клиент',d:'по твоей оценке рынка',size:+c.size,wtp:+c.price,ret:+c.ret/100,freq:+c.freq,pain:.5,dso:+c.dso||0,
   q:['«Звучит классно, я бы попробовал(а)!» — это комплимент, а не данные. Спроси, что человек делал в последний раз.','«Сейчас я решаю это так: …» — вот где настоящий конкурент.','«Сколько я на это трачу? Честно, не считал(а).» — боль может быть слабее, чем кажется.']}],
  chans,season:[1,1,1,1,.95,.85,.8,.85,1,1.05,1.05,1],
  comps:['Главный конкурент — то, как люди решают задачу сейчас (часто «никак» или Excel)','Найди 3 прямых конкурента и выпиши их цены — это якорь для твоей цены','Если конкурентов нет совсем, проверь, есть ли вообще рынок'],
  pilot:{cost:Math.max(2000,Math.round(+c.setup*.1)),wk:3,d:'маленький запуск на 20–30 клиентах'},
  events:[{id:'opt',p:.1,t:'Неожиданные расходы',d:'Лицензия, ремонт или юрист — всегда что-то есть.',cash:-Math.round(+c.capital*.04)},
   {id:'pr',p:.06,t:'Про тебя рассказали в местном медиа',d:'Бесплатный охват.',fx:{dem:1.2},dur:1},
   {id:'cmp',p:.1,t:'Пришёл конкурент с деньгами',d:'Реклама подорожала.',fx:{cac:1.2},dur:3}],
  lessons:['Основатели почти всегда переоценивают готовность платить и частоту покупок и недооценивают стоимость привлечения.','Сравни свои допущения с реальностью в таблице ниже: самое большое расхождение и есть твой главный риск в настоящем проекте.','Перед реальным запуском проверь самое рискованное допущение самым дешёвым способом.']}}

const venOf=(G,id)=>id==='custom'?(G.custom&&customVen(G.custom)):VEN.find(v=>v.id===id);

/* ---------- «реальность»: скрытые параметры рынка ---------- */
function truth(V,custom){
 const T={segs:{},cac:{},vc:V.vc*(custom?U(1,1.2):U(.95,1.1))};
 V.segs.forEach(s=>T.segs[s.id]=custom?{wtp:s.wtp*U(.75,1),ret:clamp(s.ret-U(.03,.15),.3,.97),freq:s.freq*U(.6,.95),size:s.size*U(.4,.85)}
  :{wtp:s.wtp*U(.9,1.1),ret:clamp(s.ret+U(-.04,.03),.3,.97),freq:s.freq*U(.85,1.15),size:s.size*U(.75,1.1)});
 V.chans.forEach(c=>{T.cac[c.id]={};V.segs.forEach(s=>{const b=c.cac[s.id]||0;T.cac[c.id][s.id]=b?b*(custom?U(1.15,2.1):U(.8,1.3)):0})});
 return T}

/* ---------- месяц работы: одна модель для прогноза и реальности ---------- */
function stepMonth(V,T,o,p,fx){
 fx=fx||{};const sg=T.segs[p.seg],sd=V.segs.find(s=>s.id===p.seg);
 const ci=calI(o.cal),season=V.season[ci]*(fx.dem||1);
 const price=p.price*(fx.price||1),pi=price/sg.wtp,conv=clamp(Math.exp(-V.elast*(pi-1)),.03,1.8);
 const r={m:o.m,cal:o.cal,ch:{}};let spend=0;
 V.chans.forEach(c=>{const b=Math.max(0,+(p.bud||{})[c.id]||0),cac=(T.cac[c.id]||{})[p.seg]||0;if(!b||!cac){r.ch[c.id]=0;return}spend+=b;
  let n=b/(1+b/(c.cap*2.5))/(cac*(fx.cac||1))*conv;if(c.ref)n=Math.min(n,c.ref*o.active);
  const lag=(c.lag||0)+(sd.lag||0);o.pipe[lag]=(o.pipe[lag]||0)+n;r.ch[c.id]=n});
 const paid=o.pipe.shift()||0;
 const loc=V.locs?V.locs.find(l=>l.id===p.loc):null;
 const walk=loc?(loc.walk[p.seg]||0)*conv:0;
 const wom=V.wom*o.active*o.sat*(.5+sd.pain);
 const room=Math.max(1,sg.size-o.active);
 let raw=(paid+walk+wom)*season;const nw=room*(1-Math.exp(-raw/room));
 const ret=clamp(sg.ret*(.82+.18*o.sat)*(fx.ret||1)-Math.max(0,pi-1.1)*.25,.2,.97);
 const churn=o.active*(1-ret);o.active=Math.max(0,o.active-churn+nw);
 const demand=o.active*sg.freq*season;
 let cap;if(V.stock){o.stock+=o.inbound;o.inbound=0;if(o.late){o.inbound+=o.late;o.late=0}cap=o.stock}else cap=Math.max(0,p.staff)*V.staff.cap;
 if(V.stock&&V.staff.cap&&p.staff>0)cap=Math.min(cap,p.staff*V.staff.cap+200);
 const sold=Math.min(demand,cap),served=demand>0?sold/demand:1;
 o.sat=clamp(.6*o.sat+.4*clamp(served-Math.max(0,pi-1.25)*.6,0,1),0,1);
 const rtn=sd.rtn||0,vcU=T.vc*(sd.vcM||1)*(fx.vc||1);
 const gross=sold*price,retn=gross*rtn,net=gross-retn,comm=net*(sd.comm||0);
 let cogs;if(V.stock){o.stock=Math.max(0,o.stock-sold+sold*rtn);cogs=sold*(1-rtn)*vcU}else cogs=sold*vcU;
 const staffC=Math.max(0,p.staff)*V.staff.sal,rent=loc?loc.rent:(V.rent||0),fixed=V.fixed,other=-(fx.cash||0);
 let orderC=0;if(V.stock){const ord=Math.max(0,+p.order||0);orderC=ord*vcU;o.inbound+=ord}
 const profit=net-comm-cogs-staffC-rent-fixed-spend-other;
 const dso=sd.dso||0;o.recv[dso]=(o.recv[dso]||0)+net-comm;
 if(fx.delay&&o.recv.length){o.recv[1]=(o.recv[1]||0)+(o.recv[0]||0)*.5;o.recv[0]=(o.recv[0]||0)*.5}
 const cin=o.recv.shift()||0;
 const cout=(V.stock?orderC:cogs)+staffC+rent+fixed+spend+other;
 o.cash+=cin-cout+(fx.inj||0);
 Object.assign(r,{price,newC:nw,paid:paid*season,walk:walk*season,wom:wom*season,churn,ret,active:o.active,demand,cap,sold,served,util:cap?sold/cap:0,
  gross,retn,net,comm,cogs,staffC,rent,fixed,mkt:spend,other,profit,cin,cash:o.cash,recv:o.recv.reduce((a,b)=>a+(b||0),0),
  stock:V.stock?o.stock+o.inbound:0,orderC,season,sat:o.sat,vcU,inj:fx.inj||0});
 o.m++;o.cal++;return r}

function newOps(run,V){return{cash:run.cash,active:0,pipe:[],recv:[],stock:0,inbound:0,late:0,sat:.8,cal:Math.floor(run.wk/4.3),m:0}}

/* прогноз по допущениям основателя */
function forecast(V,run){
 const p=run.plan,g=run.guess;if(!p.seg||!(+g.cac>0)||!(+g.freq>0)||!(+g.ret>0)||!(+g.vc>=0)||!(+p.price>0))return null;
 const sd=V.segs.find(s=>s.id===p.seg);
 const T={vc:+g.vc/(sd.vcM||1),segs:{[p.seg]:{wtp:+p.price,ret:clamp(+g.ret/100,0,.99),freq:+g.freq,size:sd.size}},cac:{}};
 V.chans.forEach(c=>T.cac[c.id]={[p.seg]:(c.cac[p.seg]?+g.cac:0)});
 const o=newOps(run,V);o.cash=run.cash-V.setup-(V.stock?(+p.stock0||0)*T.vc*(sd.vcM||1):0);o.stock=V.stock?+p.stock0||0:0;o.sat=1;
 const out=[];for(let i=0;i<12;i++)out.push(stepMonth(V,T,o,p,{}));return out}

/* ---------- состояние ---------- */
let el,store,G,ui={scr:'hub'},saveT;
const newG=()=>({ver:3,runs:{},best:{},cur:null,custom:null});
function persist(flag){clearTimeout(saveT);saveT=setTimeout(()=>store.save(G,flag),flag?0:400)}
const run=()=>G.runs[G.cur];

function startRun(id){
 const V=venOf(G,id);if(!V)return;
 G.runs[id]={v:id,T:truth(V,id==='custom'),ph:'disc',wk:0,cash:V.capital,know:{comps:0,intv:{},smoke:{},pilot:{}},log:[],txt:{},canvas:{},
  plan:{seg:'',loc:V.locs?'':undefined,price:'',staff:V.staff.min||1,bud:{},stock0:'',order:''},guess:{cac:'',ret:'',freq:'',vc:''},
  hist:[],fx:[],ev:null,used:[],eq:100,raised:0,raise:null,notes:[],news:[],dead:0};
 G.cur=id;ui={scr:'run',open:null};persist(1);render()}

/* ---------- эксперименты ---------- */
const EXP=[
 {id:'comps',n:'Разбор конкурентов',wk:1,cost:0,what:'Кто уже решает эту задачу и за сколько. Без этого цена — гадание.'},
 {id:'intv',n:'Интервью с клиентами',wk:2,cost:300,what:'10 разговоров по правилам Mom Test: боль, текущее решение, сколько платят сейчас. Покажет диапазон готовности платить и частоту.'},
 {id:'smoke',n:'Smoke-тест: лендинг + реклама',wk:2,cost:2000,what:'Страница «скоро открытие» и реклама на одном канале. Покажет реальную стоимость клиента (CAC) при твоей цене.'},
 {id:'pilot',n:'Пилот',wk:0,cost:0,what:'Маленький настоящий запуск. Покажет удержание и реальные переменные затраты.'}];
const BADQ=/((^|[\s,])бы([\s,?.!]|$)|будете|будешь|хотели|хотите|хочешь|понравит|нравится|интересно ли|готов[аыи]? ли|стал[аи]? бы|заплатил[аи]? бы|купите|купишь)/i;
const GOODQ=/(последн|расскаж|как сейчас|как ты сейчас|как вы сейчас|сколько .*(трат|плат)|что ты делал|что вы делали|почему|когда в последний|как часто)/i;
function expCost(V,id){return id==='pilot'?{wk:V.pilot.wk,cost:V.pilot.cost}:EXP.find(e=>e.id===id)}
function rng(x,a){return[x*(1-a*U(.6,1)),x*(1+a*U(.6,1))]}
function doExp(id){
 const R=run(),V=venOf(G,R.v),T=R.T,c=expCost(V,id),f=ui.f||{};
 R.wk+=c.wk;R.cash-=c.cost+V.preWeek*c.wk;let out='';
 if(id==='comps'){R.know.comps=1;out='Ты выписал конкурентов и их цены.';R.txt.diff=f.diff}
 if(id==='intv'){const s=f.seg,sg=T.segs[s],sd=V.segs.find(x=>x.id===s);
  const w=rng(sg.wtp,.18),fq=rng(sg.freq,.25),bad=[f.q1,f.q2,f.q3].filter(q=>BADQ.test(q||'')).length;
  const noise=1+bad*.1;
  R.know.intv[s]={w:[w[0]/noise,w[1]*noise],f:[fq[0]/noise,fq[1]*noise],pain:sg.ret>.85||sd.pain>.6?'сильная':sd.pain>.45?'средняя':'слабая',bad};
  out=`Интервью: ${sd.n}. Гипотеза: «${f.hyp}».${bad?` ${bad} из 3 вопросов были гипотетическими — ответы вежливые и размытые, диапазоны шире.`:''}`}
 if(id==='smoke'){const k=f.ch+'|'+f.seg,cac=T.cac[f.ch][f.seg],sg=T.segs[f.seg],pi=(+f.price)/sg.wtp,conv=clamp(Math.exp(-V.elast*(pi-1)),.03,1.8);
  R.know.smoke[k]=cac?{price:+f.price,r:rng(cac/conv,.15)}:{price:+f.price,none:1};
  out=`Smoke-тест: ${V.chans.find(x=>x.id===f.ch).n} → ${V.segs.find(x=>x.id===f.seg).n}, цена ${fmt(+f.price)}.`}
 if(id==='pilot'){const s=f.seg,sg=T.segs[s],sd=V.segs.find(x=>x.id===s);
  R.know.pilot[s]={ret:[clamp(sg.ret-U(.02,.05),0,1),clamp(sg.ret+U(.02,.05),0,.99)],vc:rng(T.vc*(sd.vcM||1),.07),f:rng(sg.freq,.1)};
  out=`Пилот: ${sd.n}. ${V.pilot.d}.`}
 R.log.push({wk:R.wk,t:out});ui.open=null;ui.f={};persist();render()}

/* ---------- запуск и ход ---------- */
function launchCheck(V,R){
 const p=R.plan,g=R.guess,c=R.canvas,errs=[];
 const filled=['seg','val','rev'].filter(k=>(c[k]||'').trim().length>=15).length;
 if(filled<3)errs.push('Заполни в канве минимум «Сегменты», «Ценность» и «Доходы» (от 15 символов)');
 if(!p.seg)errs.push('Выбери сегмент');if(V.locs&&!p.loc)errs.push('Выбери локацию');
 if(!(+p.price>0))errs.push('Поставь цену');
 if(!V.stock&&!(+p.staff>=Math.max(1,V.staff.min)))errs.push(`Нужен минимум ${Math.max(1,V.staff.min)} × ${V.staff.n}`);
 if(V.stock&&!(+p.stock0>0))errs.push('Закупи стартовую партию');
 const anyCh=V.chans.some(ch=>(+p.bud[ch.id]||0)>0&&ch.cac[p.seg]);if(!anyCh&&!V.locs)errs.push('Вложи бюджет хотя бы в один канал, который доходит до твоего сегмента');
 ['cac','ret','freq','vc'].forEach(k=>{if(!(+g[k]>0))errs.push('Запиши допущения: CAC, удержание, частоту и переменные затраты')});
 const after=R.cash-V.setup-(V.stock?(+p.stock0||0)*V.vc*((V.segs.find(s=>s.id===p.seg)||{}).vcM||1):0);
 if(after<0)errs.push(`Не хватает денег на запуск: после запуска будет ${fmt(after)}`);
 return [...new Set(errs)]}
function launch(){
 const R=run(),V=venOf(G,R.v);if(launchCheck(V,R).length)return;
 R.fc=forecast(V,R).map(m=>Math.round(m.cash));
 const o=newOps(R,V),sd=V.segs.find(s=>s.id===R.plan.seg);
 o.cash-=V.setup;if(V.stock){o.stock=+R.plan.stock0;o.cash-=o.stock*R.T.vc*(sd.vcM||1)}
 R.ops=o;R.startCal=o.cal;R.ph='ops';R.snap={plan:JSON.parse(JSON.stringify(R.plan)),guess:{...R.guess}};
 R.log.push({wk:R.wk,t:`Запуск: ${calN(o.cal)}. ${sd.n}, цена ${fmt(+R.plan.price)}.`});
 const e=pickEvent(V,R,o.cal);if(e)R.ev=e;
 ui.tab='dash';persist(1);render()}
function activeFx(R){const f={dem:1,cac:1,vc:1,ret:1,price:1,cash:0};
 R.fx.forEach(x=>{['dem','cac','vc','ret','price'].forEach(k=>{if(x.fx&&x.fx[k])f[k]*=x.fx[k]});if(x.cash&&!x.paid){f.cash+=x.cash;x.paid=1}if(x.delay)f.delay=1});return f}
function pickEvent(V,R,cal){
 const fixed=V.events.find(e=>e.cal===calI(cal)&&!R.used.includes(e.id+cal));if(fixed)return{...fixed,key:fixed.id+cal};
 if(Math.random()<.45){const pool=V.events.filter(e=>e.p&&!R.used.includes(e.id));for(const e of pool.sort(()=>Math.random()-.5))if(Math.random()<e.p*3)return{...e,key:e.id}}
 return null}
function applyEvent(R,choice){
 const e=R.ev;if(!e)return;const x=choice!=null?e.ch[choice]:e;
 R.used.push(e.key||e.id);
 if(e.lateStock&&R.ops){R.ops.late=R.ops.inbound*.5;R.ops.inbound*=.5}
 R.fx.push({fx:x.fx||{},cash:x.cash||0,left:x.dur||1,delay:e.delay});
 R.news.unshift(`${calN(R.ops.cal)}: ${e.t}${choice!=null?' — '+x.t:''}`);R.ev=null}
function nextMonth(){
 const R=run(),V=venOf(G,R.v),o=R.ops;
 if(R.ev){if(R.ev.ch)return;applyEvent(R,null)}
 const f=activeFx(R);if(R.raise&&R.raise.at===o.m){f.inj=R.raise.amt;R.raise=null}
 const p={...R.plan,price:+R.plan.price,staff:+R.plan.staff,order:+R.plan.order||0};
 const rec=stepMonth(V,R.T,o,p,f);rec.note=(ui.note||'').trim();if(rec.note)R.notes.push({m:rec.m,t:rec.note});ui.note='';
 rec.ins=insights(V,R,rec);R.hist.push(rec);
 R.fx.forEach(x=>x.left--);R.fx=R.fx.filter(x=>x.left>0);
 if(V.stock)R.plan.order='';
 const yr=R.hist.slice(-12).reduce((a,h)=>a+h.net,0);
 if(yr>375000&&!R.vat){R.vat=1;R.news.unshift(`${calN(o.cal-1)}: выручка за 12 месяцев превысила AED 375 000 — по закону нужно зарегистрироваться плательщиком VAT в FTA.`)}
 if(o.cash<0){R.dead=1;R.ph='end';finish(R,V)}
 else if(o.m>=12){R.ph='end';finish(R,V)}
 else{const e=pickEvent(V,R,o.cal);if(e)R.ev=e}
 persist('month');render()}
function insights(V,R,h){
 const out=[],sd=V.segs.find(s=>s.id===R.plan.seg);
 const paidN=h.paid,cacA=paidN>.5?h.mkt/paidN:null;
 const cpm=(h.price*(1-(sd.rtn||0))*(1-(sd.comm||0))-h.vcU)*R.T.segs[R.plan.seg].freq,ltv=cpm/Math.max(.03,1-h.ret);
 if(h.served<.9)out.push(['neg',`Потеряно ${pc(1-h.served)} спроса: ${V.stock?'не хватило товара на складе':'не хватило людей'}. Неудовлетворённые клиенты уходят — удержание падает.`]);
 if(!V.stock&&h.util<.5&&h.cap>0)out.push(['neg',`Мощность загружена на ${pc(h.util)}: ты платишь за простаивающих людей.`]);
 if(cacA&&ltv>0)out.push([ltv/cacA>=3?'pos':ltv/cacA<1?'neg':'',`CAC по факту ≈ ${fmt(cacA)}, LTV ≈ ${fmt(ltv)} → LTV/CAC = ${(ltv/cacA).toFixed(1)}${ltv/cacA<1?': каждый новый клиент стоит дороже, чем приносит.':ltv/cacA>=3?': можно масштабировать рекламу.':'.'}`]);
 if(cpm<=0)out.push(['neg','Вклад с клиента отрицательный: цена после комиссий и возвратов не покрывает переменные затраты.']);
 const burn=h.staffC+h.rent+h.fixed+h.mkt;if(h.cash<burn*2)out.push(['neg',`Денег осталось меньше чем на 2 месяца постоянных расходов (${fmt(burn)}/мес).`]);
 if(h.recv>h.cash*.5&&h.recv>5000)out.push(['',`В дебиторке ${fmt(h.recv)}: заработано, но ещё не получено.`]);
 if(V.stock&&h.stock>h.sold*2.5&&h.stock>50)out.push(['',`На складе ${num(h.stock)} шт. — запас на ${(h.stock/Math.max(1,h.sold)).toFixed(1)} мес., заморожено ≈ ${fmt(h.stock*h.vcU)}.`]);
 if(h.wom>h.newC*.25)out.push(['pos',`Сарафан приносит ${pc(h.wom/Math.max(1,h.newC))} новых клиентов — значит, сервис нравится.`]);
 return out}
function offer(R,V){
 const h=R.hist;if(h.length<3)return{no:'Инвесторы смотрят на динамику: приходи, когда будет минимум 3 месяца данных.'};
 if(R.raise||h.length-(R.lastRaise??-9)<3)return{no:'Ты недавно поднимал деньги — следующий раунд не раньше чем через 3 месяца.'};
 const l=h.slice(-3),rev=l[2].net,g=l[0].net>0?Math.pow(Math.max(.01,l[2].net/l[0].net),.5)-1:0;
 if(rev<12000&&g<.3)return{no:`Выручка ${fmt(rev)}/мес и рост ${pc(g)} в месяц — рано. Инвестору нужна тяга: рост 15–20% в месяц или выручка от AED 12 000.`};
 const mult=clamp(1.5+g*8+(l[2].profit>0?1:0),1.5,8),pre=Math.max(V.capital*1.2,rev*12*mult);
 return{pre,g,mult,opts:[.1,.15,.2,.25].map(x=>({x,amt:pre*x/(1-x)}))}}
function finish(R,V){
 const h=R.hist,last=h[h.length-1]||{profit:0,net:0,cash:R.ops.cash};
 const sd=V.segs.find(s=>s.id===R.snap.plan.seg),T=R.T,sg=T.segs[R.snap.plan.seg],p=R.snap.plan;
 const pi=(+p.price)/sg.wtp,conv=clamp(Math.exp(-V.elast*(pi-1)),.03,1.8);
 let bs=0,cs=0;V.chans.forEach(c=>{const b=+p.bud[c.id]||0,cac=T.cac[c.id][p.seg];if(b&&cac){bs+=b;cs+=b*cac/conv}});
 const real={cac:bs?cs/bs:null,ret:sg.ret*100,freq:sg.freq,vc:T.vc*(sd.vcM||1)};
 const g=R.snap.guess,cal=['cac','ret','freq','vc'].filter(k=>real[k]).map(k=>Math.min(1,Math.abs(+g[k]-real[k])/real[k]));
 const calErr=cal.length?cal.reduce((a,b)=>a+b,0)/cal.length:1;
 const tot=h.reduce((a,x)=>({paid:a.paid+x.paid,mkt:a.mkt+x.mkt}),{paid:0,mkt:0});
 const cpm=(last.price*(1-(sd.rtn||0))*(1-(sd.comm||0))-last.vcU)*sg.freq,ltv=cpm/Math.max(.03,1-(last.ret||.5)),cacA=tot.paid>1?tot.mkt/tot.paid:null;
 const growth=h.length>=6&&h[h.length-6].net>0?last.net/h[h.length-6].net:1;
 const val=R.dead?0:Math.max(0,last.net*12*clamp(1.5+(growth-1),1,6))*R.eq/100+Math.max(0,last.cash);
 const k=R.know,used=Object.keys(k.smoke).some(key=>{const[ch,s]=key.split('|');return s===p.seg&&(+p.bud[ch]||0)>0});
 const sc={surv:R.dead?0:20,
  econ:Math.round((last.profit>0?10:last.profit>-3000?4:0)+(cacA&&ltv>0?clamp(ltv/cacA/3,0,1)*10:0)+(growth>1.2?5:growth>1?2:0)),
  value:Math.round(clamp(Math.log(Math.max(1,val)/V.capital+1)/Math.log(4),0,1)*20),
  think:Math.round((k.intv[p.seg]?7:0)+(used?7:0)+(k.pilot[p.seg]?5:0)+(k.comps?3:0)+(1-calErr)*10+(R.notes.length>=4?3:R.notes.length>=2?1:0))};
 sc.total=sc.surv+sc.econ+sc.value+sc.think;
 R.res={sc,real,calErr,val,ltv,cacA,growth};
 const b=G.best[R.v];if(!b||sc.total>b)G.best[R.v]=sc.total}

/* ---------- графика ---------- */
const ART={
 cafe:c=>`<rect width="320" height="180" fill="${c}"/><g fill="rgba(0,0,0,.18)"><rect x="0" y="92" width="40" height="88"/><rect x="44" y="60" width="28" height="120"/><rect x="250" y="70" width="34" height="110"/><rect x="288" y="40" width="32" height="140"/><path d="M196 180V54l8-34 8 34v126z"/></g><g fill="#fff"><rect x="106" y="78" width="92" height="84" rx="10"/><path d="M198 96h14a18 18 0 0 1 0 36h-14v-10h14a8 8 0 0 0 0-16h-14z"/><rect x="94" y="160" width="128" height="8" rx="4"/></g><rect x="106" y="100" width="92" height="22" fill="${c}" opacity=".9"/><g fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".85"><path d="M130 66c-8-10 8-16 0-28"/><path d="M152 66c-8-10 8-16 0-28"/><path d="M174 66c-8-10 8-16 0-28"/></g>`,
 wash:c=>`<rect width="320" height="180" fill="${c}"/><g fill="rgba(0,0,0,.18)"><rect x="18" y="30" width="36" height="150"/><rect x="60" y="64" width="30" height="116"/><rect x="262" y="24" width="40" height="156"/></g><rect x="0" y="150" width="320" height="30" fill="rgba(0,0,0,.25)"/><g fill="#fff"><path d="M92 82h96l34 30v34H92z"/><rect x="198" y="90" width="18" height="18" fill="${c}" opacity=".6"/></g><g fill="#111"><circle cx="122" cy="148" r="14"/><circle cx="196" cy="148" r="14"/></g><g fill="#fff"><circle cx="122" cy="148" r="5"/><circle cx="196" cy="148" r="5"/></g><g fill="none" stroke="${c}" stroke-width="5"><circle cx="140" cy="114" r="18"/></g><path d="M130 114q10-8 20 0" fill="none" stroke="${c}" stroke-width="4"/>`,
 lunch:c=>`<rect width="320" height="180" fill="${c}"/><g fill="rgba(0,0,0,.18)"><path d="M228 180V60h70v120h-14v-60a21 21 0 0 0-42 0v60z"/><rect x="20" y="50" width="36" height="130"/></g><rect x="78" y="70" width="150" height="90" rx="12" fill="#fff"/><g fill="${c}" opacity=".85"><rect x="90" y="82" width="62" height="66" rx="6"/><rect x="160" y="82" width="56" height="30" rx="6"/><rect x="160" y="118" width="56" height="30" rx="6"/></g><g fill="#fff" opacity=".9"><circle cx="112" cy="104" r="8"/><circle cx="130" cy="124" r="10"/><circle cx="176" cy="97" r="6"/><circle cx="196" cy="133" r="7"/></g>`,
 noor:c=>`<rect width="320" height="180" fill="${c}"/><path d="M220 180V80a50 50 0 0 1 100 0v100z" fill="rgba(0,0,0,.18)"/><path d="M0 180V96a40 40 0 0 1 80 0v84z" fill="rgba(0,0,0,.12)"/><g fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"><path d="M160 30a10 10 0 1 1 10 10v10"/><path d="M170 50l-48 26h96z"/></g><path d="M128 78h84l24 98h-132z" fill="#fff"/><path d="M170 78v98" stroke="${c}" stroke-width="3" opacity=".5"/><g fill="${c}" opacity=".5"><circle cx="170" cy="96" r="3"/><circle cx="170" cy="112" r="3"/><circle cx="170" cy="128" r="3"/></g>`,
 custom:c=>`<rect width="320" height="180" fill="${c}"/><g stroke="rgba(255,255,255,.12)" stroke-width="1">${Array.from({length:16},(_,i)=>`<path d="M${i*20} 0v180"/>`).join('')}${Array.from({length:9},(_,i)=>`<path d="M0 ${i*20}h320"/>`).join('')}</g><g fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M136 128h48M140 142h40"/><path d="M146 114c-14-10-22-24-22-38a36 36 0 0 1 72 0c0 14-8 28-22 38z"/></g><g stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"><path d="M160 22v-10M104 44l-8-6M216 44l8-6M92 82H80M240 82h-12"/></g>`};
function cover(V){return`<svg viewBox="0 0 320 180" role="img" aria-label="${esc(V.name)}" preserveAspectRatio="xMidYMid slice">${(ART[V.id]||ART.custom)(V.color)}</svg>`}

function chart(R){
 const h=R.hist,fc=R.fc||[],W=640,H=220,pad=34;
 const ys=[0,...fc,...h.map(x=>x.cash)],mx=Math.max(...ys),mn=Math.min(...ys),sp=(mx-mn)||1;
 const x=i=>pad+i*(W-pad-10)/11,y=v=>12+(H-40)*(mx-v)/sp;
 const line=a=>a.map((v,i)=>(i?'L':'M')+x(i).toFixed(1)+' '+y(v).toFixed(1)).join('');
 const bars=h.map((m,i)=>{const bw=14,v=m.profit,y0=y(0),y1=y(Math.max(mn,Math.min(mx,v)));return`<rect x="${x(i)-bw/2}" y="${Math.min(y0,y1)}" width="${bw}" height="${Math.max(1,Math.abs(y1-y0))}" class="${v>=0?'bp':'bn'}"/>`}).join('');
 const sc=R.startCal||0,lbl=Array.from({length:12},(_,i)=>`<text x="${x(i)}" y="${H-6}" text-anchor="middle">${MON[calI(sc+i)].slice(0,3)}</text>`).join('');
 return`<svg class="vs-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Касса: прогноз и факт">
 <line x1="${pad}" x2="${W-10}" y1="${y(0)}" y2="${y(0)}" class="z"/><text x="2" y="${y(0)+4}" class="ax">0</text><text x="2" y="${y(mx)+10}" class="ax">${fk(mx)}</text>${mn<0?`<text x="2" y="${y(mn)}" class="ax">${fk(mn)}</text>`:''}
 ${bars}${fc.length?`<path d="${line(fc)}" class="fc"/>`:''}${h.length?`<path d="${line(h.map(m=>m.cash))}" class="ac"/>${h.map((m,i)=>`<circle cx="${x(i)}" cy="${y(m.cash)}" r="4" class="ac-d"/>`).join('')}`:''}${lbl}</svg>
 <div class="vs-legend"><span class="l-ac">Касса по факту</span><span class="l-fc">Твой прогноз</span><span class="l-b">Прибыль месяца</span></div>`}

/* ---------- экраны ---------- */
function steps(R){const ph=['disc','plan','ops','end'],n=['Разведка','Бизнес-план','12 месяцев','Разбор'],i=ph.indexOf(R.ph==='disc'&&ui.sub==='plan'?'plan':R.ph);
 return`<ol class="vs-steps">${n.map((t,j)=>`<li class="${j<i?'s-done':j===i?'s-cur':''}"><i></i><span>${t}</span></li>`).join('')}</ol>`}

function hub(){
 const card=V=>{const R=G.runs[V.id],b=G.best[V.id];
  const st=!R?'Не начат':R.ph==='disc'?`Разведка · неделя ${R.wk} из ${MAXW}`:R.ph==='ops'?`Работает · месяц ${R.hist.length+1} из 12`:R.dead?'Закрылся: кассовый разрыв':`Завершён · ${R.res.sc.total} баллов`;
  return`<article class="vs-card" style="--vc:${V.color}"><div class="vs-cov">${cover(V)}</div><div class="vs-cb"><span class="vs-tag">${esc(V.tag)}</span><h3>${esc(V.name)}</h3><p>${esc(V.brief.split('. ').slice(0,2).join('. '))}.</p>
  <dl class="vs-facts"><div><dt>Капитал</dt><dd>${fk(V.capital)}</dd></div><div><dt>Запуск</dt><dd>${fk(V.setup)}</dd></div><div><dt>Рекорд</dt><dd>${b!=null?b+'/100':'—'}</dd></div></dl>
  <p class="vs-st">${st}</p><div class="row">${R&&R.ph!=='end'?`<button class="btn primary" data-a="open" data-id="${V.id}">Продолжить</button><button class="btn sm" data-a="restart" data-id="${V.id}">Заново</button>`:`<button class="btn primary" data-a="start" data-id="${V.id}">${R?'Новая попытка':'Начать проект'}</button>${R?`<button class="btn sm" data-a="open" data-id="${V.id}">Разбор</button>`:''}`}</div></div></article>`};
 const cv=G.custom?customVen(G.custom):null;
 return`<div class="vs-how">${[['01','Разведка','Интервью, smoke-тест, пилот. Каждая неделя стоит денег и времени до сезона.'],['02','Бизнес-план','Канва, цена, команда, бюджет и твои допущения. Модель строит прогноз кассы.'],['03','12 месяцев','Рынок живёт по скрытым цифрам. Ты видишь P&L, метрики и события, меняешь решения.'],['04','Разбор','Прогноз против факта, ошибка в допущениях и досье проекта для портфолио.']].map(s=>`<div><b></b><h4>${s[1]}</h4><p>${s[2]}</p></div>`).join('')}</div>
 <h2 class="vs-h2">Проекты</h2><div class="vs-cards">${VEN.map(card).join('')}
 <article class="vs-card vs-own" style="--vc:#0e7c86"><div class="vs-cov">${cover({id:'custom',name:'Своя идея',color:'#0e7c86'})}</div><div class="vs-cb"><span class="vs-tag">Свой проект</span><h3>${cv?esc(cv.name):'Своя идея'}</h3><p>Опиши свою бизнес-идею и свои цифры. Рынок возьмёт их и добавит то, что обычно случается с оптимизмом основателей.</p>
 <p class="vs-st">${G.runs.custom?(G.runs.custom.ph==='end'?`Завершён · ${G.runs.custom.res.sc.total} баллов`:'В работе'):'Не начат'}</p>
 <div class="row"><button class="btn primary" data-a="custom">${cv?'Изменить идею':'Описать идею'}</button>${G.runs.custom&&G.runs.custom.ph!=='end'?`<button class="btn sm" data-a="open" data-id="custom">Продолжить</button>`:''}</div></div></article></div>`}

function customForm(){
 const c=G.custom||{name:'',what:'',pitch:'',cust:'',unit:'заказ',price:150,vc:60,freq:1,ret:80,size:3000,capital:80000,setup:30000,rent:0,fixed:4000,role:'сотрудник',sal:5000,cap:300,stock:0,dso:0,ch:{ig:120}};
 ui.cf=ui.cf||JSON.parse(JSON.stringify(c));const f=ui.cf;
 const inp=(k,l,t='text',h='')=>`<label class="vs-f"><span>${l}</span><input data-cf="${k}" type="${t}" value="${esc(f[k])}" ${t==='number'?'min="0" step="any"':''}>${h?`<small>${h}</small>`:''}</label>`;
 return`<button class="lnk" data-a="hub">← Все проекты</button><h2 class="vs-h2">Своя идея</h2><p class="mut">Пиши честно, как для инвестора. Все суммы — в AED. После запуска ты увидишь, где твои цифры разошлись с рынком.</p>
 <div class="vs-form"><fieldset><legend>Идея</legend>${inp('name','Название')}${inp('what','Что это в одной строке','text','например: «доставка домашней еды для студентов»')}<label class="vs-f wide"><span>Питч: проблема → решение → почему ты</span><textarea data-cf="pitch" rows="3">${esc(f.pitch)}</textarea></label>${inp('cust','Кто клиент')}${inp('unit','Что продаёшь (единица)','text','заказ, подписка, урок…')}</fieldset>
 <fieldset><legend>Экономика единицы</legend>${inp('price','Цена за единицу','number')}${inp('vc','Переменные затраты на единицу','number','продукты, упаковка, комиссия, доставка')}${inp('freq','Покупок на клиента в месяц','number')}${inp('ret','Удержание клиентов в месяц, %','number','90 = уходит 10% в месяц')}${inp('size','Сколько клиентов можно достать','number','реалистично в твоём районе/нише')}${inp('dso','Оплата через, мес.','number','0 — сразу, 1–2 — B2B со счётом')}<label class="vs-f"><span><input type="checkbox" data-cf="stock" ${f.stock?'checked':''}> Товарный бизнес: закупаю запас заранее</span></label></fieldset>
 <fieldset><legend>Затраты</legend>${inp('capital','Стартовый капитал','number')}${inp('setup','Стоимость запуска','number')}${inp('rent','Аренда в месяц','number')}${inp('fixed','Прочие постоянные в месяц','number')}${inp('role','Ключевая роль')}${inp('sal','Полная стоимость сотрудника в месяц','number','зарплата + виза + страховка')}${inp('cap','Единиц в месяц на сотрудника','number')}</fieldset>
 <fieldset><legend>Каналы и твоя оценка CAC</legend>${LIB.map(l=>`<label class="vs-f vs-chk"><span><input type="checkbox" data-cfch="${l.id}" ${f.ch[l.id]?'checked':''}> ${l.n}</span><input type="number" min="1" data-cfcac="${l.id}" value="${esc(f.ch[l.id]||l.cac)}" aria-label="CAC ${l.n}"></label>`).join('')}</fieldset></div>
 <div class="row"><button class="btn primary big" data-a="cfsave">Сохранить и начать</button><span class="mut sm" id="cferr"></span></div>`}

function know(V,R){
 const k=R.know,notes=[];
 if(k.comps)notes.push(['Конкуренты',`<ul>${V.comps.map(c=>`<li>${esc(c)}</li>`).join('')}</ul>`]);
 Object.entries(k.intv).forEach(([s,x])=>{const sd=V.segs.find(z=>z.id===s);notes.push([`Интервью · ${sd.n}`,`<blockquote>${sd.q.map(esc).join('<br>')}</blockquote><p>Боль: <b>${x.pain}</b>. Готовы платить: <b>${fmt(x.w[0])}–${fmt(x.w[1])}</b>. Частота: <b>${x.f[0].toFixed(x.f[0]<5?1:0)}–${x.f[1].toFixed(x.f[1]<5?1:0)}</b> ${esc(V.units)} в месяц.${x.bad?' <span class="neg">Часть вопросов была гипотетической — данные размыты.</span>':''}</p>`])});
 Object.entries(k.smoke).forEach(([key,x])=>{const[ch,s]=key.split('|');notes.push([`Smoke · ${V.chans.find(c=>c.id===ch).n}`,x.none?`<p>Канал почти не доходит до сегмента «${esc(V.segs.find(z=>z.id===s).n)}». Деньги сюда — впустую.</p>`:`<p>Сегмент «${esc(V.segs.find(z=>z.id===s).n)}», цена ${fmt(x.price)}: CAC ≈ <b>${fmt(x.r[0])}–${fmt(x.r[1])}</b>. При другой цене он будет другим.</p>`])});
 Object.entries(k.pilot).forEach(([s,x])=>{const sd=V.segs.find(z=>z.id===s);notes.push([`Пилот · ${sd.n}`,`<p>Удержание в месяц: <b>${pc(x.ret[0])}–${pc(x.ret[1])}</b>. Переменные затраты: <b>${fmt(x.vc[0])}–${fmt(x.vc[1])}</b> на ${esc(V.unit)}. Частота: <b>${x.f[0].toFixed(1)}–${x.f[1].toFixed(1)}</b>.</p>`])});
 return notes.length?`<div class="vs-board">${notes.map((n,i)=>`<div class="vs-note" style="--r:${[-1.2,.8,-.5,1.1][i%4]}deg"><h4>${esc(n[0])}</h4>${n[1]}</div>`).join('')}</div>`:`<div class="vs-empty">Пока ты знаешь только то, что придумал сам. Проведи эксперименты: каждый добавит сюда факты о рынке.</div>`}

function disc(V,R){
 const left=MAXW-R.wk;
 const expCard=e=>{const c=expCost(V,e.id),open=ui.open===e.id,dis=c.wk>left||c.cost>R.cash;
  const what=e.id==='pilot'?`${e.what} Формат: ${V.pilot.d}.`:e.what;
  const segSel=`<label class="vs-f"><span>Сегмент</span><select data-ff="seg">${V.segs.map(s=>`<option value="${s.id}" ${(ui.f||{}).seg===s.id?'selected':''}>${esc(s.n)}</option>`).join('')}</select></label>`;
  let form='';
  if(open){const f=ui.f;
   if(e.id==='comps')form=`<label class="vs-f wide"><span>Чем ты будешь отличаться? Почему к тебе придут, если рядом уже есть альтернатива? (2–3 предложения)</span><textarea data-ff="diff" rows="3">${esc(f.diff||'')}</textarea></label>`;
   if(e.id==='intv')form=`${segSel}<label class="vs-f wide"><span>Гипотеза: «Я думаю, что [кто] страдает от [чего], потому что…»</span><textarea data-ff="hyp" rows="2">${esc(f.hyp||'')}</textarea></label>
    ${[1,2,3].map(i=>`<label class="vs-f wide"><span>Вопрос ${i}</span><input data-ff="q${i}" value="${esc(f['q'+i]||'')}"><small class="vs-qc" id="qc${i}"></small></label>`).join('')}
    <div class="hint">Mom Test: спрашивай о прошлом поведении («когда последний раз…», «как ты решаешь это сейчас», «сколько тратишь»), а не о будущем («купил бы?», «нравится идея?»). Люди вежливы и врут про будущее.</div>`;
   if(e.id==='smoke')form=`<label class="vs-f"><span>Канал</span><select data-ff="ch">${V.chans.map(c=>`<option value="${c.id}" ${f.ch===c.id?'selected':''}>${esc(c.n)}</option>`).join('')}</select></label>${segSel}<label class="vs-f"><span>Тестовая цена, AED</span><input type="number" min="1" data-ff="price" value="${esc(f.price||'')}"></label>`;
   if(e.id==='pilot')form=segSel;
   form=`<div class="vs-xform">${form}<div class="row"><button class="btn primary" data-a="runexp" data-id="${e.id}" id="runexp">Провести · ${c.wk} нед.${c.cost?' · '+fmt(c.cost):''}</button><button class="btn sm" data-a="closeexp">Отмена</button></div></div>`}
  return`<div class="vs-exp ${open?'open':''}"><div class="vs-exph"><div><h4>${e.n}</h4><p>${what}</p></div><div class="vs-cost"><b>${c.wk} нед.</b><span>${c.cost?fmt(c.cost):'бесплатно'}</span></div></div>${open?form:`<button class="btn sm" data-a="openexp" data-id="${e.id}" ${dis?'disabled':''}>${dis?(c.wk>left?'Не успеешь до запуска':'Не хватает денег'):'Спланировать'}</button>`}</div>`};
 return`${steps(R)}<div class="vs-two"><div>
  <div class="vs-brief" style="--vc:${V.color}"><div class="vs-cov sm">${cover(V)}</div><div><span class="vs-tag">${esc(V.tag)}</span><h2>${esc(V.name)}</h2><p>${esc(V.brief)}</p><p class="vs-goal"><b>Цель:</b> ${esc(V.goal)}</p></div></div>
  <div class="vs-clock"><div><span>Касса</span><b>${fmt(R.cash)}</b></div><div><span>Неделя</span><b>${R.wk} / ${MAXW}</b></div><div><span>Запуск не раньше</span><b>${calN(Math.floor(R.wk/4.3))}</b></div><div><span>Каждая неделя</span><b>${fmt(V.preWeek)}</b></div></div>
  <div class="vs-wk">${Array.from({length:MAXW},(_,i)=>`<i class="${i<R.wk?'on':''}"></i>`).join('')}</div>
  <h3 class="vs-h3">Доска фактов</h3>${know(V,R)}
  ${R.log.length?`<h3 class="vs-h3">Журнал</h3><ul class="vs-log">${R.log.map(l=>`<li><b>Нед. ${l.wk}</b> ${esc(l.t)}</li>`).join('')}</ul>`:''}
 </div><div><h3 class="vs-h3">Эксперименты</h3><p class="mut sm">Время ограничено: запуск — не позже 12-й недели, и каждая неделя отодвигает старт ближе к лету. Выбирай, какое допущение самое рискованное.</p>${EXP.map(expCard).join('')}
  <div class="vs-go"><p>Готов? План можно писать в любой момент и вернуться к экспериментам до запуска.</p><button class="btn primary big" data-a="toplan">К бизнес-плану →</button></div></div></div>`}

const CANVAS=[['seg','Сегменты клиентов','Кто именно платит? Чем он занят в 10 утра?'],['val','Ценность','Какую боль снимаешь и почему лучше текущего решения'],['chn','Каналы','Как клиент узнаёт, покупает и получает'],['rel','Отношения','Самообслуживание, подписка, личный менеджер…'],['rev','Доходы','За что и как платят: разово, подписка, комиссия'],['res','Ключевые ресурсы','Люди, место, лицензии, бренд'],['act','Ключевые действия','Что команда делает каждый день'],['par','Партнёры','Поставщики, площадки, агрегаторы'],['cost','Структура затрат','Главные постоянные и переменные затраты']];

function plan(V,R){
 const p=R.plan,g=R.guess,sd=V.segs.find(s=>s.id===p.seg);
 const segHint=s=>{const k=R.know.intv[s.id];return k?` · интервью: ${fmt(k.w[0])}–${fmt(k.w[1])}`:''};
 return`${steps(R)}<div class="vs-two plan"><div>
  <h3 class="vs-h3">1. Бизнес-модель (канва)</h3><div class="vs-canvas">${CANVAS.map(c=>`<label class="c-${c[0]}"><b>${c[1]}</b><textarea data-f="canvas.${c[0]}" placeholder="${esc(c[2])}" rows="3">${esc(R.canvas[c[0]]||'')}</textarea></label>`).join('')}</div>
  <h3 class="vs-h3">2. Решения</h3><div class="vs-form flat">
  <label class="vs-f wide"><span>Сегмент</span><select data-f="plan.seg"><option value="">— выбери —</option>${V.segs.map(s=>`<option value="${s.id}" ${p.seg===s.id?'selected':''}>${esc(s.n)} — ${esc(s.d)} (рынок ≈ ${num(s.size)})${segHint(s)}</option>`).join('')}</select></label>
  ${V.locs?`<label class="vs-f wide"><span>Локация</span><select data-f="plan.loc"><option value="">— выбери —</option>${V.locs.map(l=>`<option value="${l.id}" ${p.loc===l.id?'selected':''}>${esc(l.n)} — ${esc(l.d)}, аренда ${fmt(l.rent)}/мес</option>`).join('')}</select></label>`:''}
  <label class="vs-f"><span>Цена за ${esc(V.unit)}, AED</span><input type="number" min="1" data-f="plan.price" value="${esc(p.price)}"></label>
  <label class="vs-f"><span>Команда: ${esc(V.staff.n)} (${fmt(V.staff.sal)}/мес)</span><input type="number" min="0" step="1" data-f="plan.staff" value="${esc(p.staff)}"><small>${esc(V.staff.d)}</small></label>
  ${V.stock?`<label class="vs-f"><span>Стартовая партия, шт.</span><input type="number" min="0" step="10" data-f="plan.stock0" value="${esc(p.stock0)}"><small>оплачивается при запуске, ~${fmt(V.vc*((sd&&sd.vcM)||1))} за шт.</small></label>`:''}
  <div class="vs-f wide"><span>Маркетинг в месяц, AED</span><div class="vs-bud">${V.chans.map(c=>`<label><span>${esc(c.n)}${c.lag?' <em>эффект через месяц</em>':''}${p.seg&&!c.cac[p.seg]?' <em class="neg">не доходит до сегмента</em>':''}</span><input type="number" min="0" step="100" data-f="plan.bud.${c.id}" value="${esc(p.bud[c.id]||'')}"></label>`).join('')}</div></div></div>
  <h3 class="vs-h3">3. Твои допущения</h3><p class="mut sm">Запиши, во что ты веришь. Модель построит по ним прогноз кассы, а после года ты сравнишь их с реальностью. Опирайся на доску фактов.</p>
  <div class="vs-form flat">
  <label class="vs-f"><span>CAC: стоимость нового клиента, AED</span><input type="number" min="1" data-f="guess.cac" value="${esc(g.cac)}"></label>
  <label class="vs-f"><span>Удержание в месяц, %</span><input type="number" min="1" max="99" data-f="guess.ret" value="${esc(g.ret)}"><small>80 = каждый месяц уходит 20%</small></label>
  <label class="vs-f"><span>${esc(V.units[0].toUpperCase()+V.units.slice(1))} на клиента в месяц</span><input type="number" min="0" step="any" data-f="guess.freq" value="${esc(g.freq)}"></label>
  <label class="vs-f"><span>Переменные затраты на ${esc(V.unit)}, AED</span><input type="number" min="0" step="any" data-f="guess.vc" value="${esc(g.vc)}"></label></div>
  <div class="vs-know-mini"><details><summary>Доска фактов (${Object.keys(R.know.intv).length+Object.keys(R.know.smoke).length+Object.keys(R.know.pilot).length+(R.know.comps?1:0)})</summary>${know(V,R)}</details></div>
 </div><aside class="vs-side"><div id="vs-calc">${calc(V,R)}</div></aside></div>`}

function calc(V,R){
 const p=R.plan,g=R.guess,sd=V.segs.find(s=>s.id===p.seg),errs=launchCheck(V,R);
 const loc=V.locs&&V.locs.find(l=>l.id===p.loc),rent=loc?loc.rent:(V.rent||0);
 const mkt=V.chans.reduce((a,c)=>a+(c.cac[p.seg]?(+p.bud[c.id]||0):0),0),fixed=rent+(+p.staff||0)*V.staff.sal+V.fixed+mkt;
 let ue='<p class="mut">Выбери сегмент, цену и запиши допущения — здесь появится экономика.</p>';
 if(sd&&+p.price>0&&+g.vc>=0&&+g.freq>0){
  const net=+p.price*(1-(sd.rtn||0))*(1-(sd.comm||0)),cu=net-(+g.vc),cpm=cu*(+g.freq),ret=clamp(+g.ret/100||0,0,.99),ltv=ret?cpm/(1-ret):cpm,cac=+g.cac||0;
  const be=cpm>0?fixed/cpm:Infinity;
  ue=`<dl class="vs-ue"><div><dt>Цена${sd.comm?' после комиссии':''}${sd.rtn?' и возвратов':''}</dt><dd>${fmt(net)}</dd></div><div><dt>Вклад с ${esc(V.unit)}</dt><dd class="${cu>0?'pos':'neg'}">${fmt(cu)} <small>(${net>0?pc(cu/net):'—'})</small></dd></div>
  <div><dt>Вклад с клиента в месяц</dt><dd>${fmt(cpm)}</dd></div><div><dt>LTV</dt><dd>${fmt(ltv)}</dd></div><div><dt>LTV / CAC</dt><dd class="${cac&&ltv/cac>=3?'pos':cac&&ltv/cac<1?'neg':''}">${cac?(ltv/cac).toFixed(1):'—'}</dd></div><div><dt>Окупаемость клиента</dt><dd>${cac&&cpm>0?(cac/cpm).toFixed(1)+' мес.':'—'}</dd></div>
  <div><dt>Мощность: ${esc(V.staff.n)} × ${+p.staff||0}</dt><dd>${V.stock?'по складу':num((+p.staff||0)*V.staff.cap)+' '+esc(V.units)+' ≈ '+num((+p.staff||0)*V.staff.cap/(+g.freq))+' клиентов'}</dd></div><div><dt>Постоянные в месяц</dt><dd>${fmt(fixed)}</dd></div><div><dt>Точка безубыточности</dt><dd>${isFinite(be)?num(be)+' клиентов':'недостижима'}</dd></div></dl>`}
 const fc=errs.length?null:forecast(V,R);
 let fch='';if(fc){const mn=Math.min(...fc.map(m=>m.cash)),be=fc.findIndex(m=>m.profit>0);
  fch=`${chart({hist:[],fc:fc.map(m=>m.cash),startCal:Math.floor(R.wk/4.3)})}<p class="sm">По твоему прогнозу: минимум кассы <b class="${mn<0?'neg':''}">${fmt(mn)}</b>, первый прибыльный месяц — <b>${be>=0?calN(Math.floor(R.wk/4.3)+be):'не в этом году'}</b>.${mn<0?' <span class="neg">Даже по своему плану ты уходишь в минус.</span>':''}</p>`}
 return`<div class="vs-calc"><h3>Юнит-экономика</h3>${ue}<h3>Прогноз кассы на 12 месяцев</h3>${fch||'<p class="mut sm">Появится, когда план будет заполнен.</p>'}
 ${errs.length?`<ul class="vs-errs">${errs.map(e=>`<li>${esc(e)}</li>`).join('')}</ul>`:''}
 <div class="row"><button class="btn sm" data-a="todisc">← К экспериментам</button><button class="btn primary big" data-a="launch" ${errs.length?'disabled':''}>Запустить · ${fmt(V.setup)}</button></div>
 <p class="mut sm">Запуск: ${esc(V.setupD)}. После запуска вернуться к разведке нельзя.</p></div>`}

function ops(V,R){
 const o=R.ops,h=R.hist,l=h[h.length-1],sd=V.segs.find(s=>s.id===R.plan.seg),p=R.plan;
 const kp=(n,v,c='')=>`<div><span>${n}</span><b class="${c}">${v}</b></div>`;
 const burn=(+p.staff)*V.staff.sal+(V.locs?V.locs.find(x=>x.id===p.loc).rent:V.rent||0)+V.fixed+V.chans.reduce((a,c)=>a+(c.cac[p.seg]?(+p.bud[c.id]||0):0),0);
 const of=ui.offer;
 const ev=R.ev?`<div class="vs-ev"><span class="vs-tag">Событие · ${calN(o.cal)}</span><h3>${esc(R.ev.t)}</h3><p>${esc(R.ev.d)}</p>${R.ev.ch?`<div class="vs-ch">${R.ev.ch.map((c,i)=>`<button class="btn" data-a="evch" data-id="${i}">${esc(c.t)}${c.cash?` <small>${fmt(c.cash)}</small>`:''}</button>`).join('')}</div>`:'<p class="mut sm">Учтено в следующем месяце.</p>'}</div>`:'';
 const pl=l?`<table class="vs-pl"><tbody>
  <tr><td>Выручка (${num(l.sold)} ${esc(V.units)} × ${fmt(l.price)})</td><td>${fmt(l.gross)}</td></tr>${l.retn?`<tr><td>Возвраты</td><td class="neg">${fmt(-l.retn)}</td></tr>`:''}${l.comm?`<tr><td>Комиссия агрегатора</td><td class="neg">${fmt(-l.comm)}</td></tr>`:''}
  <tr><td>Переменные затраты</td><td class="neg">${fmt(-l.cogs)}</td></tr><tr><td>Команда</td><td class="neg">${fmt(-l.staffC)}</td></tr>${l.rent?`<tr><td>Аренда</td><td class="neg">${fmt(-l.rent)}</td></tr>`:''}
  <tr><td>Прочие постоянные</td><td class="neg">${fmt(-l.fixed)}</td></tr><tr><td>Маркетинг</td><td class="neg">${fmt(-l.mkt)}</td></tr>${l.other?`<tr><td>Разовые расходы</td><td class="neg">${fmt(-l.other)}</td></tr>`:''}
  <tr class="tot"><td>Прибыль месяца</td><td class="${l.profit>=0?'pos':'neg'}">${fmt(l.profit)}</td></tr>
  <tr><td>Поступило денег</td><td>${fmt(l.cin)}</td></tr>${l.recv>1?`<tr><td>Ждём оплаты (дебиторка)</td><td>${fmt(l.recv)}</td></tr>`:''}${l.orderC?`<tr><td>Закупка товара</td><td class="neg">${fmt(-l.orderC)}</td></tr>`:''}${l.inj?`<tr><td>Инвестиции</td><td class="pos">${fmt(l.inj)}</td></tr>`:''}</tbody></table>
  <div class="vs-met">${[['Новые клиенты',num(l.newC),`реклама ${num(l.paid)} · ${V.locs?`проходящие ${num(l.walk)} · `:''}сарафан ${num(l.wom)}`],['Ушли',num(l.churn),`удержание ${pc(l.ret)}`],['Активные клиенты',num(l.active),''],['Спрос / продано',`${num(l.demand)} / ${num(l.sold)}`,V.stock?`склад ${num(l.stock)} шт.`:`загрузка ${pc(l.util)}`],['Довольство',pc(l.sat),'влияет на удержание и сарафан']].map(m=>`<div><span>${m[0]}</span><b>${m[1]}</b><small>${m[2]}</small></div>`).join('')}</div>
  ${l.ins.length?`<ul class="vs-ins">${l.ins.map(i=>`<li class="${i[0]}">${esc(i[1])}</li>`).join('')}</ul>`:''}`:`<div class="vs-empty">Первый месяц впереди. Проверь решения справа и жми «Прожить месяц».</div>`;
 return`${steps(R)}<div class="vs-kpi">${kp('Месяц',`${h.length+1} / 12 · ${calN(o.cal)}`)}${kp('Касса',fmt(o.cash),o.cash<burn*2?'neg':'')}${kp('Выручка',l?fmt(l.net):'—')}${kp('Прибыль',l?fmt(l.profit):'—',l?(l.profit>=0?'pos':'neg'):'')}${kp('Клиенты',l?num(l.active):'0')}${kp('Доля основателя',R.eq.toFixed(1)+'%')}</div>
 <div class="vs-two ops"><div>${ev}<div class="vs-panel">${chart(R)}</div><div class="vs-panel"><h3 class="vs-h3">${l?`Отчёт: ${calN(l.cal)}`:'Отчёт'}</h3>${pl}</div>
  ${R.news.length?`<div class="vs-panel"><h3 class="vs-h3">Новости</h3><ul class="vs-log">${R.news.slice(0,8).map(n=>`<li>${esc(n)}</li>`).join('')}</ul></div>`:''}</div>
 <aside class="vs-side"><div class="vs-panel vs-dec"><h3>Решения на ${calN(o.cal)}</h3>
  <label class="vs-f"><span>Цена, AED</span><input type="number" min="1" data-f="plan.price" value="${esc(p.price)}"></label>
  <label class="vs-f"><span>${esc(V.staff.n)}: ${fmt(V.staff.sal)}/мес каждый</span><input type="number" min="0" step="1" data-f="plan.staff" value="${esc(p.staff)}"></label>
  ${V.stock?`<label class="vs-f"><span>Заказать у фабрики, шт. <em>придёт через месяц</em></span><input type="number" min="0" step="10" data-f="plan.order" value="${esc(p.order)}"><small>≈ ${fmt(R.T.vc*(sd.vcM||1))} за шт. · на складе ${num(o.stock)} · в пути ${num(o.inbound)}</small></label>`:''}
  <div class="vs-bud">${V.chans.filter(c=>c.cac[p.seg]).map(c=>`<label><span>${esc(c.n)}</span><input type="number" min="0" step="100" data-f="plan.bud.${c.id}" value="${esc(p.bud[c.id]||'')}"></label>`).join('')}</div>
  <p class="sm mut">Постоянные расходы: <b>${fmt(burn)}</b>/мес · хватит на <b>${burn?(o.cash/burn).toFixed(1):'∞'}</b> мес. без выручки</p>
  <label class="vs-f wide"><span>Журнал решений: почему ты это меняешь?</span><textarea data-note rows="2" placeholder="Например: подняла цену на 10% — удержание держится, а LTV/CAC ниже 2">${esc(ui.note||'')}</textarea></label>
  <button class="btn primary big" data-a="month" ${R.ev&&R.ev.ch?'disabled':''}>Прожить месяц →</button>${R.ev&&R.ev.ch?'<p class="sm neg">Сначала реши, что делать с событием.</p>':''}</div>
  <div class="vs-panel"><h3>Инвестор</h3>${of?(of.no?`<p class="sm">${esc(of.no)}</p>`:`<p class="sm">Оценка до денег: <b>${fmt(of.pre)}</b> (рост ${pc(of.g)}/мес, мультипликатор ${of.mult.toFixed(1)}× годовой выручки). Деньги придут через месяц.</p><div class="vs-ch">${of.opts.map((x,i)=>`<button class="btn sm" data-a="raise" data-id="${i}">${fmt(x.amt)} за ${pc(x.x)}</button>`).join('')}</div>`):`<p class="sm mut">Деньги ускоряют рост, но ты отдаёшь долю. Инвестор смотрит на рост выручки за последние 3 месяца.</p><button class="btn sm" data-a="pitch">Показать цифры инвестору</button>`}${R.raise?`<p class="sm pos">Ждём ${fmt(R.raise.amt)} в следующем месяце.</p>`:''}</div>
  <div class="vs-panel"><h3>Пивот сегмента</h3><p class="sm mut">Сменить клиента дорого: ${fmt(V.setup*.15)} и 70% текущих клиентов уйдут.</p><div class="row"><select id="pv">${V.segs.filter(s=>s.id!==p.seg).map(s=>`<option value="${s.id}">${esc(s.n)}</option>`).join('')}</select><button class="btn sm" data-a="pivot">Пивот</button></div></div>
 </aside></div>`}

function end(V,R){
 const r=R.res,sc=r.sc,g=R.snap.guess,h=R.hist,last=h[h.length-1];
 const row=(n,k,f)=>{const a=+g[k],b=r.real[k];if(!b)return'';const e=Math.abs(a-b)/b;return`<tr><td>${n}</td><td>${f(a)}</td><td>${f(b)}</td><td class="${e<.2?'pos':e>.5?'neg':''}">${a>b?'+':'−'}${pc(e)}</td></tr>`};
 const sum=h.reduce((a,x)=>({rev:a.rev+x.net,pr:a.pr+x.profit,mkt:a.mkt+x.mkt}),{rev:0,pr:0,mkt:0});
 return`${steps(R)}<div class="vs-verdict ${R.dead?'dead':''}" style="--vc:${V.color}"><div><span class="vs-tag">${R.dead?`Кассовый разрыв · ${calN(last.cal)}`:'Год позади'}</span><h2>${esc(V.name)}: ${sc.total} / 100</h2>
 <p>${R.dead?'Бизнес не умер от убытков — он умер, когда кончились деньги. Это разные вещи, и в разборе видно, где разрыв стал неизбежным.':last.profit>0?'Ты вышел на прибыльный месяц. Теперь посмотри, насколько твой план совпал с реальностью.':'Ты выжил, но прибыли пока нет. Посмотри, какое допущение подвело сильнее всего.'}</p></div>
 <div class="vs-score">${[['Выживание',sc.surv,20],['Экономика',sc.econ,25],['Стоимость доли',sc.value,20],['Мышление основателя',sc.think,35]].map(s=>`<div><span>${s[0]}</span><b>${s[1]}<small>/${s[2]}</small></b><i style="--w:${s[1]/s[2]*100}%"></i></div>`).join('')}</div></div>
 <div class="vs-two"><div><div class="vs-panel">${chart(R)}</div>
 <div class="vs-panel"><h3 class="vs-h3">Допущения против реальности</h3><table class="vs-pl"><thead><tr><th></th><th>Ты</th><th>Рынок</th><th>Ошибка</th></tr></thead><tbody>
 ${row('CAC',  'cac',x=>fmt(x))}${row('Удержание в месяц','ret',x=>Math.round(x)+'%')}${row(`${V.units} на клиента`,'freq',x=>x.toFixed(x<5?2:0))}${row('Переменные затраты','vc',x=>fmt(x))}</tbody></table>
 <p class="sm">Средняя ошибка допущений: <b>${pc(r.calErr)}</b>. ${r.calErr<.2?'Отличная калибровка: эксперименты сработали.':r.calErr<.4?'Неплохо, но одно-два допущения были мимо.':'Большой разрыв: план строился на вере, а не на данных.'}</p></div>
 <div class="vs-panel"><h3 class="vs-h3">Итоги года</h3><dl class="vs-ue"><div><dt>Выручка</dt><dd>${fmt(sum.rev)}</dd></div><div><dt>Прибыль за период</dt><dd class="${sum.pr>=0?'pos':'neg'}">${fmt(sum.pr)}</dd></div><div><dt>Маркетинг</dt><dd>${fmt(sum.mkt)}</dd></div><div><dt>CAC по факту</dt><dd>${r.cacA?fmt(r.cacA):'—'}</dd></div><div><dt>LTV</dt><dd>${fmt(r.ltv)}</dd></div><div><dt>Доля основателя</dt><dd>${R.eq.toFixed(1)}%</dd></div><div><dt>Стоимость твоей доли + касса</dt><dd>${fmt(r.val)}</dd></div><div><dt>Экспериментов до запуска</dt><dd>${R.log.length-1}</dd></div></dl></div></div>
 <aside class="vs-side"><div class="vs-panel"><h3>Что знают опытные основатели</h3><ol class="vs-les">${V.lessons.map(l=>`<li>${esc(l)}</li>`).join('')}</ol></div>
 <div class="vs-panel"><h3>Твои 3 вывода</h3><p class="sm mut">Что бы ты сделал иначе в настоящем бизнесе? Это и есть результат проекта.</p><textarea data-f="refl" rows="6" placeholder="1. …&#10;2. …&#10;3. …">${esc(R.refl||'')}</textarea></div>
 <div class="row"><button class="btn primary" data-a="dossier">Досье проекта</button><button class="btn" data-a="start" data-id="${R.v}">Новая попытка</button><button class="btn sm" data-a="hub">Все проекты</button></div></aside></div>
 ${ui.dossier?dossier(V,R):''}`}

function dossier(V,R){
 const c=R.canvas,h=R.hist,r=R.res,p=R.snap.plan,sd=V.segs.find(s=>s.id===p.seg);
 return`<section class="vs-dossier" id="dossier"><div class="vs-dh"><div><span class="vs-tag">Досье проекта · UOWD Prep</span><h2>${esc(V.name)}</h2><p>${esc(V.tag)} · ${calN(h[0].cal)} — ${calN(h[h.length-1].cal)}</p></div><button class="btn sm noprint" data-a="print">Печать / PDF</button></div>
 <h4>Бизнес-модель</h4><div class="vs-dcanvas">${CANVAS.map(k=>`<div><b>${k[1]}</b><p>${esc(c[k[0]]||'—')}</p></div>`).join('')}</div>
 <h4>Ключевые решения</h4><p>Сегмент: ${esc(sd.n)}${p.loc?` · локация: ${esc(V.locs.find(l=>l.id===p.loc).n)}`:''} · стартовая цена ${fmt(+p.price)} · команда ${p.staff} · маркетинг ${fmt(V.chans.reduce((a,x)=>a+(+p.bud[x.id]||0),0))}/мес.</p>
 <h4>Разведка</h4><ul>${R.log.map(l=>`<li>${esc(l.t)}</li>`).join('')}</ul>
 <h4>Результат</h4><p>${R.dead?'Проект закрылся из-за кассового разрыва.':'Проект прожил 12 месяцев.'} Итоговый балл ${r.sc.total}/100, средняя ошибка допущений ${pc(r.calErr)}, LTV ${fmt(r.ltv)}${r.cacA?`, CAC ${fmt(r.cacA)}`:''}.</p>
 ${R.notes.length?`<h4>Журнал решений</h4><ul>${R.notes.map(n=>`<li><b>${calN(h[n.m]?h[n.m].cal:0)}:</b> ${esc(n.t)}</li>`).join('')}</ul>`:''}
 <h4>Выводы</h4><p>${esc(R.refl||'—').replace(/\n/g,'<br>')}</p></section>`}

/* ---------- рендер и события ---------- */
function render(){
 let html='';
 if(ui.scr==='custom')html=customForm();
 else if(ui.scr==='run'&&run()){const R=run(),V=venOf(G,R.v);
  const top=`<div class="vs-bar"><button class="lnk" data-a="hub">← Все проекты</button><span>${esc(V.name)}</span></div>`;
  html=top+(R.ph==='disc'?(ui.sub==='plan'?plan(V,R):disc(V,R)):R.ph==='ops'?ops(V,R):end(V,R))}
 else{ui.scr='hub';html=hub()}
 el.innerHTML=`<div class="vs">${html}</div>`;
 const top=document.querySelector('.vs-top');if(top)top.hidden=ui.scr!=='hub';
 if(ui.scr==='run'&&run()&&run().ph==='disc'&&ui.open)checkExp();
 if(ui.scroll){const t=el.querySelector(ui.scroll);if(t)t.scrollIntoView({behavior:'smooth',block:'start'});ui.scroll=null}}
function setPath(o,path,v){const k=path.split('.');let x=o;for(let i=0;i<k.length-1;i++){x[k[i]]=x[k[i]]||{};x=x[k[i]]}x[k[k.length-1]]=v}
function checkExp(){const b=el.querySelector('#runexp');if(!b)return;const f=ui.f||{},id=ui.open;let ok=true;
 if(id==='comps')ok=(f.diff||'').trim().length>=40;
 if(id==='intv'){ok=(f.hyp||'').trim().length>=30&&[1,2,3].every(i=>(f['q'+i]||'').trim().length>=10);
  [1,2,3].forEach(i=>{const q=f['q'+i]||'',s=el.querySelector('#qc'+i);if(!s)return;s.className='vs-qc '+(q.length<10?'':BADQ.test(q)?'neg':GOODQ.test(q)?'pos':'');s.textContent=q.length<10?'':BADQ.test(q)?'Вопрос о будущем или о мнении — получишь вежливое «да». Перепиши про прошлый опыт.':GOODQ.test(q)?'Хорошо: про реальное поведение.':'Нормально. Сильнее — спросить про последний случай.'})}
 if(id==='smoke')ok=+f.price>0&&f.ch&&f.seg;
 if(id==='pilot')ok=!!f.seg;b.disabled=!ok}
function onClick(e){
 const b=e.target.closest('[data-a]');if(!b||!el.contains(b))return;const a=b.dataset.a,id=b.dataset.id;
 const R=run(),V=R&&venOf(G,R.v);
 if(a==='hub'){ui={scr:'hub'};render();return}
 if(a==='start'){if(G.runs[id]&&G.runs[id].ph!=='end'&&!confirm('Начать заново? Текущая попытка пропадёт.'))return;startRun(id);return}
 if(a==='restart'){if(confirm('Начать проект заново? Текущая попытка пропадёт.'))startRun(id);return}
 if(a==='open'){G.cur=id;ui={scr:'run'};persist();render();return}
 if(a==='custom'){ui={scr:'custom',cf:null};render();return}
 if(a==='cfsave'){const f=ui.cf,need=['price','freq','ret','size','capital','sal','cap'];const bad=need.filter(k=>!(+f[k]>0));
  if(!f.name||bad.length||!Object.keys(f.ch).length||+f.ret>=100||+f.setup>=+f.capital){el.querySelector('#cferr').textContent='Заполни название, цену, частоту, удержание (<100%), рынок, капитал (больше стоимости запуска), зарплату, мощность и хотя бы один канал.';return}
  G.custom=JSON.parse(JSON.stringify(f));delete G.runs.custom;startRun('custom');return}
 if(a==='openexp'){ui.open=id;ui.f={seg:V.segs[0].id,ch:V.chans[0].id};render();return}
 if(a==='closeexp'){ui.open=null;render();return}
 if(a==='runexp'){doExp(id);return}
 if(a==='toplan'){ui.sub='plan';render();window.scrollTo({top:0});return}
 if(a==='todisc'){ui.sub=null;render();window.scrollTo({top:0});return}
 if(a==='launch'){if(confirm(`Запустить ${V.name}? Будет потрачено ${fmt(V.setup)}${V.stock?' + стартовая партия':''}.`)){ui.sub=null;launch();window.scrollTo({top:0})}return}
 if(a==='evch'){applyEvent(R,+id);persist();render();return}
 if(a==='month'){ui.offer=null;nextMonth();return}
 if(a==='pitch'){ui.offer=offer(R,V);render();return}
 if(a==='raise'){const x=ui.offer.opts[+id];R.raise={amt:x.amt,at:R.ops.m};R.lastRaise=R.hist.length;R.eq*=1-x.x;R.raised+=x.amt;R.news.unshift(`${calN(R.ops.cal)}: подписан term sheet — ${fmt(x.amt)} за ${pc(x.x)}.`);ui.offer=null;persist();render();return}
 if(a==='pivot'){const s=el.querySelector('#pv').value;if(!s||!confirm('Сменить сегмент? Это стоит денег и клиентов.'))return;
  R.ops.cash-=V.setup*.15;R.ops.active*=.3;R.ops.pipe=[];R.plan.seg=s;R.news.unshift(`${calN(R.ops.cal)}: пивот на сегмент «${V.segs.find(x=>x.id===s).n}».`);persist();render();return}
 if(a==='dossier'){ui.dossier=1;ui.scroll='#dossier';render();return}
 if(a==='print'){window.print();return}}
function onInput(e){
 const t=e.target;
 if(t.dataset.cf!==undefined){ui.cf[t.dataset.cf]=t.type==='checkbox'?(t.checked?1:0):t.value;return}
 if(t.dataset.cfch){if(t.checked)ui.cf.ch[t.dataset.cfch]=+el.querySelector(`[data-cfcac="${t.dataset.cfch}"]`).value||1;else delete ui.cf.ch[t.dataset.cfch];return}
 if(t.dataset.cfcac){if(ui.cf.ch[t.dataset.cfcac]!=null)ui.cf.ch[t.dataset.cfcac]=+t.value;return}
 if(t.dataset.ff){ui.f=ui.f||{};ui.f[t.dataset.ff]=t.value;checkExp();return}
 if(t.dataset.note!==undefined){ui.note=t.value;return}
 if(t.dataset.f){const R=run();if(!R)return;if(e.type==='change'&&t.tagName!=='SELECT'&&t.type!=='checkbox')return;setPath(R,t.dataset.f,t.value);persist();
  if(R.ph==='disc'){const c=el.querySelector('#vs-calc');if(c)c.innerHTML=calc(venOf(G,R.v),R);if(e.type==='change'&&t.dataset.f==='plan.seg')render()}}}

window.GAME={_t:{VEN,truth,stepMonth},
 mount(container,st){el=container;store=st;G=st.load();if(!G||G.ver!==3||typeof G.runs!=='object')G=newG();
  ui={scr:G.cur&&G.runs[G.cur]&&G.runs[G.cur].ph!=='end'?'run':'hub'};render();
  el.addEventListener('click',onClick);el.addEventListener('input',onInput);el.addEventListener('change',onInput)},
 summary(st){const g=st.load();if(!g||g.ver!==3||!g.cur||!g.runs[g.cur])return null;const R=g.runs[g.cur],V=venOf(g,R.v);if(!V)return null;
  return{name:V.name,txt:R.ph==='disc'?`разведка, неделя ${R.wk} из ${MAXW}`:R.ph==='ops'?`месяц ${R.hist.length+1} из 12, касса ${fmt(R.ops.cash)}`:R.res?`завершён: ${R.res.sc.total}/100`:''}}};
})();
