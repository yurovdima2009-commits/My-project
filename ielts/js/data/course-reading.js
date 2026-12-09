// Reading course: lessons, language (paraphrase bank), drills.
export const readingLessons = [
  {
    id: 'r-format', title: 'Формат Reading и шкала баллов', min: 7, desc: '3 текста, 40 вопросов, 60 минут, без доп. времени на перенос',
    blocks: [
      ['p', 'Academic Reading: **3 текста** по 700–900 слов, **40 вопросов**, **60 минут**. Тексты идут по возрастанию сложности. В General Training — 5 коротких текстов в первых двух секциях и один длинный в третьей.'],
      ['table', ['Верных ответов (Academic)', 'Band'], [['39–40', '9'], ['37–38', '8.5'], ['35–36', '8'], ['33–34', '7.5'], ['30–32', '7'], ['27–29', '6.5'], ['23–26', '6'], ['19–22', '5.5'], ['15–18', '5']]],
      ['tip', 'Для Band 7 нужно 30 из 40 — можно ошибиться в 10 вопросах. Не застревайте на одном вопросе дольше 1,5 минуты.', 'Важно'],
      ['h', 'Время'],
      ['list', ['Passage 1 — 17 минут', 'Passage 2 — 20 минут', 'Passage 3 — 23 минуты', 'На бумажном экзамене **нет** дополнительного времени на перенос ответов в бланк — пишите сразу в бланк.']],
      ['h', 'Правила ответов'],
      ['list', ['Ответ должен быть **из текста** — не меняйте форму слова.', 'Следите за лимитом: _NO MORE THAN TWO WORDS_ — три слова = неверно.', 'Орфография важна: ошибка в букве = неверно.', 'Неверный ответ не штрафуется — **никогда не оставляйте пустых полей**.']],
      ['quiz', [{ q: 'Сколько верных ответов нужно для Band 7 в Academic?', o: ['25', '30', '35'], a: 1 }, { q: 'Если не знаете ответ, что делать?', o: ['Оставить пустым', 'Угадать — штрафа нет', 'Написать «?»'], a: 1 }]],
    ],
  },
  {
    id: 'r-skim', title: 'Skimming и scanning', min: 9, desc: 'Как читать текст за 2 минуты и находить ответ за 20 секунд',
    blocks: [
      ['p', 'Нельзя читать весь текст медленно, а потом отвечать — не хватит времени. Используются две техники.'],
      ['h', 'Skimming — понять общую идею'],
      ['list', ['Прочитайте заголовок и подзаголовок.', 'Первое и последнее предложение каждого абзаца (там обычно главная мысль).', 'Цель: за 2–3 минуты понять, **о чём каждый абзац**. Можно ставить пометку на полях: «история», «проблема», «решение».']],
      ['h', 'Scanning — найти конкретное'],
      ['list', ['Ищите «якоря»: **имена, числа, даты, слова с большой буквы, термины в кавычках**.', 'Глаза скользят по тексту, не читая — ищут форму слова.', 'Нашли якорь — читайте 2–3 предложения вокруг внимательно.']],
      ['tip', 'Вопросы типа gap, TFNG и MCQ обычно идут **в порядке текста**. Ответ на вопрос 5 почти всегда ниже ответа на вопрос 4. Matching headings и matching information — не по порядку.', 'Порядок'],
      ['quiz', [{ q: 'Что лучше всего искать при scanning?', o: ['Предлоги', 'Числа, имена, даты', 'Глаголы'], a: 1 }, { q: 'Где обычно главная мысль абзаца?', o: ['В середине', 'В первом (иногда последнем) предложении', 'В скобках'], a: 1 }]],
    ],
  },
  {
    id: 'r-paraphrase', title: 'Парафраз — главный навык Reading', min: 10, desc: 'Вопрос и текст почти никогда не совпадают дословно',
    blocks: [
      ['p', 'IELTS проверяет понимание, поэтому в вопросе используются **синонимы** слов из текста. Если вы ищете точное совпадение слов — вы попадёте в ловушку.'],
      ['table', ['В вопросе', 'В тексте'], [['children', 'young people / minors / under-16s'], ['cheaper', 'less costly / more affordable'], ['increase', 'rise / grow / climb / surge'], ['old people', 'the elderly / senior citizens'], ['scientists', 'researchers / experts'], ['not enough', 'a shortage of / insufficient'], ['caused', 'led to / resulted in / was responsible for']]],
      ['h', 'Типы парафраза'],
      ['list', ['**Синоним:** _expensive → costly_', '**Смена части речи:** _develop → development_', '**Актив/пассив:** _researchers found → it was found_', '**Отрицание:** _rare → not common_', '**Обобщение:** _cars, buses and trains → transport_']],
      ['ex', 'Текст: _Inspections by the authorities are rare in many cities._\nВопрос: _Authorities in many cities regularly inspect urban hives._ → **FALSE** (rare ≠ regularly)', 'Пример'],
      ['tip', 'Ловушка: в тексте есть **те же слова**, что и в неверном варианте. Правильный вариант часто сформулирован другими словами.', 'Ловушка'],
      ['quiz', [{ q: '«Researchers discovered» в тексте ≈ в вопросе…', o: ['It was found by scientists', 'Teachers believe', 'People hope'], a: 0 }]],
    ],
  },
  {
    id: 'r-tfng', title: 'True / False / Not Given', min: 12, desc: 'Самый «опасный» тип — алгоритм без сомнений',
    blocks: [
      ['table', ['Ответ', 'Когда'], [['TRUE', 'Текст говорит то же самое (другими словами)'], ['FALSE', 'Текст говорит противоположное — утверждение противоречит тексту'], ['NOT GIVEN', 'В тексте нет информации, чтобы решить — ни подтверждения, ни опровержения']]],
      ['p', 'YES / NO / NOT GIVEN работает так же, но про **мнение автора**, а не факты.'],
      ['h', 'Алгоритм'],
      ['olist', ['Найдите ключевые слова утверждения (лучше — якорь: имя, число).', 'Найдите это место в тексте.', 'Сравните **каждую часть** утверждения: кто, что, когда, сколько, всегда/иногда.', 'Есть противоречие → FALSE. Всё совпадает → TRUE. Информации о какой-то части нет → NOT GIVEN.']],
      ['h', 'Слова-ловушки'],
      ['list', ['**Квантификаторы:** all / some / most / only / always / never. «Some studies» ≠ «all studies».', '**Сравнения:** more than / the first / the largest — если в тексте нет сравнения → NOT GIVEN.', '**Модальность:** may / might vs. will / proves.']],
      ['cmp', 'Текст: _Some studies found urban hives produce more honey._\nУтверждение: _Urban hives always produce more honey._ → **TRUE** «ведь это написано»', '→ **FALSE**: «some studies… results vary» противоречит «always».', 'Одно слово (always) меняет ответ.'],
      ['cmp', 'Текст: _In Paris, 1,500 hives are registered._\nУтверждение: _Paris has more hives than any other city._ → **FALSE**', '→ **NOT GIVEN**: сравнения с другими городами в тексте нет вообще.', 'Не путайте «не сказано» и «сказано обратное».'],
      ['tip', 'Не используйте собственные знания. Даже если утверждение верно в реальном мире — если текст об этом молчит, ответ NOT GIVEN.', 'Правило'],
      ['quiz', [
        { q: 'Текст: «The museum opened in 1990.» Утверждение: «The museum was popular when it opened.»', o: ['TRUE', 'FALSE', 'NOT GIVEN'], a: 2, why: 'О популярности ничего не сказано.' },
        { q: 'Текст: «Only a few species survived.» Утверждение: «Most species survived.»', o: ['TRUE', 'FALSE', 'NOT GIVEN'], a: 1 },
      ]],
    ],
  },
  {
    id: 'r-headings', title: 'Matching Headings', min: 9, desc: 'Заголовок = главная мысль абзаца, а не деталь',
    blocks: [
      ['p', 'Заголовок должен описывать **весь абзац**, а не одно предложение из него. Заголовков всегда больше, чем абзацев.'],
      ['olist', ['Сначала прочитайте все заголовки и подчеркните ключевую идею каждого.', 'Прочитайте абзац (skim): первые 2 и последнее предложение.', 'Сформулируйте главную мысль своими словами — и только потом ищите заголовок.', 'Начните с коротких/простых абзацев, сложные — в конце.']],
      ['tip', 'Ловушка: заголовок содержит слово из абзаца, но описывает лишь деталь. Например, в абзаце о проблемах пчёл упоминается «honey», и заголовок про «financial rewards of honey» — неверный.', 'Ловушка'],
      ['quiz', [{ q: 'Абзац описывает 3 причины снижения туризма и в конце упоминает одну страну. Лучший заголовок?', o: ['A country in crisis', 'Factors behind falling visitor numbers', 'The history of tourism'], a: 1 }]],
    ],
  },
  {
    id: 'r-completion', title: 'Completion: summary, notes, sentences', min: 8, desc: 'Грамматика подсказывает ответ',
    blocks: [
      ['olist', ['Прочитайте лимит слов (ONE WORD / TWO WORDS AND/OR A NUMBER).', 'Определите **какая часть речи** нужна: после _a/the_ — существительное, после _to_ — глагол, перед существительным — прилагательное.', 'Определите тип: число, место, человек, предмет?', 'Найдите место в тексте по синонимам и впишите слово **в форме из текста**.']],
      ['ex', '_Bee hotels give solitary bees a place to lay their ___._ → после _their_ нужно существительное во мн. ч. → **eggs**', 'Пример'],
      ['tip', 'Если даётся список слов (summary with a box), варианты часто являются **синонимами** слов из текста, а не самими словами.', 'Список слов'],
      ['quiz', [{ q: '«The company plans to ___ its factory.» Какая часть речи нужна?', o: ['Существительное', 'Глагол', 'Наречие'], a: 1 }]],
    ],
  },
  {
    id: 'r-mcq', title: 'Multiple choice и matching information', min: 8, desc: 'Как отсекать неверные варианты',
    blocks: [
      ['h', 'Multiple choice'],
      ['list', ['Прочитайте вопрос, **не** варианты; найдите место в тексте.', 'Затем проверьте каждый вариант и **вычеркните** неверные.', 'Неверные варианты: верная информация, но не отвечает на вопрос; слова из текста в неверном сочетании; слишком общий или слишком категоричный.']],
      ['h', 'Matching information (Which paragraph contains…)'],
      ['list', ['Это НЕ про главную мысль — ищется **деталь** (пример, причина, описание эксперимента).', 'Вопросы не по порядку. Одна буква может использоваться дважды (если сказано _You may use any letter more than once_).', 'Делайте последним в секции — к тому моменту вы уже знаете текст.']],
      ['quiz', [{ q: 'Matching information ищет…', o: ['Главную мысль абзаца', 'Конкретную деталь в абзаце', 'Мнение автора'], a: 1 }]],
    ],
  },
  {
    id: 'r-strategy', title: 'Стратегия на экзамене', min: 6, desc: 'Порядок действий, перенос ответов, контроль времени',
    blocks: [
      ['olist', ['Прочитайте заголовок, 1 минута skimming текста.', 'Начните с вопросов, которые идут по порядку (gap, TFNG, MCQ).', 'Headings и matching information — после.', 'Отмечайте время: если на 17-й минуте Passage 1 не закончен — угадайте оставшиеся и двигайтесь дальше.', 'В конце проверьте, что все поля заполнены.']],
      ['tip', 'Тренируйте чтение каждый день по 15 минут текстов уровня The Guardian, BBC Future, National Geographic. Скорость чтения растёт только от объёма.', 'Ежедневно'],
      ['quiz', [{ q: 'Прошло 20 минут, а вы на середине Passage 1. Что делать?', o: ['Дочитать внимательно', 'Быстро угадать оставшееся и перейти к Passage 2', 'Начать заново'], a: 1 }]],
    ],
  },
];

