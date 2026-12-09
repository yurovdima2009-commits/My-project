import { esc, fmtText, bandColor } from './util.js';

export function renderFeedback(fb) {
  if (!fb) return '';
  const list = (arr) => (arr || []).map(x => `<li>${fmtText(x)}</li>`).join('');
  return `
  <div class="card">
    <div class="result-hero">
      <div class="band-badge">${esc(fb.overall)}</div>
      <div><h2 style="margin:0">AI-оценка: Band ${esc(fb.overall)}</h2><small>Оценка ориентировочная — используйте её для поиска слабых мест.</small></div>
    </div>
    <div class="mt">${(fb.criteria || []).map(c => `
      <div class="crit"><div><b>${esc(c.name)}</b><div class="muted">${fmtText(c.comment)}</div></div><div class="b"><span class="tag ${bandColor(c.band)}">${esc(c.band)}</span></div></div>`).join('')}
    </div>
  </div>
  <div class="grid grid-2 mt">
    <div class="card"><h3>✅ Сильные стороны</h3><ul>${list(fb.strengths)}</ul></div>
    <div class="card"><h3>🎯 Что улучшить</h3><ul>${list(fb.improvements)}</ul></div>
  </div>
  ${fb.corrections?.length ? `<div class="card mt"><h3>🛠 Исправления</h3>${fb.corrections.map(c => `
    <div class="list-item diff" style="display:block"><div><del>${esc(c.original)}</del> → <ins>${esc(c.corrected)}</ins></div><small>${esc(c.explanation)}</small></div>`).join('')}</div>` : ''}
  ${fb.vocabulary?.length ? `<div class="card mt"><h3>📚 Апгрейд лексики</h3><table class="simple"><tr><th>Вместо</th><th>Лучше</th><th></th></tr>${fb.vocabulary.map(v => `<tr><td>${esc(v.instead_of)}</td><td><b>${esc(v.word)}</b></td><td class="muted">${esc(v.note)}</td></tr>`).join('')}</table></div>` : ''}
  ${fb.improved_version ? `<div class="card mt"><details><summary>✨ Улучшенная версия (Band 8+)</summary><div class="essay mt">${esc(fb.improved_version)}</div></details></div>` : ''}
  `;
}
