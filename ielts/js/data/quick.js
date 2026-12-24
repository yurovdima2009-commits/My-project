// Content for «Скорость»: ready answer frames, universal arguments and sample ideas for Task 2 topics.

// Answer frames by question type. First match wins, so the order matters.
// steps: [что сделать, готовое начало]
export const FRAMES = [
  { id: 'change', name: 'Как изменилось?', re: /\bchang(ed|ing)\b|than in the past|used to|\bstill the\b|than when you/i,
    steps: [['Ответ', 'It\'s changed quite a lot, I\'d say.'], ['Раньше', 'In the past, people tended to…'], ['Сейчас', 'These days, though, … mainly because…']] },
  { id: 'future', name: 'Что будет?', re: /^(how )?will\b/i,
    steps: [['Прогноз', 'I\'d say it\'s quite likely that…'], ['Причина', 'The main reason is that…'], ['Условие', 'If that happens, …']] },
  { id: 'choice', name: 'Что лучше?', re: /\bprefer\b|^is it (better|easier)\b|preserved or replaced/i,
    steps: [['Выбор', 'I\'d go for…, no question.'], ['Причина', 'That\'s mainly because…'], ['Второй вариант', 'The other option is fine, but…']] },
  { id: 'should', name: 'Нужно ли?', re: /^should\b|^do you think .*\bshould\b|^do .*\bresponsib/i,
    steps: [['Позиция', 'I\'d say yes, up to a point.'], ['Причина', 'If they did that, …'], ['Но', 'That said, …']] },
  { id: 'why', name: 'Почему?', re: /^why\b/i,
    steps: [['Причина', 'I think the main reason is that…'], ['Пример', 'Take my friends, for example: …'], ['Ещё', 'Another thing is that…']] },
  { id: 'effect', name: 'Как влияет?', re: /^what are the effects\b/i,
    steps: [['Главный эффект', 'The biggest effect is probably on…'], ['Почему', 'What happens is that…'], ['Пример', 'You can see this when…']] },
  { id: 'fact', name: 'Как часто, где, когда?', re: /^(how often|how long|how many|how much|where is|where did|when|who taught|do you (work or|live in))\b/i,
    steps: [['Факт', 'I\'d say about… / It\'s… / At the moment, I…'], ['Деталь', 'I usually… / What I like about it is…'], ['Исключение', 'Although recently I\'ve…']] },
  { id: 'yesno', name: 'Да или нет?', re: /^(do|does|did|are|is|have|has|can|could|would|was|were)\b/i,
    steps: [['Ответ', 'Yeah, definitely. / Not really, to be honest.'], ['Причина', 'It\'s mostly because…'], ['Пример', 'For example, …']] },
  { id: 'open', name: 'Что, какой?', re: /./,
    steps: [['Первое, что пришло', 'The first thing that comes to mind is…'], ['Почему', 'The reason I say that is…'], ['Пример', 'For instance, …']] },
];
export const frameFor = q => FRAMES.find(f => f.re.test(q.trim()));

// Connectors for the «Цепочка» drill, in a natural order.
export const CHAIN = [
  ['because…', 'назовите причину'],
  ['For example, …', 'приведите случай из жизни'],
  ['Another thing is that…', 'добавьте вторую мысль'],
  ['On the other hand, …', 'посмотрите с другой стороны'],
  ['If I had a choice, I\'d…', 'пофантазируйте'],
  ['So, all in all, …', 'подведите итог'],
];

export const NUDGES = ['What I mean is that…', 'For example, …', 'This matters because…', 'On the other hand, …', 'As a result, …', 'I remember when…', 'Another point is that…'];

// Universal arguments: seven angles that fit almost any topic.
export const ANGLES = [
  { id: 'money', name: 'Деньги', ask: 'Кто платит? Кто экономит?', en: 'It saves money that could be spent on more urgent needs.', use: 'бесплатное образование, налоги, транспорт, спорт' },
  { id: 'time', name: 'Время', ask: 'Быстрее или дольше? Удобнее?', en: 'It frees up time for family, rest and study.', use: 'технологии, работа, онлайн-покупки' },
  { id: 'health', name: 'Здоровье', ask: 'Что с телом? Что со стрессом?', en: 'It has a direct effect on people\'s physical and mental health.', use: 'еда, спорт, город, соцсети' },
  { id: 'skills', name: 'Навыки', ask: 'Чему человек научится или разучится?', en: 'It teaches people skills they will use throughout their lives.', use: 'школа, работа, путешествия, волонтёрство' },
  { id: 'people', name: 'Отношения', ask: 'Люди станут ближе или дальше друг от друга?', en: 'It brings people closer together and builds trust.', use: 'семья, соседи, праздники, интернет' },
  { id: 'nature', name: 'Природа', ask: 'Больше или меньше отходов и выбросов?', en: 'It reduces pollution and the waste we produce.', use: 'транспорт, туризм, покупки, энергия' },
  { id: 'fair', name: 'Справедливость', ask: 'Кому станет лучше, а кому хуже?', en: 'It gives everyone an equal chance, whatever their income.', use: 'налоги, медицина, музеи, законы' },
];

