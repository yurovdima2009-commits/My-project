// Writing tasks. Task 1 academic tasks include chart data rendered as SVG.
export const writingTasks = [
  {
    id: 'w1-line', task: 'task1', module: 'academic', kind: 'Line graph',
    prompt: 'The graph below shows the percentage of households with internet access in three countries between 2000 and 2020.\n\nSummarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    chart: { type: 'line', title: 'Households with internet access (%)', unit: '%', labels: ['2000', '2005', '2010', '2015', '2020'],
      series: [{ name: 'Country A', data: [20, 45, 70, 85, 95] }, { name: 'Country B', data: [10, 25, 50, 72, 88] }, { name: 'Country C', data: [5, 10, 22, 45, 70] }] },
    model: `The line graph compares the proportion of households that had internet access in three countries over a twenty-year period from 2000.

Overall, access rose dramatically in all three nations, and Country A had the highest rate throughout. Although Country C started from the lowest base, it experienced the fastest growth in the final decade, narrowing the gap with the other two countries.

In 2000, a fifth of households in Country A were connected, compared with 10% in Country B and just 5% in Country C. Over the following ten years, the figure for Country A climbed steeply to 70%, while Country B saw a similar rise to 50%. Country C, by contrast, grew only modestly, reaching 22% in 2010.

After 2010, growth in Country A slowed as the market approached saturation, with the percentage reaching 95% by 2020. Country B continued to follow a similar pattern, ending the period at 88%. The most striking change occurred in Country C, where access more than tripled between 2010 and 2020 to finish at 70%, although this was still well below the levels of the other two countries.`,
  },
  {
    id: 'w1-bar', task: 'task1', module: 'academic', kind: 'Bar chart',
    prompt: 'The chart below shows the average number of hours per week spent on four leisure activities by people of different age groups in one country in 2023.\n\nSummarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    chart: { type: 'bar', title: 'Average hours per week on leisure activities, 2023', unit: 'hours', labels: ['16–24', '25–44', '45–64', '65+'],
      series: [{ name: 'Watching TV', data: [8, 10, 14, 22] }, { name: 'Social media', data: [16, 9, 5, 2] }, { name: 'Sport', data: [6, 5, 4, 3] }, { name: 'Reading', data: [3, 4, 6, 9] }] },
  },
  {
    id: 'w1-pie', task: 'task1', module: 'academic', kind: 'Pie charts',
    prompt: 'The pie charts below show the sources of electricity generation in one country in 2000 and 2020.\n\nSummarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    chart: { type: 'pie', unit: '%', pies: [
      { title: '2000', data: [['Coal', 52], ['Gas', 24], ['Nuclear', 15], ['Renewables', 6], ['Oil', 3]] },
      { title: '2020', data: [['Coal', 18], ['Gas', 35], ['Nuclear', 14], ['Renewables', 31], ['Oil', 2]] },
    ] },
  },
  {
    id: 'w1-table', task: 'task1', module: 'academic', kind: 'Table',
    prompt: 'The table below shows the number of visitors (in millions) to four museums in a European capital in 2010, 2015 and 2020.\n\nSummarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    chart: { type: 'table', head: ['Museum', '2010', '2015', '2020'], rows: [
      ['National History Museum', '4.2', '5.1', '2.3'], ['Modern Art Gallery', '2.8', '4.6', '1.9'], ['Science Museum', '3.5', '3.3', '1.4'], ['Maritime Museum', '0.9', '1.2', '0.8'],
    ] },
  },
  {
    id: 'w1-process', task: 'task1', module: 'academic', kind: 'Process diagram',
    prompt: 'The diagram below shows how glass bottles are recycled.\n\nSummarise the information by selecting and reporting the main features.',
    chart: { type: 'process', steps: ['Used bottles collected from recycling banks', 'Transported to recycling plant', 'Sorted by colour (clear, green, brown)', 'Washed to remove labels and dirt', 'Crushed into small pieces ("cullet")', 'Melted in furnace at 1,500°C', 'Moulded into new bottles', 'Filled and sent to shops'] },
  },
  {
    id: 'g1-complaint', task: 'task1', module: 'general', kind: 'Formal letter',
    prompt: 'You recently stayed at a hotel and were unhappy with several aspects of your stay.\n\nWrite a letter to the hotel manager. In your letter:\n• give details of your stay\n• explain what problems you had\n• say what you would like the manager to do\n\nWrite at least 150 words. You do NOT need to write any addresses. Begin your letter as follows: Dear Sir or Madam,',
  },
  {
    id: 'g1-friend', task: 'task1', module: 'general', kind: 'Informal letter',
    prompt: 'A friend from another country is planning to visit your town next month.\n\nWrite a letter to your friend. In your letter:\n• suggest the best time of year/day to arrive\n• recommend some places to visit\n• offer to help in some way\n\nWrite at least 150 words. You do NOT need to write any addresses. Begin your letter as follows: Dear ...,',
  },
  {
    id: 'g1-semi', task: 'task1', module: 'general', kind: 'Semi-formal letter',
    prompt: 'Your neighbour has recently started a business from home, and the noise and parked vehicles are causing problems.\n\nWrite a letter to your neighbour. In your letter:\n• describe the problems\n• explain how they affect you\n• suggest a solution\n\nWrite at least 150 words. Begin your letter as follows: Dear ...,',
  },

  // Task 2
  {
    id: 't2-remote', task: 'task2', kind: 'Opinion (agree/disagree)', topic: 'Work',
    prompt: 'Some people believe that working from home is better for both employees and employers. To what extent do you agree or disagree?\n\nGive reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words.',
    model: `Since the pandemic, millions of office workers have discovered that they can do their jobs from their kitchen table. While I accept that remote work brings real advantages to both sides, I do not believe it is better in every respect, and I would argue that a combination of home and office work is the most effective arrangement.

There is no doubt that employees can benefit enormously from working at home. The most obvious gain is the time and money saved on commuting; in large cities, workers may spend two hours a day travelling, which can instead be devoted to family, exercise or rest. Employers, too, may profit. Companies that allow remote work can reduce their spending on expensive office space and recruit talented staff who live far from the city centre, which widens the pool of potential candidates considerably.

However, these benefits come at a cost. Many employees report feeling isolated, and the boundary between work and private life can easily disappear when the office is also the living room. For organisations, the main danger is the loss of informal communication. Junior staff in particular learn a great deal by observing experienced colleagues and asking quick questions, and this kind of learning is difficult to replicate on a video call. Innovation can also suffer, since new ideas often emerge from unplanned conversations rather than scheduled meetings.

In conclusion, although working from home offers clear financial and practical advantages, it is not unconditionally better for either employees or employers. A hybrid model, in which staff spend part of the week in the office, seems to me to preserve the flexibility that workers value while protecting the collaboration on which successful companies depend.`,
  },
  {
    id: 't2-university', task: 'task2', kind: 'Discuss both views', topic: 'Education',
    prompt: 'Some people think that universities should provide graduates with the knowledge and skills needed in the workplace. Others think that the true function of a university should be to give access to knowledge for its own sake, regardless of whether the course is useful to an employer.\n\nDiscuss both these views and give your own opinion. Write at least 250 words.',
    model: `The purpose of higher education has long been debated. Some argue that universities exist mainly to prepare students for employment, while others maintain that their role is to pursue knowledge for its own sake. In my view, the two goals are not as incompatible as they may first appear, although I believe the latter should remain central.

Those who favour a vocational approach point to the rising cost of degrees. When students graduate with substantial debts, it seems reasonable for them to expect that their studies will lead to a well-paid job. Employers, too, frequently complain that graduates lack practical abilities such as teamwork, project management and familiarity with industry software. From this perspective, universities that ignore the needs of the labour market are failing both their students and the wider economy.

On the other hand, many academics insist that the value of a university lies precisely in its independence from short-term economic demands. Subjects such as philosophy, history or pure mathematics may have no obvious commercial application, yet they cultivate critical thinking and a deep understanding of the world. Moreover, discoveries that were once considered purely theoretical have often turned out to be enormously useful later; research into number theory, for instance, now underpins internet security.

Personally, I believe that universities should above all be places of free enquiry, because the skills developed through rigorous academic study — analysing evidence, constructing arguments and solving unfamiliar problems — are exactly those that employers value most in the long run. Nevertheless, institutions can reasonably offer work placements and careers guidance alongside academic courses, so that graduates are able to apply their knowledge effectively.`,
  },
  { id: 't2-cars', task: 'task2', kind: 'Problem / Solution', topic: 'Environment', prompt: 'In many cities, the use of private cars is increasing, causing serious traffic congestion and air pollution.\n\nWhat are the causes of this problem, and what measures could be taken to solve it? Write at least 250 words.' },
  { id: 't2-tourism', task: 'task2', kind: 'Advantages / Disadvantages', topic: 'Travel', prompt: 'International tourism has become a huge industry in the world.\n\nDo the problems of international tourism outweigh its advantages? Write at least 250 words.' },
  { id: 't2-children-tech', task: 'task2', kind: 'Two-part question', topic: 'Technology', prompt: 'Children today spend a lot of time using smartphones and tablets.\n\nWhy is this the case? Is this a positive or negative development? Write at least 250 words.' },
  { id: 't2-crime', task: 'task2', kind: 'Opinion (agree/disagree)', topic: 'Crime', prompt: 'The best way to reduce crime is to give longer prison sentences.\n\nTo what extent do you agree or disagree? Write at least 250 words.' },
  { id: 't2-government-art', task: 'task2', kind: 'Discuss both views', topic: 'Society', prompt: 'Some people think that governments should spend money on supporting the arts, such as music and theatre. Others believe this money should be spent on public services such as health and education.\n\nDiscuss both these views and give your own opinion. Write at least 250 words.' },
  { id: 't2-older', task: 'task2', kind: 'Advantages / Disadvantages', topic: 'Society', prompt: 'In many countries, the proportion of older people is steadily increasing.\n\nDoes this trend have more positive or negative effects on society? Write at least 250 words.' },
  { id: 't2-languages', task: 'task2', kind: 'Two-part question', topic: 'Culture', prompt: 'Many languages are disappearing as fewer people speak them.\n\nWhy is this happening? Does it matter if some languages disappear? Write at least 250 words.' },
  { id: 't2-health', task: 'task2', kind: 'Problem / Solution', topic: 'Health', prompt: 'Obesity among young people is becoming a serious problem in many countries.\n\nWhat are the main causes of this, and what can be done to address it? Write at least 250 words.' },
  { id: 't2-online-learning', task: 'task2', kind: 'Opinion (agree/disagree)', topic: 'Education', prompt: 'Online courses will eventually replace traditional classroom teaching.\n\nTo what extent do you agree or disagree with this statement? Write at least 250 words.' },
  { id: 't2-advertising', task: 'task2', kind: 'Opinion (agree/disagree)', topic: 'Media', prompt: 'Advertising aimed at children should be banned.\n\nTo what extent do you agree or disagree? Write at least 250 words.' },
  { id: 't2-space', task: 'task2', kind: 'Discuss both views', topic: 'Science', prompt: 'Some people think that space exploration is a waste of money, while others believe it is essential for the future of humanity.\n\nDiscuss both views and give your own opinion. Write at least 250 words.' },
];

