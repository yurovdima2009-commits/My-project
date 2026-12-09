// Procedural Academic Task 1: random but realistic data, so practice never runs out.
// Each task comes with automatically computed key features for self-checking the overview.
const R = (a, b) => a + Math.random() * (b - a);
const RI = (a, b) => Math.round(R(a, b));
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(x => x[1]);

const PLACES = ['Canada', 'Australia', 'Japan', 'Germany', 'Brazil', 'Italy', 'Sweden', 'Mexico', 'Spain', 'Poland', 'Kenya', 'Turkey', 'India', 'France', 'Chile', 'Egypt', 'Norway', 'Vietnam'];
const CITIES = ['Toronto', 'Sydney', 'Osaka', 'Munich', 'Lyon', 'Seville', 'Krakow', 'Melbourne', 'Vancouver', 'Milan', 'Porto', 'Dublin'];

const TOPICS = [
  { t: 'the percentage of adults who {x} in {places}', x: ['used public transport daily', 'cycled to work', 'worked from home at least once a week', 'bought groceries online', 'did regular exercise', 'smoked'], unit: '%', cats: 'places', range: [5, 75] },
  { t: 'the average monthly spending on {x} by households in {places}', x: ['energy', 'entertainment', 'eating out', 'public transport', 'mobile phone services'], unit: '$', cats: 'places', range: [40, 400] },
  { t: 'the number of international tourists (in millions) visiting {places}', x: [''], unit: 'millions', cats: 'places', range: [2, 60] },
  { t: 'the amount of waste (in kg per person) that was {x} in {places}', x: ['recycled', 'sent to landfill', 'composted'], unit: 'kg', cats: 'places', range: [20, 320] },
  { t: 'the number of students (in thousands) enrolled in {x} at a university', x: ['four faculties'], unit: 'thousands', cats: ['Engineering', 'Medicine', 'Law', 'Arts', 'Business', 'Computer Science'], range: [1, 12] },
  { t: 'the proportion of electricity generated from {x} in {places}', x: ['renewable sources', 'coal', 'nuclear power'], unit: '%', cats: 'places', range: [3, 70] },
  { t: 'the number of passengers (in millions) using {x} in {cities}', x: ['the main airport', 'the metro system', 'city buses'], unit: 'millions', cats: 'cities', range: [3, 80] },
  { t: 'sales (in millions of units) of {x}', x: ['four types of devices'], unit: 'millions', cats: ['Laptops', 'Tablets', 'Smartwatches', 'E-readers', 'Desktop PCs', 'Games consoles'], range: [2, 90] },
  { t: 'the average number of hours per week people in {places} spent {x}', x: ['watching television', 'using social media', 'reading', 'doing sport'], unit: 'hours', cats: 'places', range: [1, 25] },
  { t: 'the price (in dollars per kilogram) of {x}', x: ['four food products in one country'], unit: '$/kg', cats: ['Coffee', 'Rice', 'Beef', 'Cheese', 'Apples', 'Sugar'], range: [1, 30] },
  { t: 'water consumption (in billion cubic metres) by {x} in one country', x: ['different sectors'], unit: 'bn m³', cats: ['Agriculture', 'Industry', 'Households', 'Energy'], range: [5, 120] },
  { t: 'the number of cinema visits (in millions) in {places}', x: [''], unit: 'millions', cats: 'places', range: [10, 180] },
];

const PIES = [
  { t: 'how the average household in {c} spent its income', cats: ['Housing', 'Food', 'Transport', 'Leisure', 'Clothing', 'Healthcare', 'Education'] },
  { t: 'the sources of electricity generation in {c}', cats: ['Coal', 'Natural gas', 'Nuclear', 'Wind', 'Solar', 'Hydropower', 'Oil'] },
  { t: 'the main reasons people in {c} gave for travelling abroad', cats: ['Holiday', 'Business', 'Visiting family', 'Study', 'Medical treatment', 'Shopping'] },
  { t: 'how adults in {c} spent their free time', cats: ['Watching TV', 'Socialising', 'Sport', 'Gaming', 'Reading', 'Volunteering'] },
  { t: 'the methods of transport used by commuters in {c}', cats: ['Car', 'Bus', 'Train', 'Bicycle', 'Walking', 'Motorbike'] },
  { t: 'the composition of household waste in {c}', cats: ['Food waste', 'Paper', 'Plastic', 'Glass', 'Metal', 'Textiles'] },
];

function series(n, range) {
  // smooth random walk with a dominant direction
  const [lo, hi] = range;
  const dir = pick([1, 1, -1, 0, 2]);
  let v = R(lo, hi * .7);
  const out = [];
  for (let i = 0; i < n; i++) {
    out.push(v);
    const drift = dir === 2 ? (i < n / 2 ? 1 : -1) : dir;
    v += (hi - lo) * (drift * R(.03, .16) + R(-.06, .06));
    v = Math.max(lo * .6, Math.min(hi * 1.1, v));
  }
  return out.map(x => (range[1] <= 30 ? Math.round(x * 10) / 10 : Math.round(x)));
}

function fmt(v, unit) { return unit === '%' ? v + '%' : unit === '$' || unit === '$/kg' ? '$' + v : unit === 'millions' ? v + ' million' : unit === 'thousands' ? v + ' thousand' : v + ' ' + unit; }

