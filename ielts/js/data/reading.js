// Original practice passages in IELTS Academic format.
export const readingTests = [
  {
    id: 'r1',
    title: 'The Return of the Urban Beekeeper',
    level: 'Passage 1 · Лёгкий',
    minutes: 20,
    topic: 'Экология',
    paragraphs: [
      ['A', 'Twenty years ago, the idea of keeping bees on the roof of a city office block would have struck most people as eccentric, if not dangerous. Today, hives can be found on top of hotels, railway stations and art galleries from London to Tokyo. In Paris alone, an estimated 1,500 hives are registered within the city limits, and several luxury restaurants proudly serve honey produced a few metres above their dining rooms. The trend has been driven partly by alarming headlines about the global decline of pollinators, and partly by a growing desire among city dwellers to reconnect with the natural world.'],
      ['B', 'Surprisingly, cities can be good places for bees. Urban parks, gardens, cemeteries and even the weeds that grow along railway lines provide a wide variety of flowering plants over a long season. In contrast, many rural areas are now dominated by vast fields of a single crop, which flowers for only a few weeks before leaving the landscape effectively empty of food. Cities are also, on average, two or three degrees warmer than the surrounding countryside, which allows colonies to remain active earlier in spring and later in autumn. Some studies have even found that urban hives produce more honey per colony than rural ones, although the results vary considerably from city to city.'],
      ['C', "Yet ecologists have begun to question whether the boom in urban beekeeping is really helping nature. The honeybee is just one of more than 20,000 bee species worldwide, and most of the others are solitary insects that do not live in hives or produce honey. These wild bees are often far more important pollinators of native plants. A study in Paris published in 2019 found that as the number of honeybee hives increased, the number of wild pollinators visiting flowers fell. The researchers' explanation was simple competition: a single strong colony can contain 50,000 workers, and together they may collect several kilograms of pollen and nectar every week, leaving little for other insects."],
      ['D', 'There are also concerns about disease. Honeybees, particularly those kept at high densities, can carry viruses and parasites that may spread to wild bumblebees through shared flowers. Beekeepers who are new to the hobby may not recognise the early signs of infection, and inspections by the authorities are rare in many cities. For this reason, some experts argue that would-be urban beekeepers should be required to complete a training course before they are allowed to set up a hive.'],
      ['E', "In response to these criticisms, a number of cities have changed their approach. Instead of encouraging more hives, local governments in places such as Zurich and Toronto are concentrating on creating habitats for wild pollinators. This means planting native wildflowers, leaving areas of grass uncut through the summer and installing so-called 'bee hotels' — bundles of hollow stems or blocks of wood drilled with small holes, where solitary bees can lay their eggs. These measures are cheap and, unlike hives, require almost no ongoing maintenance."],
      ['F', 'None of this means that urban beekeeping should be abandoned. Hives on rooftops remain a powerful tool for education, and many school programmes use them to teach children about ecology and food production. What is needed, ecologists say, is balance: the number of hives in any area should be matched to the amount of available forage, and every new hive should be accompanied by an increase in flowering plants. As one researcher put it, "Putting a beehive on a roof to save the bees is like keeping chickens to save the birds."'],
    ],
    groups: [
      {
        type: 'match',
        instructions: 'The passage has six paragraphs, A–F. Choose the correct heading for paragraphs B–F from the list of headings below.',
        options: [
          { key: 'i', text: 'A cheaper alternative focused on other species' },
          { key: 'ii', text: 'Why urban environments can suit bees' },
          { key: 'iii', text: 'The financial rewards of selling city honey' },
          { key: 'iv', text: 'Competition for limited resources' },
          { key: 'v', text: 'A health risk to other insects' },
          { key: 'vi', text: 'Calls to ban beekeeping in cities' },
          { key: 'vii', text: 'A case for a more careful approach' },
          { key: 'viii', text: 'The history of beekeeping in Europe' },
        ],
        items: [
          { text: 'Paragraph B', answer: 'ii', explain: 'B объясняет, почему в городах много цветов и тепло — города подходят пчёлам.' },
          { text: 'Paragraph C', answer: 'iv', explain: '«simple competition… leaving little for other insects» — конкуренция за ресурсы.' },
          { text: 'Paragraph D', answer: 'v', explain: 'Вирусы и паразиты могут передаваться диким шмелям — риск для здоровья других насекомых.' },
          { text: 'Paragraph E', answer: 'i', explain: 'Города создают среду для диких опылителей; «these measures are cheap».' },
          { text: 'Paragraph F', answer: 'vii', explain: '«What is needed… is balance» — призыв к более взвешенному подходу. vi — ловушка: «None of this means… should be abandoned».' },
        ],
      },
      {
        type: 'tfng',
        items: [
          { text: 'Paris has more registered hives than any other European city.', answer: 'NOT GIVEN', explain: 'Упоминается только число ульев в Париже (1,500), сравнения с другими городами нет.' },
          { text: 'Large single-crop farms provide bees with food for only a short period.', answer: 'TRUE', explain: '«a single crop, which flowers for only a few weeks».' },
          { text: 'Urban hives always produce more honey than rural hives.', answer: 'FALSE', explain: '«Some studies… although the results vary considerably» — не всегда.' },
          { text: 'Most bee species live in colonies and make honey.', answer: 'FALSE', explain: '«most of the others are solitary insects that do not live in hives or produce honey».' },
          { text: 'Authorities in many cities regularly inspect urban hives.', answer: 'FALSE', explain: '«inspections by the authorities are rare in many cities».' },
        ],
      },
      {
        type: 'gap',
        instructions: 'Complete the sentences below. Choose NO MORE THAN TWO WORDS AND/OR A NUMBER from the passage for each answer.',
        items: [
          { text: 'A strong honeybee colony may contain as many as ___ workers.', answer: ['50,000', '50000', 'fifty thousand'], explain: '«a single strong colony can contain 50,000 workers».' },
          { text: 'Bee hotels give solitary bees a place to lay their ___.', answer: ['eggs'], explain: '«where solitary bees can lay their eggs».' },
          { text: 'Some experts believe new beekeepers should complete a ___ before setting up a hive.', answer: ['training course'], explain: '«should be required to complete a training course».' },
        ],
      },
    ],
  },

  {
    id: 'r2',
    title: 'Sleeping on It: How Sleep Shapes Memory',
    level: 'Passage 2 · Средний',
    minutes: 20,
    topic: 'Наука / Психология',
    paragraphs: [
      ['A', 'For centuries, sleep was regarded as a passive state in which the mind simply switched off for the night. Yet many cultures have long held that a good night\'s rest can help us think more clearly, and the English expression "to sleep on it" reflects a belief that difficult decisions become easier in the morning. Modern neuroscience suggests that this folk wisdom contains more than a grain of truth. Since the 1950s, when researchers first recorded the stage of sleep known as rapid eye movement (REM), scientists have known that the sleeping brain is anything but idle.'],
      ['B', 'A night\'s sleep is made up of a series of cycles, each lasting roughly 90 minutes. Within each cycle, the brain moves through several stages of non-REM sleep, including the deepest stage, called slow-wave sleep, before entering a period of REM, when most vivid dreaming takes place. The balance between these stages changes as the night goes on: slow-wave sleep dominates the first few cycles, while REM periods become longer towards morning. This is one reason why cutting a night short, rather than going to bed late, may have particular effects on the brain.'],
      ['C', 'Some of the first convincing evidence that sleep helps learning came from a study published in 1994 by a team at the Weizmann Institute in Israel. Volunteers were trained to spot a small target on a computer screen. Those who were allowed to sleep normally performed better the next day, even without further practice, but this overnight improvement disappeared when the researchers repeatedly woke participants during REM sleep. Later work led by Jan Born in Germany pointed to the importance of slow-wave sleep for remembering facts. In one typical experiment, people who learned lists of word pairs in the evening and then slept recalled 20 to 40 per cent more of them than people who spent the same period awake.'],
      ['D', 'How might this happen? A clue came from experiments with rats. When the animals explored a maze, particular cells in the hippocampus — a region of the brain essential for forming new memories — fired in a recognisable order. During the rats\' subsequent sleep, the same cells fired again in the same sequence, as though the animals were rehearsing their route. Scientists call this process "replay", and many now believe that it allows memories to be gradually transferred from the hippocampus, which acts as a temporary store, to the cortex, where they can be kept for the long term.'],
      ['E', 'Sleep does not appear to strengthen all memories equally. In several studies, participants who were told that they would be tested on certain information later benefited more from sleep than those who were not told, suggesting that the sleeping brain gives priority to what it considers useful. Emotional memories also seem to be preferentially preserved. Perhaps most strikingly, sleep may help people to see problems in a new way. In a 2004 experiment, volunteers practised a number puzzle that contained a hidden shortcut. After a night\'s sleep, 59 per cent discovered the shortcut, compared with about 23 per cent of those who had stayed awake.'],
      ['F', 'The findings have obvious implications for students. Staying up all night to revise is likely to be counterproductive, since it removes the very process that helps information to stick. Even a daytime nap of 60 to 90 minutes, long enough to include slow-wave sleep, appears to improve recall. Researchers are careful, however, not to overstate their case. Much of the evidence comes from laboratory studies of healthy young adults, and it remains unclear how far the results apply to older people, or to the complex kinds of learning that take place in classrooms.'],
    ],
    groups: [
      {
        type: 'match',
        instructions: 'The passage has six paragraphs, A–F. Which paragraph contains the following information? You may use any letter more than once.',
        options: ['A', 'B', 'C', 'D', 'E', 'F'].map(k => ({ key: k, text: 'Paragraph ' + k })),
        items: [
          { text: 'a description of research involving animals', answer: 'D', explain: 'D — эксперименты с крысами в лабиринте.' },
          { text: 'a warning about the limitations of current research', answer: 'F', explain: '«Researchers are careful… not to overstate their case».' },
          { text: 'the approximate length of a sleep cycle', answer: 'B', explain: '«each lasting roughly 90 minutes».' },
          { text: 'a reference to a traditional belief about sleep', answer: 'A', explain: 'Выражение «to sleep on it» и «folk wisdom».' },
          { text: 'evidence that sleep may help people find new solutions to problems', answer: 'E', explain: 'Эксперимент 2004 года со скрытым «shortcut».' },
        ],
      },
      {
        type: 'mcq',
        items: [
          { text: 'According to paragraph B, slow-wave sleep', options: ['occurs mainly in the second half of the night.', 'lasts for about 90 minutes.', 'is most common in the early part of the night.', 'is the stage when most dreaming happens.'], answer: 'C', explain: '«slow-wave sleep dominates the first few cycles».' },
          { text: 'The 1994 study showed that overnight improvement on a visual task depended on', options: ['uninterrupted REM sleep.', 'the amount of practice before sleep.', 'slow-wave sleep.', 'the time participants went to bed.'], answer: 'A', explain: 'Улучшение исчезало, когда участников будили во время REM.' },
          { text: 'In Born\'s experiments, people who slept after learning word pairs', options: ['remembered all of the word pairs.', 'needed less time to learn the pairs.', 'were better at learning new pairs.', 'recalled up to 40 per cent more pairs than those who stayed awake.'], answer: 'D', explain: '«recalled 20 to 40 per cent more of them».' },
          { text: 'The term "replay" refers to', options: ['participants repeating material aloud before sleep.', 'brain cells repeating patterns of activity from earlier experience.', 'animals running through a maze a second time.', 'dreams about events from the previous day.'], answer: 'B', explain: '«the same cells fired again in the same sequence».' },
        ],
      },
      {
        type: 'tfng',
        items: [
          { text: 'REM sleep was first recorded in the 1950s.', answer: 'TRUE', explain: '«Since the 1950s, when researchers first recorded… REM».' },
          { text: 'Information that people expect to be tested on benefits more from sleep.', answer: 'TRUE', explain: '«participants who were told… benefited more from sleep».' },
          { text: 'In the 2004 experiment, most of the participants who stayed awake found the shortcut.', answer: 'FALSE', explain: 'Только около 23% из тех, кто не спал.' },
          { text: 'Naps shorter than 30 minutes have no effect on memory.', answer: 'NOT GIVEN', explain: 'Говорится только о снах 60–90 минут; о коротких — ничего.' },
        ],
      },
    ],
  },

  {
    id: 'r3',
    title: 'The Promise and Price of Desalination',
    level: 'Passage 3 · Сложный',
    minutes: 20,
    topic: 'Технологии / Ресурсы',
    paragraphs: [
      ['A', 'Of all the water on Earth, about 97 per cent is salt water, and most of the remainder is locked away in ice caps and glaciers. With populations rising and droughts becoming more frequent, a growing number of governments are turning to the sea. There are now more than 20,000 desalination plants around the world, together producing roughly 100 million cubic metres of fresh water every day. In my view, it would be a mistake to treat this technology either as a miracle cure for water shortages or as an environmental disaster; the truth, as so often, lies somewhere in between.'],
      ['B', 'Most modern plants rely on a process called reverse osmosis, in which seawater is forced at high pressure through membranes that allow water molecules to pass but hold back salt. An older thermal method, which essentially boils seawater and collects the steam, is still widely used in parts of the Persian Gulf, where energy has traditionally been cheap. The efficiency of reverse osmosis has improved remarkably: the energy needed to produce a cubic metre of fresh water has fallen from around 15 kilowatt-hours in the 1970s to about 3 today, thanks largely to better membranes and devices that recover energy from the pressurised brine.'],
      ['C', 'Even so, desalinated water generally costs more than water taken from rivers, lakes or underground aquifers. The economist Ahmed Karim argues that this comparison is misleading. Conventional supplies, he points out, are frequently subsidised by governments, and their prices rarely reflect the cost of damage to rivers and wetlands from over-extraction. "Once these hidden costs are included," he says, "desalination is often competitive." I find this argument persuasive, although it clearly does not apply everywhere: in regions with abundant rainfall and well-managed rivers, conventional sources remain far cheaper.'],
      ['D', 'The environmental objections are more serious. For every litre of fresh water produced, a typical plant discharges around 1.5 litres of brine, a concentrated salt solution that often also contains chemicals used to clean the membranes. The marine biologist Helen Park has shown that because brine is denser than seawater, it can sink and spread across the seabed, forming a layer that deprives organisms there of oxygen. Well-designed outfall pipes fitted with diffusers can mix the brine rapidly with surrounding water, but such equipment adds to the cost, and it is not always installed. Intake pipes pose a further problem, since they can draw in and kill fish eggs and larvae.'],
      ['E', 'Then there is the question of energy. A plant powered by coal or gas adds to the very climate change that is making droughts worse. The engineer Tom Lindqvist believes the answer lies in flexibility. Instead of running continuously, he suggests, plants could be designed to operate mainly when wind and solar power are plentiful and electricity prices are low, storing the fresh water they produce in reservoirs. "Water is far easier and cheaper to store than electricity," he notes. Of all the proposals I have encountered, this seems to me the most promising.'],
      ['F', 'Finally, the hydrologist Maria Santos warns of a subtler danger. When a city believes it has access to an unlimited supply of water, she argues, it may lose the incentive to conserve. Investment in repairing leaking pipes — which in some cities lose 30 per cent of the water they carry — and in recycling wastewater may be quietly postponed. I share her concern. Desalination has an important role to play, but it should be seen as a last resort, to be considered only after cheaper measures to use water more efficiently have been taken.'],
    ],
    groups: [
      {
        type: 'ynng',
        items: [
          { text: 'Desalination is neither a perfect solution nor a complete disaster.', answer: 'YES', explain: '«neither a miracle cure… nor an environmental disaster; the truth… lies in between».' },
          { text: 'Thermal desalination should be banned in the Persian Gulf.', answer: 'NOT GIVEN', explain: 'Автор лишь констатирует, что метод там используется; мнения о запрете нет.' },
          { text: "Professor Karim's argument is valid for every country.", answer: 'NO', explain: '«it clearly does not apply everywhere».' },
          { text: 'Running plants when renewable energy is plentiful is a promising idea.', answer: 'YES', explain: '«this seems to me the most promising».' },
          { text: 'Cities should build desalination plants before repairing leaking pipes.', answer: 'NO', explain: 'Автор: опреснение — «last resort… only after cheaper measures».' },
        ],
      },
      {
        type: 'match',
        instructions: 'Match each statement with the correct person, A–D.',
        options: [
          { key: 'A', text: 'Maria Santos', short: 'Maria Santos' },
          { key: 'B', text: 'Ahmed Karim', short: 'Ahmed Karim' },
          { key: 'C', text: 'Helen Park', short: 'Helen Park' },
          { key: 'D', text: 'Tom Lindqvist', short: 'Tom Lindqvist' },
        ],
        items: [
          { text: 'Discharged salty water can reduce the oxygen available to sea creatures.', answer: 'C', explain: 'Helen Park: brine «deprives organisms there of oxygen».' },
          { text: 'Traditional water supplies seem cheap partly because of government support.', answer: 'B', explain: 'Karim: «frequently subsidised by governments».' },
          { text: 'Plants could operate according to the availability of clean energy.', answer: 'D', explain: 'Lindqvist: работать, когда много ветра и солнца.' },
          { text: 'A reliable water supply might make cities less careful about wasting water.', answer: 'A', explain: 'Santos: город «may lose the incentive to conserve».' },
        ],
      },
      {
        type: 'gap',
        instructions: 'Complete the summary below. Choose ONE WORD AND/OR A NUMBER from the passage for each answer.',
        items: [
          { text: 'Most plants today use ___ osmosis to remove salt.', answer: ['reverse'], explain: '«a process called reverse osmosis».' },
          { text: 'Seawater is pushed at high pressure through ___ that block salt.', answer: ['membranes'], explain: '«forced… through membranes».' },
          { text: 'The energy needed per cubic metre has fallen to about ___ kilowatt-hours.', answer: ['3', 'three'], explain: '«to about 3 today».' },
          { text: 'Each litre of fresh water produces about 1.5 litres of ___.', answer: ['brine'], explain: '«around 1.5 litres of brine».' },
        ],
      },
    ],
  },
];

import { readingTests2 } from './reading2.js';
readingTests.push(...readingTests2);
