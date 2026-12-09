// Speaking course: lessons, phrases, more topics, model answers, drills. No AI involved.
export const speakingLessons = [
  {
    id: 's-format', title: 'Формат Speaking и 4 критерия', min: 8, desc: '11–14 минут, 3 части, живой экзаменатор',
    blocks: [
      ['table', ['Часть', 'Длительность', 'Что происходит'], [
        ['Part 1', '4–5 мин', 'Вопросы о вас: работа/учёба, дом, хобби, привычки. 2–3 темы.'],
        ['Part 2', '3–4 мин', 'Карточка с темой. 1 минута на подготовку, 1–2 минуты монолога.'],
        ['Part 3', '4–5 мин', 'Абстрактная дискуссия по теме карточки: общество, тренды, мнения.'],
      ]],
      ['h', 'Критерии (по 25%)'],
      ['list', ['**Fluency & Coherence** — говорите без долгих пауз, логично, со связками.', '**Lexical Resource** — точные слова, коллокации, перефраз, идиомы к месту.', '**Grammatical Range & Accuracy** — разнообразие времён и конструкций, мало ошибок.', '**Pronunciation** — понятность, ударения, интонация, ритм. Акцент не штрафуется!']],
      ['tip', 'Экзаменатор оценивает **язык**, а не правдивость. Можно придумать историю для Part 2, если реальной нет.', 'Секрет'],
      ['tip', 'Самая частая причина Band 5.5–6: короткие ответы. В Part 1 — 2–4 предложения, в Part 3 — 4–6 предложений.', 'Главная ошибка'],
      ['quiz', [{ q: 'Снижают ли балл за русский акцент?', o: ['Да, всегда', 'Нет, если речь понятна', 'Только в Part 3'], a: 1 }, { q: 'Сколько времени на подготовку в Part 2?', o: ['30 секунд', '1 минута', '2 минуты'], a: 1 }]],
    ],
  },
  {
    id: 's-part1', title: 'Part 1: формула ответа на 20 секунд', min: 8, desc: 'Ответ + причина + деталь',
    blocks: [
      ['p', 'Идеальный ответ Part 1 — 2–4 предложения. Используйте формулу **A + R + E**: Answer → Reason → Example/Extra.'],
      ['cmp', '_Do you like cooking?_ — _Yes, I do._', '_Yes, I really enjoy it, especially at weekends when I\'m not in a rush. It helps me switch off after a busy week, and I\'ve recently been experimenting with Thai dishes — my green curry is getting quite good!_', 'Ответ + причина + конкретная деталь.'],
      ['h', 'Разнообразьте начало'],
      ['list', ['_Absolutely, I…_', '_Not really, to be honest. I…_', '_It depends. When…, but when…_', '_I used to…, but these days…_ (сравнение прошлого и настоящего — отличная грамматика)', '_I\'d say…_']],
      ['tip', 'Не начинайте каждый ответ с «Yes, I like…» и не повторяйте вопрос дословно — перефразируйте.', 'Разнообразие'],
      ['quiz', [{ q: 'Лучший ответ на «Do you live in a house or a flat?»', o: ['A flat.', 'I live in a flat. A flat.', 'A flat, actually — a small two-bedroom one near the centre. It\'s a bit cramped, but the location is perfect for getting to work.'], a: 2 }]],
    ],
  },
  {
    id: 's-part2', title: 'Part 2: как говорить 2 минуты', min: 10, desc: 'Заметки за минуту и структура монолога',
    blocks: [
      ['h', 'Минута подготовки'],
      ['list', ['Не пишите предложения — только **ключевые слова** по каждому пункту карточки.', 'Добавьте 2–3 «умных» слова/коллокации, которые точно используете.', 'Решите, о чём будет **история**: конкретный момент с деталями (когда, где, кто, что чувствовали).']],
      ['h', 'Структура монолога'],
      ['olist', ['Вступление (1–2 предложения): _I\'d like to talk about…_', 'Пункты карточки по порядку — по 20–25 секунд на каждый.', 'Последний пункт (_explain why…_) — самый важный: 40+ секунд, чувства и рассуждения.', 'Если время осталось — добавьте: что вы думаете сейчас, что бы сделали иначе.']],
      ['ex', 'Карточка «Describe a skill you learned»\nЗаметки: _cooking — lockdown 2020 — YouTube + grandma\'s recipes — burnt the first loaf — now weekly — save money, healthier, confidence_', 'Пример заметок'],
      ['tip', 'Говорите, пока экзаменатор не остановит. Если закончили за 1 минуту — это сильно бьёт по Fluency. Тренируйтесь с таймером на 2 минуты.', 'Важно'],
      ['quiz', [{ q: 'Что писать в заметках?', o: ['Полный текст', 'Ключевые слова по каждому пункту', 'Ничего'], a: 1 }]],
    ],
  },
  {
    id: 's-part3', title: 'Part 3: развёрнутые ответы на абстрактные вопросы', min: 10, desc: 'Модель OREO и общество вместо «я»',
    blocks: [
      ['p', 'В Part 3 экзаменатор проверяет, умеете ли вы **рассуждать**. Говорите об обществе, людях в целом, тенденциях — не только о себе.'],
      ['h', 'Модель OREO'],
      ['list', ['**O**pinion — _I\'d argue that…_', '**R**eason — _mainly because…_', '**E**xample — _For instance, in my country…_', '**O**ther side / Outcome — _Having said that, … / So in the long run…_']],
      ['ex', '_Should children learn to cook at school?_\n_I\'d say yes, definitely. The main reason is that cooking is a basic life skill, and many young people leave home without knowing how to prepare a simple meal, which often leads to an unhealthy diet based on fast food. In Japan, for example, home economics is compulsory, and it seems to work well. Having said that, schools already have packed timetables, so perhaps it could be an after-school club rather than a core subject._', 'Ответ Band 7+'],
      ['h', 'Полезные приёмы'],
      ['list', ['Сравнение прошлого и настоящего: _Compared with my parents\' generation…_', 'Предположение о будущем: _I suspect that in twenty years…_', 'Условные: _If governments invested more in…, we would probably see…_', 'Взвешивание: _On the one hand… on the other…_']],
      ['quiz', [{ q: 'В Part 3 лучше говорить…', o: ['Только о личном опыте', 'Об обществе и тенденциях, подкрепляя примерами', 'Как можно короче'], a: 1 }]],
    ],
  },
  {
    id: 's-fluency', title: 'Fluency: как не замолкать', min: 8, desc: 'Естественные «паузы-заполнители» вместо «эээ»',
    blocks: [
      ['p', 'Беглость — это не скорость, а **отсутствие долгих неестественных пауз**. Носители тоже думают — но заполняют паузы словами.'],
      ['table', ['Ситуация', 'Фраза'], [
        ['Нужно время подумать', 'That\'s an interesting question… Let me think for a second.'],
        ['Не знаете ответа', 'I\'ve never really thought about it, but I suppose…'],
        ['Забыли слово', 'What\'s the word… it\'s a kind of… — объясните описанием'],
        ['Хотите уточнить', 'What I mean is… / To put it another way…'],
        ['Переход', 'Another thing is… / On top of that…'],
      ]],
      ['tip', 'Если забыли слово — **опишите** его («the thing you use to open wine bottles»). Это даже плюс к Lexical Resource: вы показываете умение перефразировать.', 'Забыли слово'],
      ['cmp', '_Ehm… ehm… I think… ehm… sport is… ehm… good._', '_Well, that\'s a tricky one. I suppose sport is good for people, mainly because…_', 'Заполненная пауза звучит естественно.'],
      ['quiz', [{ q: 'Что лучше всего сказать, если нужно подумать?', o: ['Ehm… ehm…', 'That\'s an interesting question — let me think.', 'Молчать'], a: 1 }]],
    ],
  },
  {
    id: 's-pron', title: 'Pronunciation: что реально важно', min: 9, desc: 'Ударение, интонация, ритм — и ошибки русскоговорящих',
    blocks: [
      ['list', ['**Ударение в словах:** _PHOtograph — phoTOgrapher — photoGRAPHic_; _deVElop_, _eCOnomy_, _CHOcolate_.', '**Фразовое ударение:** выделяйте важные слова, а не все подряд.', '**Интонация:** понижение в конце утверждения, без «монотонного гудения».', '**Слитность:** _an_apple_, _turn_off_ — слова не произносятся «по отдельности».']],
      ['h', 'Типичные ошибки русскоговорящих'],
      ['table', ['Звук', 'Ошибка', 'Как правильно'], [
        ['th [θ, ð]', 'сынк, зэ', 'кончик языка между зубами'],
        ['w', 'вэ', 'губы трубочкой, без касания зубов'],
        ['h', 'х (грубо)', 'лёгкий выдох'],
        ['ship / sheep', 'одинаково', 'короткий [ɪ] vs долгий [iː]'],
        ['звонкие на конце', 'бэт вместо bed', 'не оглушайте: bed, dog, five'],
      ]],
      ['tip', 'Лучшее упражнение — **shadowing**: включите образец, повторяйте за диктором с отставанием в полсекунды, копируя ритм и интонацию. Есть в тренажёрах.', 'Shadowing'],
      ['quiz', [{ q: 'Ударение в слове «economy»:', o: ['Economy', 'eCOnomy', 'ecoNOmy'], a: 1 }]],
    ],
  },
  {
    id: 's-range', title: 'Лексика и грамматика для Band 7', min: 9, desc: 'Идиомы к месту, коллокации, смешение времён',
    blocks: [
      ['h', 'Лексика'],
      ['list', ['Коллокации о себе: _I\'m a big fan of…, it\'s not really my cup of tea, I\'m into…, I can\'t stand…_', 'Точные прилагательные вместо good/bad: _rewarding, exhausting, breathtaking, overrated, cramped, vibrant._', 'Идиомы — 2–3 за интервью и **только к месту**: _once in a blue moon, a piece of cake, on the go._']],
      ['h', 'Грамматика: показывайте диапазон'],
      ['list', ['Present Perfect: _I\'ve been playing for ten years._', 'Used to: _I used to hate vegetables._', 'Второй/третий условный: _If I had more time, I\'d…; If I hadn\'t gone, I would never have…_', 'Пассив: _It\'s generally believed that…_', 'Относительные: _a friend who…, the place where…_']],
      ['cmp', '_I like music very much. Music is good. I like rock music._', '_I\'m a huge fan of music — it\'s pretty much the soundtrack to my day. I used to listen almost exclusively to rock, but lately I\'ve got into jazz, which I\'d never have expected._', 'Коллокации, used to, Present Perfect, относительное придаточное.'],
      ['quiz', [{ q: 'Какая фраза — естественная коллокация?', o: ['I am big fan from it', 'It\'s not really my cup of tea', 'It is my cup of coffee'], a: 1 }]],
    ],
  },
  {
    id: 's-self', title: 'Как проверять себя без экзаменатора', min: 7, desc: 'Запись, транскрипт, метрики и чек-лист',
    blocks: [
      ['p', 'Записывать себя и слушать — неприятно, но это **самый быстрый способ** роста. В приложении всё устроено так:'],
      ['olist', ['Отвечаете вслух (запись и/или диктовка в текст, либо впишите вручную, что сказали).', 'Смотрите автоматические метрики: длительность, темп (слов/мин), слова-паразиты, связки, разнообразие лексики.', 'Проходите чек-лист по 4 критериям и ставите себе оценку.', 'Сравниваете с образцом ответа — и **повторяете ответ ещё раз**, используя 2–3 фразы из образца.']],
      ['table', ['Метрика', 'Ориентир Band 7'], [['Темп', '110–160 слов в минуту'], ['Part 1', '15–30 секунд на ответ'], ['Part 2', '1:40–2:00'], ['Part 3', '40–60 секунд на ответ'], ['Слова-паразиты', 'менее 3 на 100 слов']]],
      ['tip', 'Второй ответ на тот же вопрос почти всегда на полбалла лучше первого. Повторение — это не жульничество, это тренировка.', 'Повторяйте'],
      ['quiz', [{ q: 'Какой темп речи ориентир для Band 7?', o: ['60–80 сл/мин', '110–160 сл/мин', '220+ сл/мин'], a: 1 }]],
    ],
  },
];

