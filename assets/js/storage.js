/* ==========================================================================
   storage.js — safe LocalStorage layer
   - Every read/write is wrapped in try/catch.
   - Corrupt JSON is never silently deleted: the raw value is copied to a
     backup key and the user is told about it.
   - Quota errors are reported through an event so the UI can show a notice.
   - Export/import with schema validation.
   ========================================================================== */
(function () {
  'use strict';
  window.EWP = window.EWP || {};

  const PREFIX = 'ewp.';
  const SCHEMA_VERSION = 1;
  const APP_ID = 'english-writing-platform';
  const listeners = {};
  const cache = {};
  const memory = {}; // fallback when localStorage is unavailable (private mode etc.)
  let available = true;
  const problems = []; // corrupt keys found this session

  try {
    const t = '__ewp_test__';
    window.localStorage.setItem(t, '1');
    window.localStorage.removeItem(t);
  } catch (e) { available = false; }

  /* ───────── Local date helpers (never UTC — the user's own calendar day) ───────── */
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function dateKey(d) { d = d || new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function today() { return dateKey(new Date()); }
  function parseDay(key) { const p = String(key).split('-').map(Number); return new Date(p[0], p[1] - 1, p[2], 12, 0, 0); }
  function addDays(key, n) { const d = parseDay(key); d.setDate(d.getDate() + n); return dateKey(d); }
  function daysBetween(a, b) { return Math.round((parseDay(b) - parseDay(a)) / 86400000); }
  function uid(prefix) { return (prefix || 'id') + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8); }
  function nowIso() { return new Date().toISOString(); }

  /* ───────── Defaults & validators per collection ───────── */
  const DEFAULTS = {
    settings: () => ({
      theme: 'system', level: 'B1', targetLevel: 'B2', essayType: 'opinion',
      dailyWords: 200, dailyMinutes: 20, dailyReviews: 10, timerDefault: 20, examAutoSubmit: true,
      notify: { toasts: true, dueReminder: true, xp: true, timerSound: false },
      editor: { fontSize: 17, serif: false, spellcheck: false, autosave: true },
      onboarded: false
    }),
    writings: () => [],
    drafts: () => ({}),
    errors: () => ({ docs: {}, resolved: {}, quiz: {} }),
    vocab: () => ({ words: {}, custom: {} }),
    game: () => ({ xp: 0, events: {}, badges: {}, days: {} }),
    lessons: () => ({}),
    meta: () => ({ version: SCHEMA_VERSION, createdAt: nowIso(), challenges: {} })
  };
  const isObj = v => v !== null && typeof v === 'object' && !Array.isArray(v);
  const VALIDATE = {
    settings: v => isObj(v) && typeof v.level === 'string',
    writings: v => Array.isArray(v) && v.every(w => isObj(w) && typeof w.id === 'string' && typeof w.text === 'string'),
    drafts: v => isObj(v),
    errors: v => isObj(v) && isObj(v.docs),
    vocab: v => isObj(v) && isObj(v.words),
    game: v => isObj(v) && typeof v.xp === 'number' && isObj(v.events),
    lessons: v => isObj(v),
    meta: v => isObj(v)
  };
  const NAMES = Object.keys(DEFAULTS);

  /* fill missing nested defaults without overwriting user values */
  function mergeDefaults(def, val) {
    if (!isObj(def) || !isObj(val)) return val;
    const out = Object.assign({}, val);
    Object.keys(def).forEach(k => {
      if (!(k in out)) out[k] = def[k];
      else if (isObj(def[k]) && isObj(out[k])) out[k] = mergeDefaults(def[k], out[k]);
    });
    return out;
  }

  function emit(evt, data) { (listeners[evt] || []).forEach(fn => { try { fn(data); } catch (e) { /* listener errors must not break storage */ } }); }
  function on(evt, fn) { (listeners[evt] = listeners[evt] || []).push(fn); }

  function rawGet(key) {
    if (!available) return key in memory ? memory[key] : null;
    try { return window.localStorage.getItem(key); } catch (e) { return null; }
  }
  function rawSet(key, str) {
    if (!available) { memory[key] = str; return true; }
    try { window.localStorage.setItem(key, str); return true; }
    catch (e) {
      const quota = e && (e.name === 'QuotaExceededError' || e.code === 22 || e.code === 1014 || /quota/i.test(e.message || ''));
      emit('error', { type: quota ? 'quota' : 'write', key: key, error: e });
      return false;
    }
  }
  function rawRemove(key) {
    if (!available) { delete memory[key]; return; }
    try { window.localStorage.removeItem(key); } catch (e) { /* ignore */ }
  }

  function get(name) {
    if (!DEFAULTS[name]) throw new Error('Unknown store: ' + name);
    if (cache[name] !== undefined) return cache[name];
    const raw = rawGet(PREFIX + name);
    let value = DEFAULTS[name]();
    if (raw !== null && raw !== undefined) {
      try {
        const parsed = JSON.parse(raw);
        if (VALIDATE[name](parsed)) value = mergeDefaults(DEFAULTS[name](), parsed);
        else throw new Error('schema');
      } catch (e) {
        // keep the broken value in a backup key — never silently destroy user data
        const backupKey = PREFIX + 'backup.' + name + '.' + Date.now();
        rawSet(backupKey, raw);
        problems.push({ name: name, backupKey: backupKey });
        emit('corrupt', { name: name, backupKey: backupKey });
      }
    }
    cache[name] = value;
    return value;
  }

  function set(name, value) {
    if (!DEFAULTS[name]) throw new Error('Unknown store: ' + name);
    if (!VALIDATE[name](value)) { emit('error', { type: 'invalid', key: name }); return false; }
    let str;
    try { str = JSON.stringify(value); } catch (e) { emit('error', { type: 'serialize', key: name, error: e }); return false; }
    cache[name] = value;
    const ok = rawSet(PREFIX + name, str);
    if (ok) emit('change', { name: name });
    return ok;
  }

  /* convenience: mutate a collection with a function and persist */
  function update(name, fn) {
    const cur = get(name);
    const res = fn(cur);
    return set(name, res === undefined ? cur : res);
  }

  /* ───────── Usage info ───────── */
  function usage() {
    const out = { total: 0, items: {} };
    NAMES.forEach(n => {
      const raw = rawGet(PREFIX + n);
      const size = raw ? raw.length * 2 : 0;
      out.items[n] = size; out.total += size;
    });
    out.backups = listBackups();
    return out;
  }
  function listBackups() {
    const res = [];
    if (!available) { Object.keys(memory).forEach(k => { if (k.indexOf(PREFIX + 'backup.') === 0) res.push(k); }); return res; }
    try {
      for (let i = 0; i < window.localStorage.length; i++) {
        const k = window.localStorage.key(i);
        if (k && k.indexOf(PREFIX + 'backup.') === 0) res.push(k);
      }
    } catch (e) { /* ignore */ }
    return res;
  }
  function readBackup(key) { return rawGet(key); }
  function removeBackup(key) { if (key.indexOf(PREFIX + 'backup.') === 0) rawRemove(key); }

  /* ───────── Export / Import ───────── */
  function exportAll() {
    const data = {};
    NAMES.forEach(n => { data[n] = get(n); });
    return { app: APP_ID, schema: SCHEMA_VERSION, exportedAt: nowIso(), data: data };
  }

  /* Returns { ok, errors[], summary } — nothing is written here */
  function validateImport(obj) {
    const errors = [];
    if (!isObj(obj)) return { ok: false, errors: ['Dosya geçerli bir JSON nesnesi değil.'] };
    if (obj.app !== APP_ID) errors.push('Bu dosya English Writing Platform yedeği değil (app alanı eşleşmiyor).');
    if (typeof obj.schema !== 'number' || obj.schema > SCHEMA_VERSION) errors.push('Desteklenmeyen yedek sürümü: ' + obj.schema);
    if (!isObj(obj.data)) errors.push('“data” alanı eksik.');
    const summary = {};
    if (isObj(obj.data)) {
      Object.keys(obj.data).forEach(k => {
        if (!DEFAULTS[k]) return; // unknown keys are ignored
        if (!VALIDATE[k](obj.data[k])) errors.push('“' + k + '” bölümü beklenen yapıda değil.');
      });
      const w = obj.data.writings;
      if (Array.isArray(w)) {
        const ids = new Set();
        w.forEach(x => { if (x && ids.has(x.id)) errors.push('Yinelenen yazı kimliği: ' + x.id); if (x) ids.add(x.id); });
        summary.writings = w.length;
      }
      if (obj.data.vocab && isObj(obj.data.vocab.words)) summary.vocab = Object.keys(obj.data.vocab.words).length;
      if (obj.data.game && typeof obj.data.game.xp === 'number') summary.xp = obj.data.game.xp;
      if (obj.data.errors && isObj(obj.data.errors.docs)) summary.analyses = Object.keys(obj.data.errors.docs).length;
    }
    return { ok: errors.length === 0, errors: errors, summary: summary, exportedAt: obj.exportedAt };
  }

  /* mode: 'replace' (overwrite everything) or 'merge' (add missing writings/words) */
  function importAll(obj, mode) {
    const v = validateImport(obj);
    if (!v.ok) return v;
    // safety backup of current data before changing anything
    const before = JSON.stringify(exportAll());
    const backupKey = PREFIX + 'backup.before-import.' + Date.now();
    if (!rawSet(backupKey, before)) return { ok: false, errors: ['Mevcut verinin güvenlik yedeği alınamadı (depolama dolu olabilir). İçe aktarma iptal edildi.'] };
    const d = obj.data;
    if (mode === 'merge') {
      const ws = get('writings').slice();
      const ids = new Set(ws.map(w => w.id));
      let added = 0;
      (d.writings || []).forEach(w => { if (!ids.has(w.id)) { ws.push(w); ids.add(w.id); added++; } });
      set('writings', ws);
      if (d.vocab) update('vocab', cur => {
        Object.keys(d.vocab.words || {}).forEach(k => { if (!cur.words[k]) cur.words[k] = d.vocab.words[k]; });
        Object.keys(d.vocab.custom || {}).forEach(k => { if (!cur.custom[k]) cur.custom[k] = d.vocab.custom[k]; });
      });
      if (d.errors) update('errors', cur => { Object.keys(d.errors.docs || {}).forEach(k => { if (!cur.docs[k]) cur.docs[k] = d.errors.docs[k]; }); });
      if (d.lessons) update('lessons', cur => { Object.keys(d.lessons).forEach(k => { if (!cur[k]) cur[k] = d.lessons[k]; }); });
      if (d.game) update('game', cur => {
        Object.keys(d.game.events || {}).forEach(k => { if (!cur.events[k]) { cur.events[k] = d.game.events[k]; } });
        Object.keys(d.game.badges || {}).forEach(k => { if (!cur.badges[k]) cur.badges[k] = d.game.badges[k]; });
        Object.keys(d.game.days || {}).forEach(k => { if (!cur.days[k]) cur.days[k] = d.game.days[k]; });
        cur.xp = Math.max(cur.xp, d.game.xp || 0);
      });
      return { ok: true, mode: 'merge', added: added, backupKey: backupKey };
    }
    let failed = false;
    NAMES.forEach(n => {
      const val = d[n] !== undefined ? mergeDefaults(DEFAULTS[n](), d[n]) : DEFAULTS[n]();
      if (!set(n, val)) failed = true;
    });
    if (failed) return { ok: false, errors: ['Bazı bölümler kaydedilemedi. Önceki verin şu yedekte: ' + backupKey] };
    return { ok: true, mode: 'replace', backupKey: backupKey };
  }

  /* Delete everything that belongs to the app (only after explicit confirmation in the UI) */
  function clearAll(keepBackups) {
    NAMES.forEach(n => { rawRemove(PREFIX + n); delete cache[n]; });
    if (!keepBackups) listBackups().forEach(rawRemove);
    emit('change', { name: '*' });
  }

  function reload(name) { delete cache[name]; return get(name); }

  EWP.store = {
    get: get, set: set, update: update, on: on, usage: usage, exportAll: exportAll, validateImport: validateImport,
    importAll: importAll, clearAll: clearAll, reload: reload, listBackups: listBackups, readBackup: readBackup, removeBackup: removeBackup,
    problems: problems, isAvailable: () => available, SCHEMA_VERSION: SCHEMA_VERSION, APP_ID: APP_ID,
    today: today, addDays: addDays, daysBetween: daysBetween, dateKey: dateKey, parseDay: parseDay, uid: uid, nowIso: nowIso
  };
})();
