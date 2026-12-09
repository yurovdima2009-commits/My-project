// Local, rule-based text analysis. No network, no AI: counts and patterns an examiner notices.
import { esc } from './util.js';

const LINKERS = ['however', 'moreover', 'furthermore', 'in addition', 'additionally', 'therefore', 'consequently', 'as a result', 'thus', 'hence', 'nevertheless', 'nonetheless', 'although', 'even though', 'whereas', 'while', 'on the other hand', 'in contrast', 'by contrast', 'for example', 'for instance', 'such as', 'in particular', 'firstly', 'secondly', 'finally', 'in conclusion', 'to conclude', 'overall', 'to sum up', 'similarly', 'likewise', 'despite', 'in spite of', 'because of', 'due to', 'owing to', 'this means that', 'which means', 'as a consequence', 'admittedly', 'in fact', 'indeed', 'meanwhile', 'subsequently', 'afterwards', 'in other words', 'not only', 'as well as', 'given that', 'provided that', 'unless', 'otherwise'];
const INFORMAL = ['a lot of', 'lots of', 'kids', 'stuff', 'things', 'thing', 'get', 'got', 'gonna', 'wanna', 'really', 'very', 'so much', 'nowadays', 'big', 'good', 'bad', 'okay', 'ok', 'pretty', 'huge', 'awesome', 'totally', 'like', 'etc'];
const ACADEMIC = ['significant', 'substantial', 'considerable', 'crucial', 'essential', 'fundamental', 'detrimental', 'beneficial', 'consequence', 'implication', 'perspective', 'phenomenon', 'approach', 'factor', 'contribute', 'enhance', 'undermine', 'facilitate', 'alleviate', 'exacerbate', 'mitigate', 'prioritise', 'prioritize', 'allocate', 'sustainable', 'inevitable', 'widespread', 'acquire', 'adequate', 'analyse', 'analyze', 'assess', 'assume', 'establish', 'evident', 'indicate', 'interpret', 'maintain', 'obtain', 'proportion', 'require', 'resource', 'sector', 'strategy', 'sufficient', 'tendency', 'trend', 'considerably', 'notably', 'predominantly', 'arguably', 'primarily', 'markedly', 'steadily', 'dramatically', 'gradually', 'respectively', 'whereby', 'thereby', 'impose', 'incentive', 'initiative', 'legislation', 'outweigh', 'drawback', 'merit', 'foster', 'curb', 'tackle', 'combat', 'deter', 'diminish', 'surge', 'plummet', 'fluctuate'];
const FILLERS = ['um', 'uh', 'er', 'erm', 'ah', 'hmm', 'like', 'you know', 'i mean', 'kind of', 'sort of', 'basically', 'actually', 'literally'];
const STOP = new Set('the a an and or but of to in on at for with by from as is are was were be been being it its this that these those there their they them he she his her we our you your i my me not no do does did have has had will would can could should may might must so than then which who whom what when where why how also more most less such into about over after before between up out if all any some many much one two very just only other each both own same few'.split(' '));
const CONTRACTIONS = /\b\w+'(t|s|re|ve|ll|d|m)\b/gi;
const RUS_ERRORS = [
  [/\bpeoples\b/i, 'peoples → people (если не «народы»)'],
  [/\binformations\b/i, 'information — неисчисляемое, без -s'],
  [/\badvices\b/i, 'advice — неисчисляемое'],
  [/\bknowledges\b/i, 'knowledge — неисчисляемое'],
  [/\bresearches\b/i, 'research обычно неисчисляемое'],
  [/\bequipments\b/i, 'equipment — неисчисляемое'],
  [/\bmore better\b/i, 'more better → better'],
  [/\bdepends of\b/i, 'depends on'],
  [/\bdiscuss about\b/i, 'discuss (без about)'],
  [/\bexplain me\b/i, 'explain to me'],
  [/\bin the internet\b/i, 'on the internet'],
  [/\bmake a mistake\b/i, null],
  [/\bdo a mistake\b/i, 'make a mistake'],
  [/\bin nowadays\b/i, 'nowadays (без in)'],
  [/\bthe most of\b/i, 'most of'],
  [/\bas for me\b/i, 'As for me — разговорно; лучше In my view / I would argue'],
  [/\bin my opinion,? i think\b/i, 'тавтология: оставьте одно'],
  [/\bfor example like\b/i, 'for example ИЛИ such as, не вместе'],
  [/\bcan able\b/i, 'can ИЛИ be able to'],
  [/\bmore and more\b/i, 'more and more — шаблон; лучше increasingly'],
].filter(x => x[1]);