export const speakingPhrases = [
  ['Начать ответ', [['Well, to be honest, …', ''], ['Absolutely! I…', ''], ['Not really, I\'m afraid. …', ''], ['It depends on…', ''], ['I\'d say that…', ''], ['Funnily enough, …', '']]],
  ['Выиграть время', [['That\'s an interesting question.', ''], ['Let me think about that for a second.', ''], ['I\'ve never really thought about it, but…', ''], ['That\'s a tough one.', ''], ['How can I put this…', '']]],
  ['Мнение', [['I\'m convinced that…', ''], ['As far as I\'m concerned, …', ''], ['I tend to think that…', ''], ['I\'m in two minds about it.', 'сомневаюсь'], ['I couldn\'t agree more.', '']]],
  ['Предположение', [['I suppose / I guess…', ''], ['It\'s likely that…', ''], ['I\'d imagine that…', ''], ['There\'s a good chance that…', ''], ['I suspect that…', '']]],
  ['Сравнение', [['Compared with…, …', ''], ['Whereas in the past…, nowadays…', ''], ['It\'s nowhere near as… as…', ''], ['There\'s a world of difference between…', '']]],
  ['Part 2: структура', [['I\'d like to talk about…', ''], ['This happened about… years ago, when…', ''], ['What I remember most is…', ''], ['The reason it was so special is that…', ''], ['Looking back, …', ''], ['All in all, …', '']]],
  ['Part 3: развитие ответа', [['The main reason is that…', ''], ['Take… for example.', ''], ['Having said that, …', 'однако'], ['In the long run, …', 'в долгосрочной перспективе'], ['It\'s a double-edged sword.', 'палка о двух концах']]],
  ['Чувства и оценки', [['It was absolutely breathtaking.', ''], ['I was over the moon.', 'очень рад'], ['It was a bit of a let-down.', 'разочарование'], ['It really made my day.', ''], ['I found it incredibly rewarding.', '']]],
  ['Идиомы (к месту!)', [['once in a blue moon', 'очень редко'], ['a piece of cake', 'проще простого'], ['to be on the same page', 'понимать друг друга'], ['to hit the books', 'усердно учиться'], ['to take something with a pinch of salt', 'относиться скептически'], ['the best of both worlds', 'лучшее из двух вариантов']]],
];

