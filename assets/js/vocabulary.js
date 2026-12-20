/* ==========================================================================
   vocabulary.js — word bank, personal notebook and spaced repetition (SRS)
   Intervals: 0, 1, 3, 7, 14, 30 days. A forgotten word goes back to 1 day.
   ========================================================================== */
(function () {
  'use strict';
  const D = EWP.data, S = EWP.store;
  const INTERVALS = [0, 1, 3, 7, 14, 30];
  const MASTERED_STAGE = 6;
  const MASTERED_REVIEW = 60;
  const STATUS = { new: 'Yeni', learning: 'Öğreniliyor', review: 'Tekrar', mastered: 'Öğrenildi' };

  let bank = null;
  function buildBank() {
    bank = D.vocabRaw.map(r => ({ word: r[0], pos: r[1], level: r[2], cat: r[3], tr: r[4], example: r[5], syn: r[6] ? r[6].split('|') : [], note: r[7] || '', custom: false }));
    return bank;
  }
  function all() {
    if (!bank) buildBank();
    const custom = S.get('vocab').custom || {};
    return bank.concat(Object.keys(custom).map(k => Object.assign({ custom: true, syn: [], note: '', level: '—', cat: 'custom' }, custom[k])));
  }
  function find(word) {
    const w = String(word || '').toLowerCase().trim();
    return all().find(x => x.word.toLowerCase() === w) || null;
  }

  function statusOf(stage) {
    if (stage >= MASTERED_STAGE) return 'mastered';
    if (stage >= 3) return 'review';
    if (stage >= 1) return 'learning';
    return 'new';
  }

  function notebook() { return S.get('vocab').words; }
  function inNotebook(word) { return !!notebook()[word.toLowerCase()]; }

  /* add a word to the personal notebook — never duplicates */
  function add(word, source) {
    const key = String(word).toLowerCase().trim();
    if (!key) return { ok: false, reason: 'empty' };
    if (inNotebook(key)) return { ok: false, reason: 'exists' };
    const ok = S.update('vocab', v => {
      v.words[key] = { word: key, addedAt: S.nowIso(), stage: 0, due: S.today(), lapses: 0, reviews: 0, correct: 0, lastReview: null, source: source || 'bank' };
    });
    return { ok: ok };
  }
  function addCustom(entry) {
    const key = String(entry.word || '').toLowerCase().trim();
    if (!key || !/^[a-z][a-z' -]*$/i.test(key)) return { ok: false, reason: 'invalid' };
    if (find(key)) {
      const r = add(key, 'bank');
      return r.ok ? { ok: true, existedInBank: true } : r;
    }
    S.update('vocab', v => {
      v.custom[key] = { word: key, pos: entry.pos || '', tr: entry.tr || '', example: entry.example || '', addedAt: S.nowIso() };
    });
    return add(key, 'custom');
  }
  function remove(word) {
    const key = word.toLowerCase();
    return S.update('vocab', v => { delete v.words[key]; if (v.custom[key]) delete v.custom[key]; });
  }
  /* manual status change from the notebook */
  function setStatus(word, status) {
    const key = word.toLowerCase();
    const stage = { new: 0, learning: 1, review: 3, mastered: MASTERED_STAGE }[status];
    if (stage === undefined) return false;
    return S.update('vocab', v => {
      const e = v.words[key]; if (!e) return;
      e.stage = stage;
      e.due = status === 'mastered' ? S.addDays(S.today(), MASTERED_REVIEW) : S.addDays(S.today(), INTERVALS[Math.min(stage, INTERVALS.length - 1)]);
    });
  }

  /* SRS review result. remembered=true → next stage; false → back to stage 1 (due tomorrow) */
  function review(word, remembered) {
    const key = word.toLowerCase();
    let result = null;
    S.update('vocab', v => {
      const e = v.words[key]; if (!e) return;
      const t = S.today();
      e.reviews = (e.reviews || 0) + 1;
      e.lastReview = t;
      if (remembered) {
        e.correct = (e.correct || 0) + 1;
        e.stage = Math.min((e.stage || 0) + 1, MASTERED_STAGE);
        const days = e.stage >= MASTERED_STAGE ? MASTERED_REVIEW : INTERVALS[e.stage];
        e.due = S.addDays(t, days);
      } else {
        e.lapses = (e.lapses || 0) + 1;
        e.stage = 1;
        e.due = S.addDays(t, 1);
      }
      result = { stage: e.stage, due: e.due, status: statusOf(e.stage), first: e.correct === 1 && remembered };
    });
    return result;
  }

  function due(limit) {
    const t = S.today();
    const nb = notebook();
    const list = Object.keys(nb).map(k => nb[k]).filter(e => e.due <= t)
      .sort((a, b) => a.due < b.due ? -1 : a.due > b.due ? 1 : (a.stage - b.stage));
    return limit ? list.slice(0, limit) : list;
  }
  function upcoming(days) {
    const t = S.today(), out = [];
    const nb = notebook();
    for (let i = 1; i <= days; i++) {
      const d = S.addDays(t, i);
      out.push({ date: d, count: Object.keys(nb).filter(k => nb[k].due === d).length });
    }
    return out;
  }
  function stats() {
    const nb = notebook();
    const s = { total: 0, new: 0, learning: 0, review: 0, mastered: 0, due: 0, reviews: 0 };
    const t = S.today();
    Object.keys(nb).forEach(k => {
      const e = nb[k];
      s.total++; s[statusOf(e.stage)]++; s.reviews += e.reviews || 0;
      if (e.due <= t) s.due++;
    });
    return s;
  }
  function reviewedToday() {
    const nb = notebook(), t = S.today();
    return Object.keys(nb).filter(k => nb[k].lastReview === t).length;
  }
  function wordOfDay() {
    const list = all().filter(x => !x.custom);
    const t = S.today();
    let h = 0; for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) >>> 0;
    return list[h % list.length];
  }

  EWP.vocab = {
    INTERVALS: INTERVALS, STATUS: STATUS, MASTERED_STAGE: MASTERED_STAGE,
    all: all, find: find, notebook: notebook, inNotebook: inNotebook, add: add, addCustom: addCustom, remove: remove,
    setStatus: setStatus, review: review, due: due, upcoming: upcoming, stats: stats, statusOf: statusOf,
    reviewedToday: reviewedToday, wordOfDay: wordOfDay
  };
})();
