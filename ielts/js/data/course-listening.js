// Listening course: lessons, language, drills.
export const listeningLessons = [
  {
    id: 'l-format', title: 'Формат Listening и шкала', min: 7, desc: '4 части, 40 вопросов, запись звучит один раз',
    blocks: [
      ['table', ['Часть', 'Ситуация', 'Говорящие'], [
        ['Part 1', 'Бытовой диалог: бронирование, регистрация, заказ', '2 человека'],
        ['Part 2', 'Монолог о бытовом: экскурсия, объявление, инструкция', '1 человек'],
        ['Part 3', 'Учебная дискуссия: студенты и преподаватель', '2–4 человека'],
        ['Part 4', 'Лекция на академическую тему', '1 человек, без паузы в середине'],
      ]],
      ['list', ['Около **30 минут** записи; запись звучит **один раз**.', 'На бумажном экзамене +10 минут на перенос ответов; на компьютерном — 2 минуты на проверку.', 'Перед каждой частью дают время прочитать вопросы — используйте его по максимуму.']],
      ['table', ['Верных ответов', 'Band'], [['39–40', '9'], ['37–38', '8.5'], ['35–36', '8'], ['32–34', '7.5'], ['30–31', '7'], ['26–29', '6.5'], ['23–25', '6'], ['18–22', '5.5'], ['16–17', '5']]],
      ['tip', 'Listening — самая «быстро прокачиваемая» секция. Ошибки в основном технические: орфография, числа, ловушки. Их убирают тренажёры.', 'Хорошая новость'],
      ['quiz', [{ q: 'Сколько раз звучит запись?', o: ['Один', 'Два', 'Сколько нужно'], a: 0 }, { q: 'Какая часть — лекция?', o: ['Part 2', 'Part 3', 'Part 4'], a: 2 }]],
    ],
  },
  {
    id: 'l-predict', title: 'Предсказание ответа до прослушивания', min: 9, desc: 'Что делать в 30 секунд перед записью',
    blocks: [
      ['p', 'Сильный слушатель знает, **что** ищет, ещё до начала записи. За время на чтение вопросов:'],
      ['olist', ['Подчеркните ключевые слова в каждом вопросе.', 'Определите **тип ответа**: число, имя, дата, место, существительное, прилагательное?', 'Подумайте о синонимах: в записи слова будут другими.', 'Для MCQ — заметьте, чем различаются варианты.']],
      ['ex', '_Cost per night: £ ____ → число, цена. Слушаю «pounds», «costs», «charge».\n_The tour starts at the ___._ → место, существительное: entrance? car park? museum?', 'Пример'],
      ['tip', 'Если вы пропустили ответ — **не останавливайтесь**. Сразу переключайтесь на следующий вопрос, иначе потеряете ещё два.', 'Не застревайте'],
      ['quiz', [{ q: '«Meeting point: the ___ next to the station». Что ожидаем?', o: ['Число', 'Существительное-место', 'Глагол'], a: 1 }]],
    ],
  },
  {
    id: 'l-numbers', title: 'Числа, даты, буквы и орфография', min: 10, desc: 'Самые частые «глупые» потери баллов в Part 1',
    blocks: [
      ['h', 'Буквы, которые путают'],
      ['table', ['Звук', 'Пары'], [['[iː]', 'B, C, D, E, G, P, T, V'], ['[e]', 'F, L, M, N, S, X'], ['[eɪ]', 'A, H, J, K'], ['Особые', 'R [ɑː], W «double-u», Y «wai», Z «zed» (брит.)']]],
      ['list', ['_double N_ = NN, _triple 5_ = 555', 'В телефоне 0 читается как **oh**.', '_thirteen_ (ударение в конце) vs _thirty_ (ударение в начале).']],
      ['h', 'Даты и время'],
      ['list', ['_the fifth of March_ → 5 March / March 5 — оба варианта принимаются.', '_half past seven_ = 7:30, _quarter to nine_ = 8:45.', '_a fortnight_ = 2 недели.']],
      ['h', 'Деньги'],
      ['list', ['_twelve pounds fifty_ = £12.50', '_a hundred and five_ = 105', 'Если знак £ уже в бланке — пишите только число.']],
      ['tip', 'Пишите ответы **заглавными буквами** на бумажном экзамене — так нет риска, что экзаменатор не разберёт почерк или регистр.', 'Совет'],
      ['quiz', [{ q: '«Quarter to six» — это…', o: ['6:15', '5:45', '6:45'], a: 1 }, { q: 'Как пишется «double L, E»?', o: ['LE', 'LLE', 'LEE'], a: 1 }]],
    ],
  },
  {
    id: 'l-distractors', title: 'Ловушки-дистракторы', min: 10, desc: 'Говорящий передумал, исправился или отверг вариант',
    blocks: [
      ['p', 'Почти в каждом вопросе Listening звучат **несколько** подходящих ответов. Только один из них — окончательный.'],
      ['table', ['Тип ловушки', 'Пример'], [
        ['Исправление', '_It\'s on the 15th… oh no, sorry, the 16th._'],
        ['Смена решения', '_I was going to get full membership, but off-peak suits me better._'],
        ['Прошлое vs сейчас', '_We used to charge £28, but now it\'s £31._'],
        ['Отказ / невозможно', '_Tennis would be great, but the courts are closed._'],
        ['Предложение отвергнуто', '_What about Tuesday? — Tuesday\'s full, I\'m afraid._'],
      ]],
      ['p', 'Слова-сигналы: _actually, but, however, sorry, I mean, in fact, used to, originally, not any more, instead_. Услышав их — будьте готовы к смене ответа.'],
      ['tip', 'Не записывайте первое услышанное, пока говорящий не закончил мысль. Держите карандаш над бланком.', 'Тактика'],
      ['quiz', [{ q: '«The meeting was on Monday, but it\'s been moved to Wednesday.» Ответ:', o: ['Monday', 'Wednesday', 'Оба'], a: 1 }]],
    ],
  },
  {
    id: 'l-parts12', title: 'Part 1 и Part 2: формы и карты', min: 9, desc: 'Form completion, map labelling, MCQ',
    blocks: [
      ['h', 'Part 1 — форма'],
      ['list', ['Обычно ONE WORD AND/OR A NUMBER — проверьте лимит.', 'Ответы — имена, адреса, телефоны, цены, даты. Тренируйте диктант!', 'Слова, которые диктуют по буквам, должны быть написаны **точно**.']],
      ['h', 'Part 2 — карта / план'],
      ['list', ['До записи найдите на карте точку «You are here» и сориентируйтесь: север, вход.', 'Выучите: _opposite, next to, behind, in front of, on your left, at the end of the corridor, beyond, just past, in the corner._', 'Говорящий ведёт вас по маршруту — следите пальцем.']],
      ['h', 'MCQ в Part 2'],
      ['list', ['Все три варианта обычно **звучат** в записи. Выбирайте тот, который отвечает именно на вопрос.', 'Перефраз: в вопросе _cheap_, в записи _doesn\'t cost much_.']],
      ['quiz', [{ q: '«Go past the café and it\'s the first door on your right.» Что важно?', o: ['Только «café»', 'Ориентир + направление + порядок', 'Только «right»'], a: 1 }]],
    ],
  },
  {
    id: 'l-parts34', title: 'Part 3 и Part 4: дискуссии и лекции', min: 10, desc: 'Мнения, согласие/несогласие, структура лекции',
    blocks: [
      ['h', 'Part 3'],
      ['list', ['Вопросы о **мнениях**: кто что думает, кто с кем согласен.', 'Согласие: _Exactly. / That\'s true. / I couldn\'t agree more._', 'Несогласие: _I\'m not so sure. / Maybe, but… / I see your point, but…_', 'Решение часто принимается **после** обсуждения — дождитесь его.']],
      ['h', 'Part 4'],
      ['list', ['Одна лекция без паузы, обычно 10 пропусков в конспекте.', 'Конспект идёт **по порядку** лекции; заголовки в нём — это сигналы частей.', 'Signposting: _First of all… / Moving on to… / Another important factor… / Finally…_ — сигналы перехода к следующему блоку.', 'Часто ONE WORD ONLY — проверьте.']],
      ['tip', 'В Part 4 вы не успеете прочитать всё во время записи. В паузу перед частью прочитайте конспект и подчеркните слова **перед** и **после** каждого пропуска.', 'Перед лекцией'],
      ['quiz', [{ q: '«Moving on to the economic impact…» это…', o: ['Пример', 'Сигнал перехода к новому блоку', 'Вывод'], a: 1 }]],
    ],
  },
  {
    id: 'l-practice', title: 'Как тренироваться каждый день', min: 6, desc: 'Интенсивное и экстенсивное слушание',
    blocks: [
      ['list', ['**Интенсивно (15 мин):** одна часть теста → проверка → переслушать с транскриптом → выписать ловушки и синонимы.', '**Экстенсивно (20+ мин):** подкасты и видео на английском без субтитров — BBC 6 Minute English, TED, британские сериалы.', '**Диктант (5 мин):** числа, буквы, даты — тренажёр в этом разделе.', '**Shadowing:** повторяйте за диктором с отставанием в полсекунды — улучшает и Listening, и Speaking.']],
      ['tip', 'Ведите тетрадь ошибок: тип вопроса, почему ошиблись (орфография / ловушка / не услышал / не успел). Через 2 недели вы увидите свою главную проблему.', 'Тетрадь ошибок'],
      ['quiz', [{ q: 'Что делать после проверки теста?', o: ['Сразу следующий тест', 'Переслушать с транскриптом и разобрать ошибки', 'Ничего'], a: 1 }]],
    ],
  },
];