export const morePart1 = [
  { topic: 'Neighbours', qs: ['Do you know your neighbours well?', 'How often do you talk to them?', 'Have your neighbours ever helped you?', 'What makes a good neighbour?'] },
  { topic: 'Photography', qs: ['Do you like taking photos?', 'What do you usually take photos of?', 'Do you prefer taking photos or being in them?', 'Do you print your photos?'] },
  { topic: 'Clothes', qs: ['What kind of clothes do you usually wear?', 'Do you wear different clothes at work and at home?', 'Do you care about fashion?', 'Have you ever bought clothes online?'] },
  { topic: 'Transport', qs: ['How do you usually travel to work or school?', 'Is public transport good where you live?', 'Do you prefer driving or being a passenger?', 'Would you like to cycle more?'] },
  { topic: 'Birthdays', qs: ['How do you usually celebrate your birthday?', 'Which birthday do you remember most?', 'Do you prefer giving or receiving presents?', 'Are birthdays important in your country?'] },
  { topic: 'Cooking', qs: ['Do you like cooking?', 'Who taught you to cook?', 'What is the easiest dish you can make?', 'Do you think children should learn to cook?'] },
  { topic: 'Social media', qs: ['Which social media do you use?', 'How much time do you spend on it each day?', 'Have you ever taken a break from social media?', 'What do you post?'] },
  { topic: 'Art', qs: ['Are you interested in art?', 'Did you draw or paint as a child?', 'Do you visit galleries or museums?', 'Is there any art in your home?'] },
  { topic: 'Sleep', qs: ['How many hours do you usually sleep?', 'Do you ever take naps?', 'What do you do if you can\'t fall asleep?', 'Do you sleep differently at weekends?'] },
  { topic: 'Languages', qs: ['How many languages can you speak?', 'Why are you learning English?', 'What is the most difficult part of learning English?', 'Would you like to learn another language?'] },
];