export const usefulLanguage = {
  task1: [
    ['Вступление', ['The graph illustrates / compares / gives information about…', 'The table provides a breakdown of…', 'The diagram shows the stages in the process of…']],
    ['Overview', ['Overall, it is clear that…', 'The most noticeable feature is…', 'In general, … whereas …']],
    ['Рост / падение', ['rose / increased / climbed / grew (sharply, steadily, gradually)', 'fell / declined / dropped / decreased (dramatically, slightly)', 'a significant rise in… / a marginal fall in…', 'remained stable / levelled off / plateaued at…', 'peaked at… / reached a low of… / fluctuated between… and…']],
    ['Сравнение', ['…was twice as high as…', 'by contrast / in comparison / similarly', 'accounted for / made up / constituted 30%', 'the figure for X was considerably higher than that for Y']],
    ['Процесс', ['First / Next / Subsequently / Following this / Finally', 'is collected / is transported / is then heated (Passive voice)', 'Once…, … / After being…, …']],
  ],
  task2: [
    ['Вступление', ['It is often argued that…', 'This essay will discuss both views before…', 'I firmly believe that… / I partly agree that…']],
    ['Аргумент', ['The main reason for this is that…', 'A further point to consider is…', 'This is largely because…', 'For instance, / A case in point is…']],
    ['Контраргумент', ['Admittedly, … However, …', 'While it is true that…, …', 'Opponents of this view argue that…', 'Nevertheless, / Even so, …']],
    ['Следствие', ['As a result, / Consequently, / Therefore, …', 'This could lead to… / result in…', 'which in turn…']],
    ['Заключение', ['In conclusion, / To sum up, …', 'On balance, I believe that…', 'Weighing up both sides, …']],
  ],
  letter: [
    ['Formal', ['Dear Sir or Madam, … Yours faithfully,', 'I am writing to complain about / enquire about…', 'I would be grateful if you could…', 'I look forward to hearing from you.']],
    ['Informal', ['Dear Anna, … Best wishes / Love,', 'Thanks so much for your letter!', "It'd be great if you could…", "Can't wait to see you!"]],
  ],
};

export const writingChecklist = {
  task1: [
    'Перефразировал(а) задание во вступлении (не копировал)',
    'Есть чёткий Overview с главными трендами (без цифр)',
    'Привёл(а) ключевые цифры и сравнения',
    'Нет личного мнения и объяснения причин',
    'Логичное деление на 3–4 абзаца',
    'Разнообразная лексика для трендов и сравнений',
    'Не менее 150 слов',
  ],
  task2: [
    'Ответил(а) на все части вопроса',
    'Позиция ясна с вступления и до заключения',
    'В каждом абзаце одна главная идея + развитие + пример',
    'Использованы связки, но без перегрузки',
    'Есть сложные предложения (условные, относительные, пассив)',
    'Нет неформальных выражений и сокращений (don\'t, can\'t)',
    'Не менее 250 слов',
  ],
};
