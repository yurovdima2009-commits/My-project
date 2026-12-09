import { state, save, resetAll, exportData, importData } from '../store.js';
import { esc, toast, $, confirmDialog, capability, inClaude } from '../util.js';
import { testKey } from '../ai.js';

export function render(el) {
  const p = state.profile, s = state.settings;
  el.innerHTML = `
  <div class="page-head"><div><h1>⚙️ Настройки</h1></div></div>
  <div class="grid grid-2">
    <form class="card stack" id="profile">
      <h3>Профиль и цель</h3>
      <label class="field">Имя<input type="text" name="name" value="${esc(p.name)}"></label>
      <div class="grid grid-2">
        <label class="field">Целевой балл<select name="target">${[5, 5.5, 6, 6.5, 7, 7.5, 8, 8.5, 9].map(b => `<option ${b == p.target ? 'selected' : ''}>${b}</option>`).join('')}</select></label>
        <label class="field">Дата экзамена<input type="date" name="examDate" value="${esc(p.examDate)}"></label>
        <label class="field">Модуль<select name="module"><option value="academic" ${p.module === 'academic' ? 'selected' : ''}>Academic</option><option value="general" ${p.module === 'general' ? 'selected' : ''}>General Training</option></select></label>
        <label class="field">Цель в день (мин)<input type="number" name="dailyGoal" min="5" max="600" value="${p.dailyGoal}"></label>
      </div>
      <label class="row"><input type="checkbox" name="fontLarge" ${s.fontLarge ? 'checked' : ''}> Крупный шрифт в текстах Reading</label>
      <div><button class="btn primary">Сохранить</button></div>
    </form>

    <form class="card stack" id="ai">
      <h3>🤖 AI-экзаменатор (Claude)</h3>
      ${inClaude() ? '<div class="callout">Вы открыли приложение внутри Claude — AI-оценка работает <b>без ключа</b>, через ваш аккаунт Claude. Ключ нужен, только если вы запускаете сайт отдельно.</div>' : ''}
      <p class="muted">Для оценки Writing и Speaking нужен ваш API-ключ Anthropic (console.anthropic.com → API Keys). Ключ хранится <b>только в этом браузере</b> (localStorage) и отправляется напрямую в API Anthropic. Не используйте этот режим на чужом компьютере.</p>
      <label class="field">API-ключ<input type="password" name="apiKey" value="${esc(s.apiKey)}" placeholder="sk-ant-..." autocomplete="off"></label>
      <label class="field">Модель<select name="model">
        <option value="claude-opus-5-5" ${s.model === 'claude-opus-5-5' ? 'selected' : ''}>Claude Opus 5.5 — самая точная оценка</option>
        <option value="claude-sonnet-5-5" ${s.model === 'claude-sonnet-5-5' ? 'selected' : ''}>Claude Sonnet 5.5 — быстрее и дешевле</option>
        <option value="claude-haiku-5-5" ${s.model === 'claude-haiku-5-5' ? 'selected' : ''}>Claude Haiku 5.5 — самая дешёвая</option>
      </select></label>
      <div class="row"><button class="btn primary">Сохранить</button><button type="button" class="btn" id="test">Проверить ключ</button><span id="testRes"></span></div>
    </form>
  </div>

  <div class="card mt stack">
    <h3>💾 Данные</h3>
    <p class="muted">Весь прогресс хранится локально в браузере. Сделайте резервную копию, чтобы перенести его на другое устройство (ключ API в файл не попадает).</p>
    <div class="row">
      <button class="btn" id="export">Экспорт в файл</button>
      <label class="btn">Импорт из файла<input type="file" id="import" accept="application/json" hidden></label>
      <button class="btn danger" id="reset">Сбросить всё</button>
    </div>
  </div>`;

  $('#profile', el).onsubmit = e => {
    e.preventDefault();
    const f = new FormData(e.target);
    Object.assign(state.profile, { name: f.get('name').trim(), target: +f.get('target'), examDate: f.get('examDate'), module: f.get('module'), dailyGoal: +f.get('dailyGoal') || 30 });
    state.settings.fontLarge = !!f.get('fontLarge');
    save(); window.dispatchEvent(new Event('app:theme')); toast('Сохранено');
  };
  $('#ai', el).onsubmit = e => {
    e.preventDefault();
    const f = new FormData(e.target);
    state.settings.apiKey = f.get('apiKey').trim();
    state.settings.model = f.get('model');
    save(); toast('Сохранено');
  };
  $('#test', el).onclick = async () => {
    const f = new FormData($('#ai', el));
    state.settings.apiKey = f.get('apiKey').trim(); state.settings.model = f.get('model'); save();
    const r = $('#testRes', el);
    r.innerHTML = '<span class="spinner"></span>';
    try { await testKey(); r.innerHTML = '<span class="tag ok">Ключ работает ✓</span>'; }
    catch (err) { r.innerHTML = `<span class="tag bad">${esc(err.message)}</span>`; }
  };
  $('#export', el).onclick = async () => {
    const filename = `ielts-progress-${new Date().toISOString().slice(0, 10)}.json`;
    const dl = await capability('downloads');
    if (dl) { try { await dl.save({ filename, data: exportData() }); toast('Файл сохранён'); } catch { toast('Сохранение отменено'); } return; }
    if (inClaude()) { try { await navigator.clipboard.writeText(exportData()); toast('Скачивание недоступно — данные скопированы в буфер обмена'); } catch { toast('Скачивание недоступно здесь'); } return; }
    const blob = new Blob([exportData()], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = filename; a.click();
  };
  $('#import', el).onchange = async e => {
    const file = e.target.files[0]; if (!file) return;
    try { importData(await file.text()); toast('Данные импортированы'); render(el); }
    catch (err) { toast('Ошибка импорта: ' + err.message); }
  };
  $('#reset', el).onclick = async () => { if (await confirmDialog('Удалить весь прогресс, черновики и настройки?', 'Удалить всё')) resetAll(); };
}