export const moreCards = [
  { id: 'c15', title: 'Describe a journey you remember well.', points: ['where you went', 'how you travelled', 'who you were with', 'and explain why you remember it'], part3: ['Why do people enjoy travelling?', 'How has travel changed in the last 30 years?', 'Is it better to travel alone or with others?', 'Will people travel less in the future because of climate change?'] },
  { id: 'c16', title: 'Describe a friend you have known for a long time.', points: ['who this person is', 'how you met', 'what you do together', 'and explain why your friendship has lasted'], part3: ['What makes a friendship last?', 'Is it easier to make friends as a child or as an adult?', 'Can social media friendships be real friendships?', 'Do men and women have different kinds of friendships?'] },
  { id: 'c17', title: 'Describe a time when you had to wait for something.', points: ['what you were waiting for', 'where you were', 'how long you waited', 'and explain how you felt'], part3: ['Are people less patient than in the past?', 'Why do some people hate waiting?', 'How can businesses reduce waiting times?', 'Is patience an important quality for children to learn?'] },
  { id: 'c18', title: 'Describe a sport or physical activity you enjoy.', points: ['what it is', 'when you started doing it', 'how often you do it', 'and explain why you enjoy it'], part3: ['Why do fewer adults play sport than children?', 'Should sport be compulsory at school?', 'Are professional athletes good role models?', 'How can governments encourage people to be more active?'] },
  { id: 'c19', title: 'Describe a meal you really enjoyed.', points: ['what you ate', 'where you had it', 'who you were with', 'and explain why you enjoyed it'], part3: ['How have eating habits changed in your country?', 'Is fast food a problem for society?', 'Why do people enjoy eating out?', 'Should schools teach children about nutrition?'] },
  { id: 'c20', title: 'Describe a piece of advice you received.', points: ['what the advice was', 'who gave it to you', 'whether you followed it', 'and explain how it helped you'], part3: ['Who do young people usually go to for advice?', 'Is advice from the internet reliable?', 'Do older people give better advice?', 'Why do some people refuse to take advice?'] },
  { id: 'c21', title: 'Describe a building you find interesting.', points: ['where it is', 'what it looks like', 'what it is used for', 'and explain why you find it interesting'], part3: ['Should old buildings be preserved or replaced?', 'What makes a city attractive to live in?', 'Do architects have a responsibility to the environment?', 'How will homes change in the future?'] },
  { id: 'c22', title: 'Describe a time you made a mistake.', points: ['what the mistake was', 'when it happened', 'what you did about it', 'and explain what you learned from it'], part3: ['Is it important to learn from mistakes?', 'Why are some people afraid of making mistakes?', 'Should schools punish students for mistakes?', 'Do leaders find it hard to admit mistakes?'] },
  { id: 'c23', title: 'Describe a hobby you would like to take up.', points: ['what the hobby is', 'why it interests you', 'what you would need', 'and explain how it would change your life'], part3: ['Why are hobbies important?', 'Do people have less free time than before?', 'Are expensive hobbies better than cheap ones?', 'How do hobbies differ between generations?'] },
  { id: 'c24', title: 'Describe a song or piece of music that is special to you.', points: ['what it is', 'when you first heard it', 'how often you listen to it', 'and explain why it is special'], part3: ['Why is music important in people\'s lives?', 'Should children learn a musical instrument?', 'How has technology changed the music industry?', 'Does music bring people from different cultures together?'] },
  { id: 'c25', title: 'Describe an interesting person you met recently.', points: ['who the person is', 'where you met', 'what you talked about', 'and explain why you found them interesting'], part3: ['Is it easy to meet new people where you live?', 'Do first impressions matter?', 'Why are some people more sociable than others?', 'How has technology changed the way people meet?'] },
  { id: 'c26', title: 'Describe a time you received good news.', points: ['what the news was', 'how you received it', 'who you told', 'and explain how you felt'], part3: ['Why does the media focus on bad news?', 'How do people share news today?', 'Is it better to hear bad news in person?', 'Do people trust the news less than in the past?'] },
  { id: 'c27', title: 'Describe a place where you like to relax.', points: ['where it is', 'how often you go there', 'what you do there', 'and explain why it is relaxing'], part3: ['Why do people find it hard to relax nowadays?', 'Is it important for cities to have quiet places?', 'Do people relax differently in different countries?', 'Should employers help staff reduce stress?'] },
  { id: 'c28', title: 'Describe an app or website you use often.', points: ['what it is', 'how you found it', 'what you use it for', 'and explain why you use it so much'], part3: ['Are people addicted to their phones?', 'Should children\'s screen time be limited?', 'How do apps make money?', 'Will apps replace some public services?'] },
  { id: 'c29', title: 'Describe a time you tried something new.', points: ['what you tried', 'when and where', 'how you felt before and after', 'and explain whether you would do it again'], part3: ['Why are some people afraid of new experiences?', 'Do young people take more risks than older people?', 'Is it important to step out of your comfort zone?', 'Should schools encourage students to take risks?'] },
  { id: 'c30', title: 'Describe a rule you think is important.', points: ['what the rule is', 'where it applies', 'who follows it', 'and explain why it is important'], part3: ['Why do some people break rules?', 'Should children help to make school rules?', 'Are there too many rules in modern society?', 'How should rule-breakers be punished?'] },
];