export const listeningPhrases = [
  ['Сигналы смены ответа', [['Actually, …', 'на самом деле — часто исправление'], ['Sorry, I mean…', 'исправление'], ['We used to…, but now…', 'было / стало'], ['Originally… but…', 'изначально / теперь'], ['I\'m afraid that\'s fully booked.', 'вариант недоступен']]],
  ['Signposting в лекциях', [['To begin with, …', 'начало'], ['Moving on to…', 'новый блок'], ['Another key factor is…', 'следующий пункт'], ['Let\'s turn to…', 'переход'], ['To sum up, …', 'вывод'], ['What this means is…', 'объяснение']]],
  ['Направления (карты)', [['opposite', 'напротив'], ['next to / beside', 'рядом'], ['just past', 'сразу за'], ['at the far end of', 'в дальнем конце'], ['in the corner', 'в углу'], ['to the north of', 'к северу от'], ['go straight ahead', 'прямо']]],
  ['Согласие и несогласие (Part 3)', [['That\'s a good point.', ''], ['I couldn\'t agree more.', 'полностью согласен'], ['I\'m not convinced.', 'сомневаюсь'], ['I see what you mean, but…', 'частичное несогласие'], ['Fair enough.', 'ладно, принимаю']]],
  ['Числа и даты', [['oh / zero', '0'], ['double / triple', 'две / три одинаковые'], ['a fortnight', 'две недели'], ['quarter past / to', ':15 / :45'], ['the twenty-first', '21st']]],
];