// Synonym/paraphrase bank: [word in question, paraphrase in text]
export const paraphrasePairs = [
  ['children', 'young people'], ['increase', 'rise'], ['decrease', 'decline'], ['expensive', 'costly'], ['cheap', 'affordable'], ['old people', 'the elderly'], ['scientists', 'researchers'],
  ['important', 'significant'], ['enough', 'sufficient'], ['shortage', 'lack'], ['cause', 'lead to'], ['help', 'assist'], ['show', 'demonstrate'], ['start', 'commence'],
  ['end', 'conclude'], ['buy', 'purchase'], ['need', 'require'], ['get', 'obtain'], ['try', 'attempt'], ['enough money', 'adequate funding'], ['job', 'occupation'],
  ['rich', 'wealthy'], ['poor', 'disadvantaged'], ['dangerous', 'hazardous'], ['big', 'substantial'], ['fast', 'rapid'], ['slowly', 'gradually'], ['often', 'frequently'],
  ['rarely', 'seldom'], ['only', 'solely'], ['main', 'primary'], ['about', 'approximately'], ['change', 'alter'], ['use', 'utilise'], ['make', 'manufacture'],
  ['area', 'region'], ['town', 'urban area'], ['countryside', 'rural area'], ['worldwide', 'global'], ['ancient', 'very old'], ['modern', 'contemporary'], ['first', 'initial'],
  ['allow', 'permit'], ['forbid', 'prohibit'], ['improve', 'enhance'], ['reduce', 'cut'], ['keep', 'retain'], ['find out', 'discover'], ['think', 'believe'], ['agree', 'concur'],
  ['problem', 'issue'], ['answer', 'solution'], ['goal', 'objective'], ['result', 'outcome'], ['way', 'method'], ['idea', 'concept'], ['effect', 'impact'], ['advantage', 'benefit'],
  ['disadvantage', 'drawback'], ['tired', 'exhausted'], ['happy', 'content'], ['surprising', 'unexpected'], ['clear', 'evident'], ['possible', 'feasible'], ['necessary', 'essential'],
];

