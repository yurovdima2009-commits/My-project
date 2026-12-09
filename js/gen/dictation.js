// Listening dictation items: the things IELTS Part 1 loves — numbers, spellings, dates, times, money, postcodes.
const RI = (a, b) => Math.floor(a + Math.random() * (b - a + 1));
const pick = a => a[RI(0, a.length - 1)];
const L = 'ABCDEFGHJKLMNPRSTWY';
const SURN = ['Hargreaves', 'Whitfield', 'Pemberton', 'Kowalski', 'Ashworth', 'Fairbairn', 'Thornton', 'McAllister', 'Gutierrez', 'Rawlinson', 'Bradshaw', 'Castellano', 'Fitzgerald', 'Lindqvist', 'Okonkwo', 'Prendergast', 'Szymanski', 'Vaughan', 'Worthington', 'Yates'];
const STREETS = ['Berrington', 'Caxton', 'Elmhurst', 'Granville', 'Hawthorn', 'Kingsley', 'Marlowe', 'Penrose', 'Redcliffe', 'Sutherland', 'Thackeray', 'Wexford'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const ORD = n => n + (n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th');
const spell = w => w.toUpperCase().split('').join(', ');
const digitsSay = s => s.split('').map(d => (d === '0' ? pick(['oh', 'zero']) : d)).join(' ');
const phoneSay = s => [s.slice(0, 5), s.slice(5, 8), s.slice(8)].map(g => {
  const out = [];
  for (let i = 0; i < g.length; i++) {
    const d = g[i] === '0' ? 'oh' : g[i];
    if (g[i + 1] === g[i]) { out.push('double ' + d); i++; } else out.push(d);
  }
  return out.join(' ');
}).join(', ');

const GEN = {
  surname() { const w = pick(SURN); return { label: 'Фамилия по буквам', say: `My surname is ${w}. That's ${spell(w)}.`, a: [w] }; },
  street() { const w = pick(STREETS); const n = RI(2, 240); const type = pick(['Road', 'Street', 'Avenue', 'Lane']); return { label: 'Адрес (номер и улица)', say: `I live at ${n} ${w} ${type}. ${w} is spelt ${spell(w)}.`, a: [`${n} ${w} ${type}`] }; },
  phone() { let s = '0' + RI(7, 7) + Array.from({ length: 9 }, () => RI(0, 9)).join(''); if (Math.random() < .6) s = s.slice(0, 5) + '55' + s.slice(7); return { label: 'Номер телефона (только цифры)', say: `The number is ${phoneSay(s)}.`, a: [s, s.replace(/(\d{5})(\d+)/, '$1 $2')] }; },
  date() { const d = RI(1, 28), m = pick(MONTHS); return { label: 'Дата (например: 14 March)', say: `It starts on the ${ORD(d)} of ${m}.`, a: [`${d} ${m}`, `${ORD(d)} ${m}`, `${m} ${d}`, `${m} ${ORD(d)}`] }; },
  time() { const h = RI(7, 11), m = pick([0, 15, 30, 45, 10, 20, 40, 50]); const say = m === 0 ? `${h} o'clock` : m === 15 ? `quarter past ${h}` : m === 30 ? `half past ${h}` : m === 45 ? `quarter to ${h + 1}` : `${h} ${m}`; const hh = m === 45 ? h + 1 : h; const mm = m === 45 ? '00' : String(m).padStart(2, '0'); const t2 = m === 45 ? `${h}:45` : `${h}:${String(m).padStart(2, '0')}`; return { label: 'Время (цифрами, напр. 9:30)', say: `The session begins at ${say} in the morning.`, a: [t2, t2.replace(':', '.'), t2 + ' am', `${hh}:${mm}`] }; },
  price() { const p = RI(3, 180), c = pick([0, 50, 99, 25, 75]); const v = c ? `${p}.${String(c).padStart(2, '0')}` : String(p); return { label: 'Цена (только число, напр. 24.50)', say: `It costs ${p} pounds${c ? ` ${c}` : ''}.`, a: [v, '£' + v, c ? v : v + '.00'] }; },
  postcode() { const s = `${pick(L)}${pick(L)}${RI(1, 19)} ${RI(1, 9)}${pick(L)}${pick(L)}`; return { label: 'Почтовый индекс', say: `The postcode is ${s.split('').filter(c => c !== ' ').join(' ')}.`, a: [s, s.replace(' ', '')] }; },
  ref() { const s = `${pick(L)}${pick(L)}${RI(100, 999)}${pick(L)}`; return { label: 'Номер брони / reference', say: `Your reference number is ${s.split('').join(' ')}.`, a: [s] }; },
  number() { const n = pick([RI(13, 19), RI(13, 19) * 10, RI(101, 990), RI(1100, 9800)]); return { label: 'Число (цифрами)', say: pick([`About ${n} people attended.`, `The hall holds ${n} seats.`, `It weighs around ${n} grams.`, `The fee for the year is ${n} dollars.`]), a: [String(n), n.toLocaleString('en-US')] }; },
  email() { const w = pick(SURN).toLowerCase(); const d = pick(['mailbox', 'fastnet', 'northmail', 'skyline']); return { label: 'E-mail', say: `It's ${w} at ${d} dot com. ${spell(w)}.`, a: [`${w}@${d}.com`] }; },
  confuse() { const pairs = [[13, 30], [14, 40], [15, 50], [16, 60], [17, 70], [18, 80], [19, 90]]; const [a, b] = pick(pairs); const n = pick([a, b]); return { label: 'Teen или -ty? (цифрами)', say: `There are ${n} rooms available.`, a: [String(n)] }; },
};

export const dictationKinds = [
  ['mix', 'Микс (как в Part 1)'], ['surname', 'Фамилии по буквам'], ['phone', 'Телефоны'], ['date', 'Даты'], ['time', 'Время'], ['price', 'Цены'],
  ['postcode', 'Индексы'], ['ref', 'Коды брони'], ['number', 'Числа'], ['confuse', '13 или 30?'], ['street', 'Адреса'], ['email', 'E-mail'],
];

export function dictationItem(kind = 'mix') {
  const k = kind === 'mix' ? pick(Object.keys(GEN)) : kind;
  return { type: 'say', ...GEN[k](), why: 'Проверьте написание: в Listening ошибка в одной букве = неверный ответ.' };
}