const D = (a, b) => [`A: ${a}`, `B: ${b}`];
export const drillDistractors = [
  { say: D('So the class is on Tuesday?', 'It was on Tuesday last term, but this term it\'s moved to Thursday.'), q: 'When is the class this term?', o: ['Tuesday', 'Thursday', 'Both days'], a: 1 },
  { say: D('How much is the ticket?', 'Normally it\'s twenty pounds, but with your student card it\'s fifteen.'), q: 'How much will the student pay?', o: ['£20', '£15', '£5'], a: 1 },
  { say: D('Shall we meet at the station?', 'Hmm, it\'s always so crowded. Let\'s meet at the café opposite instead.'), q: 'Where will they meet?', o: ['the station', 'the café', 'the car park'], a: 1 },
  { say: D('Can I have your postcode?', 'Yes, it\'s CB2 4PL. Sorry, no — 4PT. T for Tom.'), q: 'What is the postcode?', o: ['CB2 4PL', 'CB2 4PT', 'CB2 4TP'], a: 1 },
  { say: D('Would you like the room with a sea view?', 'That would be lovely, but it\'s a bit over my budget. I\'ll take the garden view.'), q: 'Which room does the caller choose?', o: ['sea view', 'garden view', 'city view'], a: 1 },
  { say: D('Are you coming by car?', 'I was planning to drive, but parking is so expensive that I\'ll get the train.'), q: 'How will the speaker travel?', o: ['by car', 'by train', 'by bus'], a: 1 },
  { say: D('What time does the tour start?', 'The leaflet says ten thirty, but it\'s actually been changed to eleven.'), q: 'What time does the tour start?', o: ['10:30', '11:00', '10:00'], a: 1 },
  { say: D('How many people are coming?', 'We thought about twelve, but three have cancelled, so it\'s nine now.'), q: 'How many people are coming?', o: ['12', '9', '3'], a: 1 },
  { say: D('Did you enjoy the swimming?', 'I went to the pool, but it was closed for cleaning, so I played squash instead.'), q: 'What activity did the speaker do?', o: ['swimming', 'squash', 'tennis'], a: 1 },
  { say: D('Is the deposit fifty pounds?', 'It used to be, but we\'ve reduced it to thirty.'), q: 'How much is the deposit now?', o: ['£50', '£30', '£20'], a: 1 },
  { say: D('Shall I book the hall for Saturday?', 'Saturday is fully booked, I\'m afraid. Friday evening is free though.'), q: 'When is the hall available?', o: ['Saturday', 'Friday evening', 'Sunday'], a: 1 },
  { say: D('What\'s your surname?', 'It\'s Philips. That\'s P, H, I, L, I, double P, S. Oh sorry, just one P at the end.'), q: 'How is the surname spelt?', o: ['Phillips', 'Philipps', 'Philips'], a: 2 },
  { say: D('Which topic did you choose for the project?', 'I started with renewable energy, but there was too much material, so I switched to recycling.'), q: 'What is the project topic?', o: ['renewable energy', 'recycling', 'water pollution'], a: 1 },
  { say: D('Is the museum free?', 'Entry to the main collection is free, but the special exhibition costs eight pounds.'), q: 'What must visitors pay for?', o: ['the main collection', 'the special exhibition', 'nothing'], a: 1 },
  { say: D('What did your tutor think of the draft?', 'She liked the introduction, but said the conclusion needs much more work.'), q: 'Which part needs improving?', o: ['the introduction', 'the conclusion', 'the references'], a: 1 },
].map(x => ({ ...x, why: 'Первый названный вариант — ловушка; слушайте, чем закончилась мысль.' }));