export const readingPhrases = [
  ['Синонимы: изменения', [['increase', 'rise, grow, climb, surge, soar, expand'], ['decrease', 'fall, decline, drop, shrink, diminish'], ['change', 'alter, modify, transform, shift'], ['stay the same', 'remain stable, stay constant']]],
  ['Синонимы: количество', [['a lot', 'a great deal, considerable, substantial, numerous'], ['a few', 'a handful, a small number, several'], ['most', 'the majority, the bulk'], ['all', 'every, universal, without exception']]],
  ['Синонимы: причины и следствия', [['cause', 'lead to, result in, trigger, give rise to'], ['because of', 'due to, owing to, as a result of'], ['so', 'therefore, consequently, hence'], ['depend on', 'rely on, be determined by']]],
  ['Синонимы: оценка и мнение', [['believe', 'claim, argue, maintain, contend'], ['doubt', 'question, be sceptical of'], ['prove', 'demonstrate, confirm, establish'], ['suggest', 'indicate, imply, point to']]],
  ['Квантификаторы — ловушки TFNG', [['always / never', 'нужна абсолютная уверенность в тексте'], ['some / many / most', 'не равны all'], ['may / might / could', 'возможность, не факт'], ['the first / the only / the largest', 'если в тексте нет сравнения — NOT GIVEN']]],
  ['Сигнальные слова в тексте', [['however, but, yet', 'смена мысли — часто там ответ'], ['for example, such as', 'дальше пример, не главная мысль'], ['in fact, actually', 'уточнение, опровержение ожидания'], ['surprisingly, unexpectedly', 'типичное место для вопроса']]],
];