function fill(tpl) {
  const places = shuffle(PLACES).slice(0, 4), cities = shuffle(CITIES).slice(0, 4);
  const cats = tpl.cats === 'places' ? places : tpl.cats === 'cities' ? cities : shuffle(tpl.cats).slice(0, 4);
  const x = pick(tpl.x);
  const listOf = a => a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
  const phrase = tpl.t.replace('{x}', x).replace('{places}', 'four countries').replace('{cities}', 'four cities').replace('  ', ' ');
  return { cats, phrase, listOf };
}

export function generateTask1(kind) {
  kind = kind || pick(['line', 'bar', 'pie', 'table', 'line', 'bar']);
  const tpl = pick(kind === 'pie' ? TOPICS.filter(t => t.unit === '%' || t.cats.length) : TOPICS);
  const { cats, phrase } = fill(tpl);
  const step = pick([5, 5, 10, 2]);
  const n = kind === 'table' ? 3 : 5;
  const y0 = Math.min(pick([1980, 1990, 1995, 2000, 2005, 2010]), 2023 - (n - 1) * step);
  const years = Array.from({ length: n }, (_, i) => String(y0 + i * step));
  const span = `between ${years[0]} and ${years[years.length - 1]}`;
  let chart, prompt, facts = [];

  if (kind === 'pie') {
    const pt = pick(PIES);
    const country = pick(PLACES);
    const labels = shuffle(pt.cats).slice(0, 5);
    const mk = () => { let v = labels.map(() => R(4, 40)); const s = v.reduce((a, b) => a + b, 0); v = v.map(x => Math.max(1, Math.round(x / s * 100))); v[0] += 100 - v.reduce((a, b) => a + b, 0); return v; };
    const a = mk(), b = mk();
    const ya = years[0], yb = years[n - 1];
    chart = { type: 'pie', unit: '%', pies: [{ title: ya, data: labels.map((l, i) => [l, a[i]]) }, { title: yb, data: labels.map((l, i) => [l, b[i]]) }] };
    prompt = `The pie charts below show ${pt.t.replace('{c}', country)} in ${ya} and ${yb}.`;
    const biggestA = labels[a.indexOf(Math.max(...a))], biggestB = labels[b.indexOf(Math.max(...b))];
    const diffs = labels.map((l, i) => [l, b[i] - a[i]]).sort((x, y) => y[1] - x[1]);
    facts = [
      `Крупнейшая доля в ${ya}: ${biggestA} (${Math.max(...a)}%), в ${yb}: ${biggestB} (${Math.max(...b)}%)${biggestA !== biggestB ? ' — лидер сменился (это главное для overview)' : ''}.`,
      `Сильнее всего выросла доля ${diffs[0][0]} (+${diffs[0][1]} п.п.).`,
      `Сильнее всего сократилась доля ${diffs[diffs.length - 1][0]} (${diffs[diffs.length - 1][1]} п.п.).`,
    ];
  } else {
    const data = cats.map(() => series(n, tpl.range));
    const unit = tpl.unit;
    if (kind === 'table') {
      chart = { type: 'table', head: ['', ...years], rows: cats.map((c, i) => [c, ...data[i].map(String)]) };
    } else {
      chart = { type: kind, title: cap(phrase), unit, labels: years, series: cats.map((c, i) => ({ name: c, data: data[i] })) };
    }
    const kindName = { line: 'line graph', bar: 'bar chart', table: 'table' }[kind];
    prompt = `The ${kindName} below shows ${phrase} ${span}.`;
    const last = data.map(d => d[n - 1]), first = data.map(d => d[0]);
    const ch = data.map((d, i) => [cats[i], d[n - 1] - d[0], d]);
    ch.sort((x, y) => y[1] - x[1]);
    const hiEnd = cats[last.indexOf(Math.max(...last))], hiStart = cats[first.indexOf(Math.max(...first))];
    const loEnd = cats[last.indexOf(Math.min(...last))];
    facts.push(`Общий тренд: выросли — ${ch.filter(c => c[1] > 0).map(c => c[0]).join(', ') || 'никто'}; снизились — ${ch.filter(c => c[1] < 0).map(c => c[0]).join(', ') || 'никто'}.`);
    facts.push(`Наибольший рост: ${ch[0][0]} (${fmt(ch[0][2][0], unit)} → ${fmt(ch[0][2][n - 1], unit)}).`);
    if (ch[ch.length - 1][1] < 0) facts.push(`Наибольшее падение: ${ch[ch.length - 1][0]} (${fmt(ch[ch.length - 1][2][0], unit)} → ${fmt(ch[ch.length - 1][2][n - 1], unit)}).`);
    facts.push(`Лидер в начале: ${hiStart}; в конце: ${hiEnd}${hiStart !== hiEnd ? ' — лидер сменился (обязательно в overview!)' : ''}. Самый низкий показатель в конце: ${loEnd}.`);
    const peaks = data.map((d, i) => { const m = Math.max(...d), k = d.indexOf(m); return k > 0 && k < n - 1 ? `${cats[i]} достиг пика в ${years[k]} (${fmt(m, unit)}), затем снизился` : null; }).filter(Boolean);
    if (peaks.length) facts.push(peaks[0] + '.');
  }
  prompt += '\n\nSummarise the information by selecting and reporting the main features, and make comparisons where relevant.\n\nWrite at least 150 words.';
  return { id: 'gen-' + Date.now().toString(36), task: 'task1', module: 'academic', kind: { line: 'Line graph', bar: 'Bar chart', pie: 'Pie charts', table: 'Table' }[kind], prompt, chart, facts, generated: true };
}

const cap = s => s[0].toUpperCase() + s.slice(1);