export const drillSignpost = [
  { q: '«Moving on to the second reason…» — лектор…', o: ['делает вывод', 'переходит к следующему пункту', 'приводит пример'], a: 1 },
  { q: '«To put it another way…» — дальше будет…', o: ['пересказ той же мысли', 'новая тема', 'вопрос'], a: 0 },
  { q: '«A case in point is…» означает…', o: ['пример', 'исключение', 'вывод'], a: 0 },
  { q: '«That brings me to my final point.»', o: ['Начало лекции', 'Последний пункт', 'Пауза'], a: 1 },
  { q: '«Contrary to what many people think…» — дальше…', o: ['подтверждение', 'опровержение распространённого мнения', 'определение'], a: 1 },
  { q: '«I\'m not sure that\'s right.» в Part 3 — это…', o: ['согласие', 'несогласие', 'вопрос'], a: 1 },
  { q: '«Fair enough» означает…', o: ['Это справедливо, принимаю', 'Недостаточно', 'Отказываюсь'], a: 0 },
  { q: '«Let me just backtrack for a moment.»', o: ['Лектор возвращается к предыдущему', 'Заканчивает', 'Пропускает часть'], a: 0 },
  { q: '«What I\'m getting at is…»', o: ['Я имею в виду / моя главная мысль', 'Я ухожу', 'Я не знаю'], a: 0 },
  { q: '«In a nutshell…»', o: ['Подробно', 'Вкратце', 'Например'], a: 1 },
  { q: 'В карте: «It\'s just beyond the bridge.»', o: ['Перед мостом', 'Сразу за мостом', 'Под мостом'], a: 1 },
  { q: '«The entrance is directly opposite the lifts.»', o: ['рядом с лифтами', 'напротив лифтов', 'за лифтами'], a: 1 },
];