export const drillTFNG = [
  { ctx: 'The company was founded in 1998 by two engineers who had previously worked for a large car manufacturer.', q: 'The founders had experience in the car industry.', a: 0 },
  { ctx: 'The company was founded in 1998 by two engineers who had previously worked for a large car manufacturer.', q: 'The company was immediately profitable.', a: 2 },
  { ctx: 'Although the drug was effective in animal trials, it failed to produce any significant benefit in human patients.', q: 'The drug worked well in humans.', a: 1 },
  { ctx: 'Most of the paintings in the collection were donated by private individuals.', q: 'All the paintings were bought by the museum.', a: 1 },
  { ctx: 'Most of the paintings in the collection were donated by private individuals.', q: 'Some paintings in the collection were gifts.', a: 0 },
  { ctx: 'The bridge, completed in 1932, was at that time the longest of its kind in Europe.', q: 'The bridge is still the longest in Europe.', a: 2, why: 'Сказано только «at that time».' },
  { ctx: 'Researchers found that participants who slept after learning recalled up to 40 per cent more words.', q: 'Sleep can improve memory of words.', a: 0 },
  { ctx: 'The festival attracts around 20,000 visitors each year, most of whom are local residents.', q: 'The festival mainly attracts foreign tourists.', a: 1 },
  { ctx: 'The festival attracts around 20,000 visitors each year, most of whom are local residents.', q: 'Visitor numbers have increased in recent years.', a: 2 },
  { ctx: 'Wolves were reintroduced to the park in 1995. Since then, the number of elk has fallen considerably.', q: 'Elk numbers have declined since the wolves returned.', a: 0 },
  { ctx: 'Wolves were reintroduced to the park in 1995. Since then, the number of elk has fallen considerably.', q: 'Wolves are the only reason elk numbers fell.', a: 2, why: 'Причинность не утверждается.' },
  { ctx: 'Tickets can be booked online or by phone, but not at the venue itself.', q: 'Visitors can buy tickets when they arrive.', a: 1 },
  { ctx: 'The method is cheap and requires almost no maintenance.', q: 'The method is expensive to maintain.', a: 1 },
  { ctx: 'Early experiments produced mixed results, and the effect may be smaller than first thought.', q: 'Later studies confirmed the original findings.', a: 1 },
  { ctx: 'The author spent ten years researching the book, travelling to over thirty countries.', q: 'The book was a commercial success.', a: 2 },
  { ctx: 'Children under the age of five travel free on all city buses.', q: 'Young children do not have to pay on buses.', a: 0 },
  { ctx: 'The species is found only on two small islands in the Pacific.', q: 'The species lives in several parts of the world.', a: 1 },
  { ctx: 'The new policy was introduced in 2015, partly in response to public complaints.', q: 'Public opinion influenced the new policy.', a: 0 },
  { ctx: 'The new policy was introduced in 2015, partly in response to public complaints.', q: 'The policy was very popular.', a: 2 },
  { ctx: 'Unlike earlier models, the new engine runs on hydrogen.', q: 'Earlier models also used hydrogen.', a: 1 },
  { ctx: 'Some historians believe the castle was built as early as the 11th century.', q: 'Historians all agree on the date the castle was built.', a: 1 },
  { ctx: 'Some historians believe the castle was built as early as the 11th century.', q: 'The castle may be over 900 years old.', a: 0 },
  { ctx: 'The programme is funded by a combination of government grants and private donations.', q: 'The government pays for the whole programme.', a: 1 },
  { ctx: 'The programme is funded by a combination of government grants and private donations.', q: 'Private donations make up the larger share of funding.', a: 2 },
  { ctx: 'Inspections by the authorities are rare in many cities.', q: 'Authorities regularly inspect hives.', a: 1 },
  { ctx: 'The café closes earlier than usual on Mondays because of staff training.', q: 'Staff training affects the café\'s opening hours.', a: 0 },
].map(x => ({ ...x, q: `Утверждение: _${x.q}_`, ctx: x.ctx, o: ['TRUE', 'FALSE', 'NOT GIVEN'], why: x.why || ['Текст говорит то же самое другими словами.', 'Текст противоречит утверждению.', 'Информации для ответа в тексте нет.'][x.a], fixed: true }));