const words = t => (t.toLowerCase().match(/[a-z]+(?:'[a-z]+)?/g) || []);
const sentences = t => (t.replace(/\n+/g, ' ').match(/[^.!?]+[.!?]+|[^.!?]+$/g) || []).map(s => s.trim()).filter(s => s.split(/\s+/).length > 1);
const countPhrase = (text, p) => (text.match(new RegExp(`\\b${p.replace(/ /g, '\\s+')}\\b`, 'gi')) || []).length;

export function analyzeEssay(text, { minWords = 250 } = {}) {
  const w = words(text);
  const paras = text.split(/\n\s*\n|\n/).map(p => p.trim()).filter(p => p.split(/\s+/).length > 3);
  const sents = sentences(text);
  const lens = sents.map(s => s.split(/\s+/).length);
  const avg = lens.length ? lens.reduce((a, b) => a + b, 0) / lens.length : 0;
  const longS = lens.filter(l => l > 35).length;
  const content = w.filter(x => !STOP.has(x) && x.length > 3);
  const freq = {};
  content.forEach(x => { freq[x] = (freq[x] || 0) + 1; });
  const repeated = Object.entries(freq).filter(([, n]) => n >= 4).sort((a, b) => b[1] - a[1]).slice(0, 8);
  const ttr = content.length ? new Set(content).size / content.length : 0;
  const linkers = LINKERS.map(l => [l, countPhrase(text, l)]).filter(([, n]) => n);
  const informal = INFORMAL.map(l => [l, countPhrase(text, l)]).filter(([, n]) => n);
  const academic = ACADEMIC.filter(a => countPhrase(text, a));
  const contractions = (text.match(CONTRACTIONS) || []);
  const errors = RUS_ERRORS.filter(([re]) => re.test(text)).map(([, m]) => m);
  const complex = sents.filter(s => /\b(which|who|whom|whose|although|whereas|unless|if|because|since|while|that)\b/i.test(s)).length;
  const passive = (text.match(/\b(is|are|was|were|been|be|being)\s+\w+ed\b/gi) || []).length;

  const tips = [];
  if (w.length < minWords) tips.push(['bad', `Меньше ${minWords} слов (${w.length}). За недобор снижают Task Achievement/Response.`]);
  if (w.length > minWords * 1.45) tips.push(['mid', `Слишком длинно (${w.length}). Длина не повышает балл, но увеличивает риск ошибок и нехватки времени.`]);
  if (paras.length < (minWords >= 250 ? 4 : 3)) tips.push(['bad', `Абзацев: ${paras.length}. Нужна чёткая структура: вступление, ${minWords >= 250 ? '2 основных абзаца, заключение' : 'обзор, 1–2 абзаца с деталями'}. Разделяйте абзацы пустой строкой.`]);
  if (avg > 28) tips.push(['mid', `Средняя длина предложения ${avg.toFixed(0)} слов — тяжело читать. Разбейте самые длинные.`]);
  if (avg && avg < 12) tips.push(['mid', `Предложения короткие (${avg.toFixed(0)} слов в среднем). Добавьте сложноподчинённые: which, although, whereas, if.`]);
  if (linkers.length < 5) tips.push(['mid', 'Мало связок — добавьте However, As a result, For instance, In contrast и т.п.']);
  const linkerTotal = linkers.reduce((s, [, n]) => s + n, 0);
  if (sents.length && linkerTotal / sents.length > 0.9) tips.push(['mid', 'Связка почти в каждом предложении — это механическая когезия, экзаменатор её штрафует.']);
  if (repeated.length) tips.push(['mid', `Повторы: ${repeated.slice(0, 4).map(([x, n]) => `${x} ×${n}`).join(', ')}. Подберите синонимы или местоимения.`]);
  if (informal.length) tips.push(['mid', `Разговорные слова: ${informal.slice(0, 6).map(([x]) => x).join(', ')}. В академическом письме замените (a lot of → a large number of, kids → children, get → obtain/become).`]);
  if (contractions.length) tips.push(['bad', `Сокращения (${[...new Set(contractions)].slice(0, 4).join(', ')}) — в эссе пишите полностью: do not, it is.`]);
  errors.forEach(e => tips.push(['bad', e]));
  if (academic.length >= 6) tips.push(['good', `Хороший академический словарь: ${academic.slice(0, 6).join(', ')}.`]);
  if (complex / Math.max(1, sents.length) >= 0.5) tips.push(['good', 'Достаточно сложных предложений — плюс к Grammatical Range.']);
  if (ttr > 0.62 && w.length > 120) tips.push(['good', 'Лексика разнообразная (мало повторов).']);

  return {
    words: w.length, paras: paras.length, sents: sents.length, avg, longS, ttr, repeated, linkers, informal, academic, contractions, errors, complex, passive, tips,
    // rough indicator, not a band
    range: estimateRange({ w: w.length, minWords, paras: paras.length, linkers: linkers.length, academic: academic.length, ttr, complexShare: complex / Math.max(1, sents.length), informal: informal.length, errors: errors.length + contractions.length }),
  };
}

function estimateRange(m) {
  let s = 5;
  if (m.w >= m.minWords) s += .5; else s -= 1;
  if (m.paras >= 4 || (m.minWords < 250 && m.paras >= 3)) s += .5;
  if (m.linkers >= 6) s += .5;
  if (m.academic >= 6) s += .5; if (m.academic >= 12) s += .5;
  if (m.ttr > .6) s += .5;
  if (m.complexShare >= .5) s += .5;
  s -= Math.min(1.5, m.informal * .25 + m.errors * .25);
  s = Math.max(4, Math.min(7.5, Math.round(s * 2) / 2));
  return [Math.max(4, s - .5), Math.min(8, s + .5)];
}

// Highlighted copy of the text: linkers, repeats, informal, academic.
export function annotate(text, a) {
  const rep = new Set(a.repeated.map(([x]) => x));
  const inf = new Set(a.informal.map(([x]) => x).filter(x => !x.includes(' ')));
  const acad = new Set(a.academic);
  let html = esc(text);
  // multi-word linkers first
  a.linkers.map(([l]) => l).sort((x, y) => y.length - x.length).forEach(l => {
    html = html.replace(new RegExp(`\\b(${l.replace(/ /g, '\\s+')})\\b(?![^<]*>)`, 'gi'), '<span class="anno link">$1</span>');
  });
  html = html.replace(/\b([A-Za-z]+(?:'[a-z]+)?)\b(?![^<]*>)/g, (m0, wd) => {
    const k = wd.toLowerCase();
    if (/'/.test(wd)) return `<span class="anno weak" title="сокращение">${wd}</span>`;
    if (inf.has(k)) return `<span class="anno weak" title="разговорное">${wd}</span>`;
    if (acad.has(k)) return `<span class="anno adv" title="академическое">${wd}</span>`;
    if (rep.has(k)) return `<span class="anno rep" title="повтор">${wd}</span>`;
    return wd;
  });
  return html.split(/\n\s*\n|\n/).filter(p => p.trim()).map(p => `<p>${p}</p>`).join('');
}

export function essayReportHTML(text, opts = {}) {
  const a = analyzeEssay(text, opts);
  const cls = (ok, mid) => ok ? 'good' : mid ? 'mid' : 'bad';
  const min = opts.minWords || 250;
  return `
  <div class="metrics">
    <div><span class="k">Слов</span><span class="v ${cls(a.words >= min && a.words < min * 1.45, a.words >= min)}">${a.words}</span></div>
    <div><span class="k">Абзацев</span><span class="v ${cls(a.paras >= (min >= 250 ? 4 : 3) && a.paras <= 6, a.paras >= 3)}">${a.paras}</span></div>
    <div><span class="k">Слов в предложении</span><span class="v ${cls(a.avg >= 14 && a.avg <= 26, a.avg >= 11 && a.avg <= 30)}">${a.avg.toFixed(0)}</span></div>
    <div><span class="k">Связок (разных)</span><span class="v ${cls(a.linkers.length >= 6, a.linkers.length >= 4)}">${a.linkers.length}</span></div>
    <div><span class="k">Академ. слов</span><span class="v ${cls(a.academic.length >= 8, a.academic.length >= 4)}">${a.academic.length}</span></div>
    <div><span class="k">Разнообразие</span><span class="v ${cls(a.ttr > .6, a.ttr > .5)}">${Math.round(a.ttr * 100)}%</span></div>
  </div>
  <div class="grid grid-2 mt">
    <div><h3>Замечания проверяющего</h3>
      ${a.tips.length ? a.tips.map(([k, t]) => `<div class="pen-line ${k}"><span class="pen-mark">${k === 'good' ? '✓' : k === 'bad' ? '✗' : '?'}</span>${esc(t)}</div>`).join('') : '<p class="muted">Явных формальных проблем не найдено.</p>'}
      <p class="muted mt" style="font-size:13px">Это формальный анализ (длина, структура, связки, словарь, типичные ошибки). Он не проверяет смысл и грамматику полностью — для этого используйте чек-лист и образец ответа.</p>
    </div>
    <div><h3>Ориентир по форме</h3>
      <div class="row"><div class="stamp sm ink"><span class="stamp-word">форма</span><b>${a.range[0]}–${a.range[1]}</b></div>
      <p class="muted" style="margin:0;max-width:280px">Примерный диапазон только по формальным признакам. Реальный балл зависит от содержания и точности языка.</p></div>
      <div class="legend mt"><span class="anno link">связка</span><span class="anno adv">академическое</span><span class="anno rep">повтор</span><span class="anno weak">разговорное/сокр.</span></div>
    </div>
  </div>
  <h3 class="mt">Ваш текст с пометками</h3>
  <div class="essay annotated">${annotate(text, a)}</div>`;
}

// ---- speech ----
export function analyzeSpeech(text, durSec) {
  const w = words(text);
  const wpm = durSec > 3 ? Math.round(w.length / (durSec / 60)) : 0;
  const fillers = FILLERS.map(f => [f, countPhrase(text, f)]).filter(([, n]) => n);
  const fillerTotal = fillers.reduce((s, [, n]) => s + n, 0);
  const content = w.filter(x => !STOP.has(x) && x.length > 3);
  const ttr = content.length ? new Set(content).size / content.length : 0;
  const linkers = LINKERS.map(l => [l, countPhrase(text, l)]).filter(([, n]) => n);
  const freq = {};
  content.forEach(x => { freq[x] = (freq[x] || 0) + 1; });
  const repeated = Object.entries(freq).filter(([, n]) => n >= 3).sort((a, b) => b[1] - a[1]).slice(0, 6);
  const sents = sentences(text);
  const complex = sents.filter(s => /\b(which|who|although|whereas|unless|if|because|since|while|when)\b/i.test(s)).length;
  const tenses = {
    past: /\b(was|were|did|had|went|\w+ed)\b/i.test(text),
    perfect: /\b(have|has|had)\s+(been|\w+ed|\w+en)\b/i.test(text),
    future: /\b(will|going to|would)\b/i.test(text),
    conditional: /\bif\b.+\b(would|will|could)\b/i.test(text),
  };
  return { words: w.length, wpm, fillers, fillerTotal, fillerRate: w.length ? fillerTotal / w.length * 100 : 0, ttr, linkers, repeated, complex, sents: sents.length, tenses };
}

export function speechReportHTML(text, dur, part) {
  if (!text.trim()) return '<p class="muted">Нет текста ответа — запишите себя через диктовку или впишите то, что сказали, чтобы получить метрики.</p>';
  const a = analyzeSpeech(text, dur);
  const target = part === 2 ? [100, 120] : part === 1 ? [20, 45] : [45, 80];
  const cls = (ok, mid) => ok ? 'good' : mid ? 'mid' : 'bad';
  const tips = [];
  if (dur && dur < target[0]) tips.push(['bad', `Ответ ${Math.round(dur)} сек — коротко для Part ${part}. Ориентир: ${target[0]}–${target[1]} сек.`]);
  if (a.wpm && a.wpm < 90) tips.push(['mid', `Темп ${a.wpm} слов/мин — медленно, заметны паузы. Комфортный темп для Band 7: 110–150.`]);
  if (a.wpm > 180) tips.push(['mid', `Темп ${a.wpm} слов/мин — очень быстро, может страдать произношение.`]);
  if (a.fillerRate > 4) tips.push(['bad', `Много слов-паразитов (${a.fillerTotal}): ${a.fillers.map(([f, n]) => `${f} ×${n}`).join(', ')}. Замените их на естественные «филлеры»: Well, let me think… / That's an interesting question…`]);
  if (a.linkers.length < 2 && a.words > 40) tips.push(['mid', 'Почти нет связок — добавьте because, so, although, for example, on the other hand.']);
  if (!a.tenses.past && part === 2) tips.push(['mid', 'Нет прошедшего времени — в Part 2 почти всегда нужно рассказать историю.']);
  if (!a.tenses.conditional && part === 3) tips.push(['mid', 'Попробуйте условные предложения: If governments invested…, it would…']);
  if (a.repeated.length) tips.push(['mid', `Повторы: ${a.repeated.slice(0, 4).map(([x, n]) => `${x} ×${n}`).join(', ')}.`]);
  if (a.complex >= 3) tips.push(['good', 'Есть сложные предложения — хорошо для грамматики.']);
  if (a.ttr > .65 && a.words > 50) tips.push(['good', 'Разнообразная лексика.']);
  return `<div class="metrics">
    <div><span class="k">Время</span><span class="v ${cls(dur >= target[0], dur >= target[0] * .7)}">${Math.round(dur)}с</span></div>
    <div><span class="k">Слов</span><span class="v">${a.words}</span></div>
    <div><span class="k">Темп, сл/мин</span><span class="v ${cls(a.wpm >= 105 && a.wpm <= 170, a.wpm >= 85)}">${a.wpm || '—'}</span></div>
    <div><span class="k">Паразиты</span><span class="v ${cls(a.fillerRate <= 2, a.fillerRate <= 4)}">${a.fillerTotal}</span></div>
    <div><span class="k">Связки</span><span class="v ${cls(a.linkers.length >= 3, a.linkers.length >= 1)}">${a.linkers.length}</span></div>
    <div><span class="k">Разнообразие</span><span class="v ${cls(a.ttr > .65, a.ttr > .5)}">${Math.round(a.ttr * 100)}%</span></div>
  </div>
  ${tips.map(([k, t]) => `<div class="pen-line ${k}"><span class="pen-mark">${k === 'good' ? '✓' : k === 'bad' ? '✗' : '?'}</span>${esc(t)}</div>`).join('')}`;
}