// Model answers (Band 8 style). Used for comparison and shadowing.
export const modelAnswers = {
  c1: `I'd like to talk about my grandmother, who has probably influenced me more than anyone else. She was a primary school teacher for nearly forty years, and when I was a child I spent almost every summer at her house in the countryside. What made her special was her incredible patience. She never raised her voice, even when I was being completely impossible, and she had this way of turning everyday chores into little lessons — we'd count apples in the garden, or she'd get me to read the recipe aloud while she cooked. She also had a huge library, and she'd lend me a book every week on the condition that I told her what I thought of it. Looking back, I think that's where my love of reading came from, and also my habit of questioning things rather than just accepting them. Even now, when I face a difficult decision, I often ask myself what she would do. So, all in all, she shaped not only my interests but also the kind of person I try to be.`,
  c2: `The place I'd love to go back to is a small coastal town in the south of Portugal called Lagos. I went there about three years ago with a couple of university friends, right after our final exams, so we were in a great mood. We spent most of the week exploring the coastline — there are these spectacular golden cliffs and hidden beaches that you can only reach by kayak, which was a bit nerve-racking but absolutely worth it. In the evenings we wandered around the old town, which is full of narrow cobbled streets and tiny family restaurants, and I think I ate grilled sardines every single night. The main reason I'd like to return is that we only scratched the surface. We never made it inland to the hills, and I'd love to see the area outside the peak season, when it's quieter and more authentic. Also, honestly, it was one of those trips where everything just clicked, and I'd like to see whether it would feel the same now.`,
  c3: `A skill I'm really glad I picked up is cooking — proper cooking, not just heating things up. I learned it during the lockdown in 2020, when I was stuck at home with a lot of free time and, frankly, getting tired of instant noodles. I started with simple YouTube tutorials and then moved on to my mum's old recipes, which she sent me photos of. My first attempts were pretty disastrous — I remember burning a loaf of bread so badly that the smoke alarm went off — but I gradually got the hang of it. These days I cook almost every evening and do a big batch on Sundays for the week ahead. I'd say it's useful for several reasons. First, it saves me a fortune compared with eating out. Second, I know exactly what's going into my food, so I eat much more healthily. And finally, it's become a way to switch off after work — chopping vegetables is surprisingly therapeutic. So it's definitely one of the most practical things I've ever learned.`,
  c4: `I'd like to talk about the film "Interstellar", which I first watched at the cinema when it came out, and which made a huge impression on me. It's a science fiction story about a group of astronauts who travel through a wormhole to find a new planet for humanity, because the Earth is gradually becoming uninhabitable. What struck me wasn't just the visual effects, although they were breathtaking, but the emotional side of the story — the relationship between the main character and his daughter, and the idea that time passes differently for them because of the physics involved. I left the cinema in a kind of daze. It actually got me interested in astronomy, and I ended up reading a couple of popular science books about black holes and relativity afterwards. I think it stayed with me because it managed to combine really big scientific ideas with something very human and personal, which is quite rare. I've watched it at least three times since, and I notice something new every time.`,
  c5: `I'm going to talk about a time I helped an elderly neighbour of mine, Mrs Kowalski, who lives on the floor below me. Last winter she slipped on some ice and broke her wrist, and since she lives alone and her children are abroad, she was really struggling with everyday things. So for about six weeks I did her shopping twice a week, picked up her prescriptions from the pharmacy and, every now and then, helped her with paperwork, because she couldn't write properly. It wasn't a huge effort on my part, but I could tell it made a big difference to her. Honestly, I got more out of it than I expected. We ended up having long chats over tea, and she told me fascinating stories about growing up in Poland after the war. It made me realise how isolated older people can be, especially in big cities, where you might not even know your neighbours' names. I felt genuinely proud, and we're still good friends now — she bakes me a cake every month as a thank-you.`,
  c6: `The piece of technology I couldn't live without is my e-reader. I bought it about four years ago, mainly because I was travelling a lot for work and was tired of carrying three or four heavy paperbacks in my suitcase. I use it pretty much every day — on the metro in the morning, during my lunch break, and in bed before I go to sleep, because the screen doesn't give off that harsh blue light like a phone does. What I find most useful is that I can carry hundreds of books in something lighter than a single paperback. It also has a built-in dictionary, so if I come across an unfamiliar English word, I just tap on it and get the definition immediately, which has done wonders for my vocabulary. And the battery lasts for weeks. I know some people say nothing beats the smell of a real book, and I do still buy hardbacks of my absolute favourites, but in terms of convenience, it's honestly been a game-changer for me.`,
  c7: `An important decision I made was to change my university course in my second year. I had originally enrolled in economics, mostly because my parents thought it would lead to a secure job, but after a year I realised I was completely unmotivated. I was dragging myself to lectures, and my grades reflected that. I thought about it for months — I talked to my tutors, to students on other courses, and, of course, to my parents, which was the hardest conversation. In the end, I switched to computer science, which I'd always been interested in as a hobby. It was a risky move, because I had to start almost from scratch and it meant an extra year of study. But it turned out to be the best decision I've ever made. Not only did my grades improve dramatically, but I also found a career I genuinely enjoy. It taught me that it's better to admit a mistake early than to keep going in the wrong direction just because you've already invested time in it.`,
  c8: `I'd like to describe the New Year celebrations in my home town, which are, without doubt, the biggest event of the year for us. They take place, obviously, on the night of the thirty-first of December, and the whole town gathers in the main square. In the weeks before, people decorate their homes and there's a huge Christmas tree in the centre, covered in lights. On the night itself, families have a big dinner at home — there's always far too much food — and then just before midnight everyone heads out to the square to watch the fireworks. Strangers hug each other, there's music, and it's freezing cold, but nobody seems to mind. What I enjoy most is the atmosphere. It's one of the few times when you see people of all ages celebrating together, from small children to grandparents. Also, it's a moment when you reflect on the past year and make plans for the next, which I find quite meaningful. So it's a mix of fun and something a bit more emotional.`,
  c9: `A goal I'm working towards at the moment is getting an IELTS score of seven or higher, because I'm planning to apply for a master's programme in the UK next year. I set this goal about six months ago, when I started researching universities and realised that most of the ones I'm interested in require at least a seven overall. To be honest, at first I underestimated how much work it would take. My reading and listening were fine, but my writing was quite weak. So now I study for about an hour every day — I do practice tests at weekends, I write an essay every few days and compare it with model answers, and I've started recording myself speaking, which was painful at first but really helps. The reason it matters so much to me is that studying abroad has been a dream of mine since I was a teenager. It's not just about the degree — it's about becoming more independent and seeing the world from a different perspective. So I'm determined to get there.`,
  c11: `One place I really love is Gorky Park in Moscow, which is right in the city centre, along the bank of the river. It's quite a large park, with wide tree-lined avenues, a big pond, fountains, and lots of flower beds, and in recent years it's been completely renovated, so it's very well looked after. What I like is that it's different in every season. In summer, people go there to cycle, rollerblade, do yoga on the grass or just lie in the sun, and there are open-air cinemas in the evenings. In winter, the paths are flooded to make an enormous ice rink, which is incredibly atmospheric with music and lights. I go there whenever I need to clear my head. Living in a big, noisy city, it's easy to feel stressed, and the park is one of the few places where you can slow down. I also like the fact that it brings together all kinds of people — families, students, elderly couples — so it feels like the heart of the city.`,
  c13: `An object that's really important to me is an old wristwatch that belonged to my grandfather. He gave it to me on my eighteenth birthday, just a few months before he passed away, so I've had it for about seven years now. It's nothing fancy — a simple steel watch with a leather strap that I've had to replace twice — and it's actually a few minutes slow most of the time. But it means a lot to me because of the story behind it. My grandfather wore it every single day for over forty years, including when he worked as an engineer building bridges, and he used to tell me that it had "seen more of the country than most people". When he gave it to me, he said that time is the only thing you can never get back, so I should use it well. I wear it on important occasions, like exams and job interviews, almost like a lucky charm, and whenever I look at it, I'm reminded of him and of that advice.`,
  c14: `Something useful I learned online recently was how to make a proper budget. About a year ago I realised that, even though I had a decent salary, I never seemed to have any money left at the end of the month, which was pretty frustrating. So I started searching for advice, and I came across a really good YouTube channel run by a financial adviser who explains things in a very clear, down-to-earth way. I watched a whole series of her videos and learned about the "fifty-thirty-twenty" rule, where you split your income into needs, wants and savings. She also recommended tracking every expense for a month, which was eye-opening — I discovered I was spending a ridiculous amount on food delivery. I set up a simple spreadsheet based on her template, and within a few months I'd built up a small emergency fund. So it was incredibly useful. It's a good example of how the internet can be a fantastic resource, as long as you choose your sources carefully.`,
};