export const drillHeadings = [
  { ctx: 'For centuries, the island was isolated from the mainland. Its only connection was a weekly ferry, which was often cancelled in winter storms. As a result, the islanders developed their own dialect, cuisine and customs, many of which survive today.', q: 'Лучший заголовок:', o: ['How isolation shaped a unique culture', 'Problems with ferry services', 'The island\'s modern economy'], a: 0, why: 'Паром — деталь; главная мысль — изоляция сформировала культуру.' },
  { ctx: 'Critics argue that the scheme is too expensive. Building the new railway would cost an estimated £12 billion, and some economists believe the money could be better spent on improving existing lines. Others question whether passenger numbers will ever justify such investment.', q: 'Лучший заголовок:', o: ['The benefits of high-speed rail', 'Doubts about the value of the project', 'How railways are built'], a: 1 },
  { ctx: 'There are, however, simple steps that cities can take. Planting trees along streets can lower temperatures by several degrees, while painting roofs white reflects sunlight back into the atmosphere. Neither measure requires expensive technology.', q: 'Лучший заголовок:', o: ['Low-cost ways to cool cities', 'Why cities are getting hotter', 'The importance of technology'], a: 0 },
  { ctx: 'The discovery was entirely accidental. Fleming had left a dish of bacteria uncovered before going on holiday, and when he returned he noticed that a mould had killed the bacteria around it.', q: 'Лучший заголовок:', o: ['A planned experiment', 'A chance observation', 'The dangers of bacteria'], a: 1 },
  { ctx: 'Not all experts are convinced. While the early results are encouraging, the trial involved only 40 participants and lasted just six weeks. Larger and longer studies will be needed before any firm conclusions can be drawn.', q: 'Лучший заголовок:', o: ['Proof that the treatment works', 'A need for further research', 'The history of clinical trials'], a: 1 },
  { ctx: 'Today, the town attracts more than a million tourists a year. Hotels, restaurants and souvenir shops have replaced many of the fishing businesses that once dominated the harbour, and tourism is now the main source of employment.', q: 'Лучший заголовок:', o: ['A shift in the local economy', 'The decline of tourism', 'How to catch fish'], a: 0 },
  { ctx: 'The machine works in three stages. First, air is drawn in through a filter. It is then cooled until the water vapour condenses, and finally the water is purified and stored in a tank.', q: 'Лучший заголовок:', o: ['How the device operates', 'Problems with air pollution', 'The inventor\'s background'], a: 0 },
  { ctx: 'Surprisingly, the oldest participants performed better than the youngest. Researchers suggest that experience may compensate for the decline in processing speed that comes with age.', q: 'Лучший заголовок:', o: ['An unexpected age advantage', 'Memory loss in old age', 'How the study was organised'], a: 0 },
];