export const RESCUE = [
  ['Нужны 2 секунды', 'That\'s an interesting question. Let me think…'],
  ['Никогда об этом не думали', 'I\'ve never really thought about it, but I suppose…'],
  ['Нет своего мнения', 'I can see both sides, but if I had to choose, I\'d say…'],
  ['Нет опыта', 'I haven\'t tried it myself, but a friend of mine…'],
  ['Забыли слово', 'I can\'t remember the exact word, but it\'s a kind of…'],
  ['Запутались в предложении', 'Sorry, let me put it another way.'],
  ['Мысль закончилась', 'So yeah, that\'s the main reason, really.'],
];

// Sample ideas for Task 2 prompts from data/prompts.js: id -> [[роль, идея, развитие]]
export const IDEAS = {
  e1: [['за', 'Children need money skills', 'Many adults fall into debt because nobody taught them how to budget.'], ['за', 'Cooking leads to better health', 'Those who can cook rely less on fast food.'], ['против', 'History develops critical thinking', 'Pupils learn to compare sources and question what they are told.'], ['против', 'Parents can teach practical skills', 'Cooking is easy to learn at home, while history needs a trained teacher.']],
  e3: [['за', 'Talent matters more than income', 'Bright students from poor families could get a degree.'], ['за', 'The whole economy gains', 'More doctors and engineers pay more tax later.'], ['против', 'It is very expensive for taxpayers', 'Schools and hospitals might lose funding.'], ['против', 'People value what they pay for', 'Some students may drop out more easily if it costs nothing.']],
  e4: [['причина', 'Better universities and careers', 'A foreign degree often impresses employers.'], ['причина', 'Learning a language faster', 'Students use it every day, not only in class.'], ['плюс', 'Independence', 'They learn to manage money and solve problems alone.'], ['минус', 'Brain drain', 'Many graduates never return to their home country.']],
  e7: [['плюс', 'Maturity', 'Students return knowing what they really want to study.'], ['плюс', 'Work experience and savings', 'A year of work helps to pay tuition fees.'], ['минус', 'Losing the study habit', 'Some never go back to education.'], ['минус', 'It can be costly', 'Travelling for a year is only possible for wealthier families.']],
  e9: [['за', 'Children are already tired', 'After a full school day they need sleep and exercise.'], ['за', 'It is unfair', 'Some parents can help, while others work late.'], ['против', 'Practice makes knowledge stick', 'A rule in maths is forgotten without repetition.'], ['против', 'It builds self-discipline', 'Pupils learn to plan their time without a teacher.']],
  e11: [['за', 'Jobs will disappear', 'Office and factory staff may be replaced first.'], ['за', 'Fake content', 'It is getting harder to tell real videos from generated ones.'], ['против', 'Better medicine', 'Software can spot diseases on scans at an early stage.'], ['против', 'Less routine work', 'People can focus on creative and human tasks.']],
  e14: [['за', 'Protection from harmful content', 'Young children cannot judge what is dangerous online.'], ['за', 'Better sleep and concentration', 'Phones distract pupils from homework and rest.'], ['против', 'Safety', 'Parents can call their child at any moment.'], ['против', 'A ban does not teach self-control', 'It is wiser to set limits and explain them.']],
  e16: [['проблема', 'Anxiety and low self-esteem', 'Teenagers compare their lives with perfect pictures.'], ['проблема', 'Less time for real life', 'Hours of scrolling replace sport and sleep.'], ['решение', 'Built-in time limits', 'Apps could lock after an hour a day.'], ['решение', 'Phone-free time at home', 'Families could agree not to use phones at dinner.']],
  e20: [['за', 'Factories pollute the most', 'One power plant produces more emissions than thousands of homes.'], ['за', 'Only governments can pass laws', 'A ban on plastic bags works overnight.'], ['против', 'Small actions add up', 'Millions of people sorting rubbish make a real difference.'], ['против', 'Customers influence companies', 'Businesses change when people stop buying harmful products.']],
  e21: [['причина', 'Single-use packaging', 'Bottles and bags are used for minutes and thrown away.'], ['причина', 'Poor waste collection', 'In some regions rubbish goes straight into rivers.'], ['решение', 'Deposits on bottles', 'People return bottles to get their money back.'], ['решение', 'Ban on throwaway items', 'Shops would switch to paper or reusable packaging.']],
  e28: [['за', 'Higher prices change habits', 'People buy fewer sugary drinks when they cost more.'], ['за', 'Money for hospitals', 'The tax could pay for treating diabetes.'], ['против', 'The poor suffer most', 'Cheap food takes up a large part of their budget.'], ['против', 'Education works better', 'People need to know how to eat well, not just pay more.']],
  e29: [['причина', 'Desk jobs', 'Many people sit for eight hours and then drive home.'], ['причина', 'Entertainment at home', 'Games and series replace outdoor activities.'], ['решение', 'Free sports grounds', 'People exercise more when a court is next to their house.'], ['решение', 'Support from employers', 'Companies could pay for gym memberships.']],
  e31: [['причина', 'Exam pressure', 'Students feel that one mark decides their future.'], ['причина', 'Social media', 'Constant comparison makes young people feel like failures.'], ['решение', 'School psychologists', 'Pupils need someone to talk to for free.'], ['решение', 'Open conversations', 'When adults discuss stress, teenagers are less ashamed of it.']],
  e34: [['за', 'Rested staff work better', 'People make fewer mistakes after a longer weekend.'], ['за', 'More time for family', 'Parents could spend a whole extra day with their children.'], ['против', 'Some services cannot stop', 'Hospitals would have to hire more people.'], ['против', 'Longer working days', 'Doing the same work in four days may cause more stress.']],
  e36: [['причина', 'Better pay', 'Changing company is often the quickest way to earn more.'], ['причина', 'Industries change fast', 'Some professions disappear, so people have to retrain.'], ['плюс', 'A wider range of skills', 'Each job teaches something new.'], ['минус', 'Less stability', 'It is harder to get a mortgage without a steady income.']],
  e37: [['за', 'We spend most of our lives at work', 'Doing a job you hate damages your health.'], ['за', 'Motivation leads to success', 'People who enjoy their work improve faster and earn more later.'], ['против', 'Bills come first', 'Parents with small children cannot live on enthusiasm.'], ['против', 'Money buys freedom', 'A good salary pays for hobbies and travel outside work.']],
  e46: [['причина', 'Everyone moves to big cities', 'Most well-paid jobs are there, so demand keeps growing.'], ['причина', 'Flats bought as investments', 'Many homes stand empty while prices rise.'], ['решение', 'Affordable housing', 'The state could build homes for teachers and nurses.'], ['решение', 'Jobs in smaller towns', 'Remote work allows people to leave the capital.']],
  e52: [['за', 'Cameras discourage criminals', 'Thieves avoid places where they are filmed.'], ['за', 'Evidence for the police', 'Recordings help to find offenders quickly.'], ['против', 'Loss of privacy', 'Innocent people are watched all day.'], ['против', 'Causes remain', 'Poverty and unemployment push people towards crime.']],
  e57: [['за', 'It creates false needs', 'People replace phones that still work perfectly.'], ['за', 'Children are easy targets', 'They cannot tell an advert from advice.'], ['против', 'It informs customers', 'We find out about new and cheaper products.'], ['против', 'It pays for free content', 'Many websites could not exist without adverts.']],
  e59: [['за', 'Culture for everyone', 'A family with three children may not be able to afford tickets.'], ['за', 'Education', 'School groups could visit as often as they like.'], ['против', 'Museums need money', 'Restoring paintings and paying staff is expensive.'], ['против', 'Overcrowding', 'Free entry may lead to queues and noise.']],
  e62: [['за', 'Apps are quick and free', 'A tourist can translate a menu in seconds.'], ['за', 'Time could go on other skills', 'Learning a language takes years.'], ['против', 'Apps miss humour and emotion', 'You cannot build a friendship through a translator.'], ['против', 'It trains the brain', 'Language learners improve their memory and attention.']],
  e65: [['проблема', 'Damage to historic sites', 'Thousands of visitors a day wear down old stones.'], ['проблема', 'Locals are pushed out', 'Flats become holiday rentals and rents rise.'], ['решение', 'Daily visitor limits', 'Tickets could be booked online in advance.'], ['решение', 'Promoting other places', 'Less famous towns would gain income.']],
  e67: [['за', 'Cleaner air', 'Fewer exhaust fumes mean fewer lung problems.'], ['за', 'Safer, quieter streets', 'Children can walk and cycle without danger.'], ['против', 'Shops may lose customers', 'Some people will go to a mall with parking instead.'], ['против', 'Not everyone can walk', 'Disabled and elderly people depend on cars.']],
  e69: [['причина', 'Too many private cars', 'Often there is only one person in each car.'], ['причина', 'Weak public transport', 'Buses are slow and rarely come on time.'], ['решение', 'Bus lanes', 'If a bus is faster than a car, people will switch.'], ['решение', 'Flexible working hours', 'Not everyone would travel at nine in the morning.']],
  e74: [['за', 'Urgent problems come first', 'Millions of people still lack clean water.'], ['за', 'Results are uncertain', 'A mission may cost billions and fail.'], ['против', 'Space research helps on Earth', 'Satellites predict storms and guide ships.'], ['против', 'It inspires young scientists', 'Many engineers chose their job because of space.']],
  e79: [['причина', 'Screens instead of streets', 'Video games are easier to start than a football match.'], ['причина', 'Too much homework', 'Pupils have no free time on weekdays.'], ['решение', 'More PE lessons', 'Daily sport at school reaches every child.'], ['решение', 'Parents as an example', 'Children who cycle with their family keep doing it.']],
};