export const part1Samples = {
  'Work or studies': { q: 'Do you work or are you a student?', a: 'I\'m actually doing both at the moment. I work part-time as a junior developer at a small tech company, and I\'m also finishing a master\'s degree in data science, so life is pretty hectic, but I enjoy the variety.' },
  Hometown: { q: 'What do you like about living there?', a: 'I\'d say the best thing is that it\'s compact — you can walk almost everywhere, and it\'s surrounded by forests, so it\'s easy to escape into nature at weekends. The downside is that there isn\'t much nightlife, but I can live with that.' },
  Accommodation: { q: 'Which room do you spend the most time in?', a: 'Probably the living room, because it doubles as my office. I\'ve set up a desk by the window, so I work there during the day, and in the evening it\'s where I relax and watch films. It\'s definitely the heart of the flat.' },
  Music: { q: 'What kind of music do you like?', a: 'I\'ve got quite eclectic taste, to be honest. I used to listen almost exclusively to rock, but these days I\'m more into jazz and lo-fi, especially when I\'m studying, because it helps me concentrate without being distracting.' },
  Weather: { q: 'Does the weather affect your mood?', a: 'Absolutely. In winter, when it gets dark at four in the afternoon, I find it really hard to stay motivated. As soon as spring arrives and the days get longer, I feel like a completely different person — much more energetic.' },
  Reading: { q: 'Do you prefer paper books or e-books?', a: 'It depends. For travelling, e-books are unbeatable because they\'re so light, but for books I really love, I prefer a physical copy. There\'s something about turning the pages that a screen can\'t replace.' },
  Technology: { q: 'Could you live without the internet for a week?', a: 'I suppose I could, but it would be a real struggle, mainly because of work — everything I do is online. On holiday, though, I\'ve tried a "digital detox" for a few days, and it was surprisingly refreshing.' },
  Food: { q: 'Do you prefer eating at home or eating out?', a: 'Generally, I prefer eating at home — it\'s cheaper and healthier, and I enjoy cooking. That said, eating out once in a while is a nice treat, especially if it\'s a cuisine I can\'t make myself, like sushi.' },
  Sport: { q: 'Do you do any sport?', a: 'Yes, I go swimming two or three times a week before work. I took it up a couple of years ago because of back problems from sitting at a desk all day, and it\'s made a huge difference — I hardly ever have back pain now.' },
  'Free time': { q: 'What do you do in your free time?', a: 'I\'m a bit of a homebody, to be honest. I love reading, playing board games with friends and, recently, I\'ve got into baking bread, which is a great way to switch off after a long week.' },
  Travel: { q: 'Where would you like to go in the future?', a: 'Japan is at the top of my list. I\'m fascinated by the contrast between ultra-modern cities like Tokyo and the traditional temples in Kyoto, and I\'d love to try authentic Japanese food rather than the versions we get here.' },
  Shopping: { q: 'Do you prefer shopping online or in shops?', a: 'For most things, I\'d say online, simply because it\'s more convenient and you can compare prices easily. But for clothes and shoes, I still prefer going to a shop, because I need to try things on.' },
  Friends: { q: 'Is it easy to make new friends as an adult?', a: 'Not really, in my experience. At school and university you\'re surrounded by people your age, but as an adult everyone\'s so busy with work and family. I\'ve found that joining clubs or classes is the best way to meet people.' },
  Mornings: { q: 'Are you a morning person?', a: 'Definitely not! I\'m much more productive in the evening. I need at least two cups of coffee before I can have a proper conversation, so I try not to schedule anything important before ten.' },
};