export const drillSignals = [
  { q: 'Слово _however_ в тексте обычно означает…', o: ['пример', 'противопоставление — следующая мысль важнее', 'вывод'], a: 1 },
  { q: '_The results were, in fact, the opposite of what was expected._ Что подчёркивает _in fact_?', o: ['Подтверждение ожиданий', 'Опровержение ожиданий', 'Пример'], a: 1 },
  { q: '_Researchers claim that…_ Какой тип утверждения?', o: ['Доказанный факт', 'Мнение / утверждение исследователей', 'Вопрос'], a: 1 },
  { q: 'Как перефразировать _a shortage of water_?', o: ['plenty of water', 'insufficient water', 'clean water'], a: 1 },
  { q: '_Few people attended._ ≈ ?', o: ['Not many people came.', 'A few people came, which was good.', 'Nobody came.'], a: 0, why: 'few (без a) — «мало», с негативным оттенком.' },
  { q: '_The plan was abandoned._ ≈ ?', o: ['The plan was completed.', 'The plan was given up.', 'The plan was delayed.'], a: 1 },
  { q: '_This was not until 1990._ ≈ ?', o: ['It happened before 1990.', 'It happened only in 1990, later than expected.', 'It never happened.'], a: 1 },
  { q: '_Hardly any_ evidence was found. ≈ ?', o: ['A lot of evidence', 'Almost no evidence', 'Strong evidence'], a: 1 },
  { q: '_The theory was widely accepted._ ≈ ?', o: ['Most people agreed with it.', 'It was rejected.', 'Few people knew about it.'], a: 0 },
  { q: '_The effect was negligible._ ≈ ?', o: ['very large', 'so small it does not matter', 'negative'], a: 1 },
  { q: '_Contrary to popular belief, …_ означает, что дальше…', o: ['подтверждение распространённого мнения', 'опровержение распространённого мнения', 'пример'], a: 1 },
  { q: '_Not only… but also…_ значит…', o: ['противопоставление', 'добавление двух фактов', 'условие'], a: 1 },
];
