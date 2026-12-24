// Offline review of a short English answer: rules only, no network and no AI.
import { esc } from './util.js';

// Grammar slips typical for Russian speakers. skip: words before the match that make it correct ("does he like").
const AUX = /\b(do|does|did|will|would|can|could|should|must|may|might|let|make|makes|made|help|helps|helped|see|saw|to|if)\s+$/i;
const NOT_SUBJ = /\b(of|with|for|about|to|from|by|between|among|what|surprises|surprised)\s+(\w+\s+)?$/i;
const SLIPS = [
  [/\bi(?: a|')m (agree|disagree)\b/i, m => `I ${m[1]}`],
  [/\bdepends? (of|from)\b/i, () => 'depends on'],
  [/\bpeoples\b/i, () => 'people'],
  [/\b(information|advice|knowledge|equipment|homework|furniture)s\b/i, m => `${m[1]} (it has no plural)`],
  [/\bmore (better|worse|easier|cheaper|faster|bigger|smaller|older|younger|happier|healthier)\b/i, m => m[1]],
  [/\bmost (best|biggest|easiest|cheapest|oldest)\b/i, m => `the ${m[1]}`],
  [/\b(people|children|they|we|you) (is|was|has|does|doesn't)\b/i, m => `${m[1]} ${{ is: 'are', was: 'were', has: 'have', does: 'do', "doesn't": "don't" }[m[2].toLowerCase()]}`, NOT_SUBJ],
  [/\b(he|she|it) (don't|have|go|like|want|need|make|work|live|help|give|think)\b/i, m => `${m[1]} ${{ "don't": "doesn't", have: 'has', go: 'goes' }[m[2].toLowerCase()] || m[2] + 's'}`, AUX],
  [/\bdiscuss(ed|es)? about\b/i, m => `discuss${m[1] || ''}`],
  [/\bexplain(ed)? (me|him|her|us|them)\b/i, m => `explain${m[1] || ''} to ${m[2]}`],
  [/\b(i|we|they) very (like|love|want|enjoy)\b/i, m => `${m[1]} really ${m[2]}`],
  [/\blike it very much (\w+ing)\b/i, m => `really like ${m[1]}`],
  [/\bfor to\b/i, () => 'to'],
  [/\bin (the )?internet\b/i, () => 'on the internet'],
  [/\b(did not|didn't) (went|saw|had|was|got|took|made|came|bought|told|liked|wanted)\b/i, m => `${m[1]} + the base form (didn't go, didn't have)`],
  [/\b(can|could|must|should|will) to\b/i, m => `${m[1]} + verb without “to”`],
  [/\b(enjoy|avoid|finish|practise|practice) to\b/i, m => `${m[1]} + -ing`],
  [/\b(interested|good|bad) (at|in) (to|play|read|cook|swim|learn)\b/i, m => `${m[1]} ${m[2]} + -ing`],
  [/\bi (am|was) (boring|exciting|surprising|interesting) (in|of|by|with|about)\b/i, m => `I ${m[1]} ${m[2].replace('ing', 'ed')}`],
  [/\bin (last|next) (week|month|year|summer|winter|spring|autumn)\b/i, m => `${m[1]} ${m[2]} (without “in”)`],
  [/\bin (monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/i, m => `on ${m[1]}`],
  [/\b(two|three|four|five|ten|many|several) (year|month|day|hour|friend|time|reason|book|child|person)\b(?!-)/i, m => `${m[1]} ${{ child: 'children', person: 'people' }[m[2].toLowerCase()] || m[2] + 's'}`],
  [/\bi have (\d+|\w+teen|twenty) years?( old)?\b/i, m => `I am ${m[1]} years old`],
  [/\bmake (a )?(sport|homework|exercises)\b/i, m => `do ${m[2]}`],
  [/\bdo (a )?(mistakes?|decisions?)\b/i, m => `make ${m[1] || ''}${m[2]}`],
  [/\bon my opinion\b|\bby my opinion\b/i, () => 'in my opinion'],
  [/\bin my opinion,? i think\b/i, () => 'use only one: “in my opinion” or “I think”'],
  [/\ba (apple|animal|example|idea|hour|interesting|important|old|easy|expensive|exam|english)\b/i, m => `an ${m[1]}`],
  [/\ban (good|big|book|university|person|city|friend)\b/i, m => `a ${m[1]}`],
  [/(?:^although|\bAlthough)\b[^.!?]{3,80},? but\b/, () => 'use “although” or “but”, not both'],
  [/\bbecause of (i|we|they|he|she|it is|people)\b/i, m => `because ${m[1]}`],
  [/\blisten music\b/i, () => 'listen to music'],
  [/\bgo to home\b/i, () => 'go home'],
];
export function findSlips(text) {
  const out = [];
  for (const [re, fix, skip] of SLIPS) {
    const m = re.exec(text);
    if (m && !(skip && skip.test(text.slice(0, m.index)))) out.push([m[0], fix(m)]);
  }
  return out;
}

// Weak words: [pattern, how many times are fine, replacements]
const WEAK = [
  ['good', 1, 'useful, enjoyable, high-quality, helpful'], ['bad', 1, 'harmful, unpleasant, poor'], ['very', 1, 'really, extremely, or a stronger word: very tired → exhausted'],
  ['interesting', 1, 'fascinating, surprising, worth seeing'], ['nice', 0, 'pleasant, friendly, charming'], ['things?', 2, 'name it: habits, problems, activities'],
  ['big', 1, 'major, serious, huge'], ['a lot of', 1, 'plenty of, many, a great deal of'], ['important', 1, 'essential, vital'], ['i think', 1, "I'd say, I believe, it seems to me"], ['like', 2, 'enjoy, prefer, be keen on'],
];
const VAGUE = new Set('good bad nice interesting great cool important useful beautiful okay fine normal usual like love enjoy really very much many some always sometimes often think because also thing things people life lives everyone everybody something maybe probably just only'.split(' '));
const FUNCTION = new Set("a an the i you he she it we they me him her us them my your his its our their this that these those is are was were be been am do does did don't doesn't have has had can could will would should may might must not no yes and or but so if as of to in on at for with by from about it's i'm that's there's there here too for what which who when where how all more most than then".split(' '));
const words = t => t.toLowerCase().replace(/’/g, "'").match(/[a-z]+(?:'[a-z]+)?/g) || [];
export const sentencesOf = t => (t.replace(/\s+/g, ' ').match(/[^.!?]+[.!?]*/g) || []).map(s => s.trim()).filter(Boolean);

// A sentence that carries no information: only grammar words and vague words.
export const emptySentences = t => sentencesOf(t).filter(s => { const w = words(s); return w.length >= 3 && w.length <= 14 && w.every(x => FUNCTION.has(x) || VAGUE.has(x)); });
export const weakWords = t => WEAK.map(([w, max, alt]) => { const n = (t.match(new RegExp(`\\b${w}\\b`, 'gi')) || []).length; return n > max ? [w.replace('s?', 's'), n, alt] : null; }).filter(Boolean);
export function repeats(t, topic = '') {
  const skip = new Set(words(topic).map(w => w.slice(0, 5))), f = {};
  words(t).forEach(w => { if (w.length > 3 && !FUNCTION.has(w) && !VAGUE.has(w) && !skip.has(w.slice(0, 5))) f[w] = (f[w] || 0) + 1; });
  return Object.entries(f).filter(([, n]) => n >= 4).sort((a, b) => b[1] - a[1]).slice(0, 3);
}

// marks: [[css class, regexp]] — shows the learner what the check found and where
function highlight(text, marks) {
  const hits = [];
  marks.forEach(([cls, re]) => { for (const m of text.matchAll(new RegExp(re.source, 'gi'))) hits.push([m.index, m.index + m[0].length, cls]); });
  hits.sort((a, b) => a[0] - b[0] || b[1] - a[1]);
  let out = '', pos = 0;
  for (const [s, e, cls] of hits) if (s >= pos && e > s) { out += esc(text.slice(pos, s)) + `<span class="anno ${cls}">${esc(text.slice(s, e))}</span>`; pos = e; }
  return out + esc(text.slice(pos));
}

const line = (kind, mark, title, body) => `<div class="pen-line ${kind}"><span class="pen-mark">${mark}</span><div><b>${esc(title)}</b>${body ? `<div class="en">${body}</div>` : ''}</div></div>`;

// checks: [{ ok, name, fix }]; o: { topic, marks: [[class, label, regexp]], notes }
export function reviewHTML(text, checks, o = {}) {
  const slips = findSlips(text), empty = o.notes ? [] : emptySentences(text), weak = weakWords(text), rep = repeats(text, o.topic);
  const miss = checks.find(c => !c.ok);
  const first = miss ? miss.fix : empty.length ? `Replace “${empty[0]}” with a fact, a place or a person.` : slips.length ? `Correct “${slips[0][0]}”: ${slips[0][1]}.` : 'All the parts are here. Now take one phrase from the sample and use it.';
  return `<div class="callout"><b>Do this first</b><div class="en">${esc(first)}</div></div>
    ${checks.map(c => line(c.ok ? 'good' : 'mid', c.ok ? '✓' : '?', c.ok || /^Length/.test(c.name) ? c.name : c.name + ': not found', c.ok ? '' : esc(c.fix))).join('')}
    ${o.marks ? `<h3 class="mt">What the check found</h3><div class="legend">${o.marks.map(([cls, label]) => `<span class="anno ${cls}">${label}</span>`).join('')}</div><p class="en q-marked">${highlight(text, o.marks.map(([cls, , re]) => [cls, re]))}</p>` : ''}
    <h3 class="mt">Language</h3>
    ${slips.map(([a, b]) => line('bad', '✗', 'Grammar', `${esc(a)} → ${esc(b)}`)).join('')}
    ${empty.map(s => line('mid', '?', 'This sentence says very little', `“${esc(s)}” Add a fact, a place or a person.`)).join('')}
    ${weak.map(([w, n, alt]) => line('mid', '?', `“${w}”${n > 1 ? ` × ${n}` : ''}`, `Try: ${esc(alt)}`)).join('')}
    ${rep.map(([w, n]) => line('mid', '?', `You repeat “${w}” × ${n}`, 'Use another word or “it”, “this”, “they”.')).join('')}
    ${slips.length || empty.length || weak.length || rep.length ? '' : line('good', '✓', 'No common mistakes found', '')}
    <h3 class="mt">Check the meaning yourself</h3>
    <div class="rubric">${['My first sentence answers the question.', 'My example proves my reason. It is not a new topic.', 'A person who has not seen the question could guess it.'].map(q => `<label><input type="checkbox"> <span>${q}</span></label>`).join('')}</div>`;
}