export const jamTopics = ['your favourite season', 'a city you know well', 'why people should learn languages', 'the best way to relax', 'social media', 'your ideal job', 'public transport', 'a book you read recently', 'online shopping', 'sport', 'the weather in your country', 'a family tradition', 'working from home', 'healthy eating', 'a hobby you enjoy', 'travelling alone', 'your hometown in the future', 'the internet', 'music', 'friendship', 'saving money', 'the environment', 'learning from mistakes', 'technology in education', 'your favourite room', 'advertising', 'tourism', 'films vs books', 'time management', 'pets'];

export const drillFillers = [
  { q: 'Экзаменатор: «Why do people like festivals?» Вам нужно 2 секунды подумать. Лучшее начало:', o: ['Ehhh… mmm…', 'That\'s an interesting question — I suppose it\'s mainly because…', 'I don\'t know.'], a: 1 },
  { q: 'Вы забыли слово «corkscrew». Что сказать?', o: ['Замолчать', 'It\'s… the thing you use to open a bottle of wine.', 'Сказать по-русски'], a: 1 },
  { q: 'Самый естественный ответ на «Do you like your job?»', o: ['Yes, I like my job.', 'Yes.', 'Yeah, for the most part. It\'s challenging, but the people are great, and I\'m learning a lot.'], a: 2 },
  { q: 'Вы не поняли вопрос. Что сказать?', o: ['What?', 'Sorry, could you repeat the question, please?', 'Ничего, отвечать наугад'], a: 1 },
  { q: 'Как лучше передать «очень редко»?', o: ['very very rarely', 'once in a blue moon', 'one time in year'], a: 1 },
  { q: 'Part 3: «Will robots replace teachers?» Лучшее начало:', o: ['Yes.', 'I doubt it, at least not completely. While technology can…', 'Robots is good.'], a: 1 },
  { q: 'Как естественно добавить вторую мысль?', o: ['And also and…', 'On top of that, …', 'Secondly of all, …'], a: 1 },
  { q: 'Как уйти от категоричности?', o: ['Everyone thinks that…', 'I\'d say that, generally speaking, …', 'It is 100% true that…'], a: 1 },
  { q: 'Естественная реакция на «Have you ever been to Japan?» (нет):', o: ['No.', 'No, never, unfortunately — but it\'s top of my travel wish list.', 'No, I have never been in Japan never.'], a: 1 },
  { q: 'Part 2: время почти закончилось, а последний пункт не раскрыт. Что сказать?', o: ['Молчать', 'And the reason it matters so much to me is…', 'That\'s all.'], a: 1 },
  { q: 'Какая фраза звучит естественно?', o: ['I am agree with you.', 'I completely agree.', 'I am agreeing.'], a: 1 },
  { q: 'Какая фраза звучит естественно?', o: ['It depends of the situation.', 'It depends on the situation.', 'It is depend on situation.'], a: 1 },
].map(x => ({ ...x }));
