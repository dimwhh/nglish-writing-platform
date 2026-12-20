/* ==========================================================================
   learning.js — writings archive, personal error tracker, XP / badges /
   streak, daily activity log, weekly report, daily challenge, lesson progress.
   All numbers come from the user's own stored activity (no fake stats).
   ========================================================================== */
(function () {
  'use strict';
  const D = EWP.data, S = EWP.store;
  const listeners = [];
  function notify(evt) { listeners.forEach(fn => { try { fn(evt); } catch (e) { /* ignore */ } }); }

  /* ───────────────────────── Writings (archive) ───────────────────────── */
  const KIND_NAMES = { essay: 'Essay', email: 'E-posta / Not', paragraph: 'Paragraf', exam: 'Sınav', challenge: 'Günün Görevi' };
  function hash(str) { let h = 5381; for (let i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) >>> 0; return h.toString(36); }

  const docs = {
    KIND_NAMES: KIND_NAMES,
    list() { return S.get('writings'); },
    get(id) { return S.get('writings').find(w => w.id === id) || null; },
    /* insert or update by id — never creates duplicates */
    save(rec) {
      const list = S.get('writings').slice();
      const now = S.nowIso();
      const i = list.findIndex(w => w.id === rec.id);
      let saved, isNew = false;
      if (i >= 0) {
        const old = list[i];
        const history = (old.history || []).slice();
        if (old.text !== rec.text) {
          history.push({ at: old.updatedAt, text: old.text, words: old.words, score: old.score === undefined ? null : old.score, title: old.title });
          while (history.length > 15) history.shift();
        }
        saved = Object.assign({}, old, rec, { history: history, createdAt: old.createdAt, updatedAt: now });
        list[i] = saved;
      } else {
        isNew = true;
        saved = Object.assign({ history: [], note: '' }, rec, { createdAt: rec.createdAt || now, updatedAt: now });
        list.unshift(saved);
      }
      saved.hash = hash(saved.text.trim().toLowerCase());
      if (!S.set('writings', list)) return null;
      notify({ type: 'writing', id: saved.id, isNew: isNew });
      return { record: saved, isNew: isNew };
    },
    setNote(id, note) {
      return S.update('writings', list => { const w = list.find(x => x.id === id); if (w) w.note = note; });
    },
    remove(id) {
      const ok = S.update('writings', list => list.filter(w => w.id !== id));
      S.update('errors', e => { delete e.docs[id]; });
      notify({ type: 'writing-removed', id: id });
      return ok;
    },
    duplicateTextExists(text, exceptId) {
      const h = hash(text.trim().toLowerCase());
      return S.get('writings').some(w => w.id !== exceptId && w.hash === h);
    },
    totalWords() { return S.get('writings').reduce((s, w) => s + (w.words || 0), 0); }
  };

  /* ───────────────────────── Error tracker ───────────────────────── */
  function recordAnalysis(docId, meta, analysis) {
    const issues = analysis.issues.filter(i => i.sev !== 'style').slice(0, 60)
      .map(i => ({ ruleId: i.ruleId, cat: i.cat, sev: i.sev, text: String(i.text).slice(0, 80), fix: String(i.fix || '').slice(0, 80) }));
    S.update('errors', e => {
      e.docs[docId] = { at: S.nowIso(), title: meta.title || 'Yazı', kind: meta.kind || 'essay', words: analysis.stats.words, score: analysis.overall, issues: issues };
      const keys = Object.keys(e.docs);
      if (keys.length > 300) {
        keys.sort((a, b) => e.docs[a].at < e.docs[b].at ? -1 : 1).slice(0, keys.length - 300).forEach(k => delete e.docs[k]);
      }
    });
    notify({ type: 'analysis', id: docId });
    checkBadges();
  }
  function docsByDate() {
    const d = S.get('errors').docs;
    return Object.keys(d).map(k => Object.assign({ id: k }, d[k])).sort((a, b) => a.at < b.at ? -1 : 1);
  }
  function errorStats() {
    const list = docsByDate();
    const byRule = {}, byCat = {};
    let total = 0, words = 0;
    list.forEach(doc => {
      words += doc.words || 0;
      const seen = {};
      doc.issues.forEach(i => {
        total++;
        byCat[i.cat] = (byCat[i.cat] || 0) + 1;
        const r = byRule[i.ruleId] = byRule[i.ruleId] || { ruleId: i.ruleId, cat: i.cat, count: 0, docs: 0, examples: [], lastAt: doc.at, sev: i.sev };
        r.count++;
        if (!seen[i.ruleId]) { r.docs++; seen[i.ruleId] = 1; }
        if (r.examples.length < 4 && !r.examples.some(x => x.text === i.text)) r.examples.push({ text: i.text, fix: i.fix, title: doc.title, at: doc.at });
        if (doc.at > r.lastAt) r.lastAt = doc.at;
      });
    });
    const rules = Object.keys(byRule).map(k => byRule[k]).sort((a, b) => b.count - a.count);
    const trend = list.slice(-12).map(doc => ({ at: doc.at, title: doc.title, per100: doc.words ? +(doc.issues.filter(i => i.sev === 'error').length * 100 / doc.words).toFixed(2) : 0, count: doc.issues.length }));
    return { docs: list.length, total: total, words: words, byCat: byCat, rules: rules, trend: trend };
  }
  /* rule ids that appear in at least 2 of the last N analysed texts */
  function recurring(n) {
    n = n || 5;
    const last = docsByDate().slice(-n);
    const map = {};
    last.forEach(doc => {
      const seen = {};
      doc.issues.forEach(i => { if (!seen[i.ruleId]) { seen[i.ruleId] = 1; map[i.ruleId] = (map[i.ruleId] || 0) + 1; } });
    });
    const resolved = S.get('errors').resolved || {};
    return Object.keys(map).filter(k => map[k] >= 2).map(k => {
      const info = EWP.grammar.info(k) || { title: k, cat: 'sentence', tr: '' };
      return { ruleId: k, times: map[k], of: last.length, title: info.title, cat: info.cat, tr: info.tr, resolvedAt: resolved[k] || null,
        message: 'Son ' + last.length + ' yazının ' + map[k] + ' tanesinde tekrarlandı.' };
    }).sort((a, b) => b.times - a.times);
  }
  function setResolved(ruleId, val) {
    S.update('errors', e => { e.resolved = e.resolved || {}; if (val) e.resolved[ruleId] = S.today(); else delete e.resolved[ruleId]; });
  }
  /* Build quiz questions from the user's own frequent errors (falls back to common Turkish-learner rules) */
  function errorQuiz(count) {
    const st = errorStats();
    let ids = st.rules.map(r => r.ruleId).filter(id => { const inf = EWP.grammar.info(id); return inf && inf.ex && inf.ex.length >= 3; });
    const personal = ids.length > 0;
    const fallback = ['third-base', 'a-an-vowel', 'depend-of', 'gerund-after', 'modal-to', 'uncountable-plural', 'past-time-present', 'do-mistake', 'people-is', 'discuss-about'];
    fallback.forEach(id => { if (ids.indexOf(id) < 0) { const inf = EWP.grammar.info(id); if (inf && inf.ex && inf.ex.length >= 3) ids.push(id); } });
    if (ids.length < count) EWP.grammar.RULES.forEach(r => { if (ids.length < count * 3 && r.ex && r.ex.length >= 3 && ids.indexOf(r.id) < 0) ids.push(r.id); });
    ids = ids.slice(0, Math.max(count, 3) + 2);
    const qs = ids.slice(0, count).map(id => {
      const inf = EWP.grammar.info(id);
      const opts = [inf.ex[1], inf.ex[0], inf.ex[2]];
      const order = shuffle([0, 1, 2]);
      return { ruleId: id, title: inf.title, tr: inf.tr, q: 'Hangi cümle doğrudur?', o: order.map(i => opts[i]), a: order.indexOf(0), wrong: inf.ex[0], right: inf.ex[1] };
    });
    return { personal: personal, questions: qs };
  }
  function recordQuiz(ruleId, correct) {
    S.update('errors', e => { e.quiz = e.quiz || {}; const q = e.quiz[ruleId] = e.quiz[ruleId] || { right: 0, wrong: 0 }; if (correct) q.right++; else q.wrong++; });
  }
  function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  /* ───────────────────────── Gamification ───────────────────────── */
  const DAILY_CAPS = { writing: 150, fix: 50, vocab: 60 };
  const BADGES = [
    { id: 'first-essay', name: 'İlk Essay', desc: 'İlk essay’ini arşive kaydet.', icon: 'pen' },
    { id: 'first-email', name: 'İlk E-posta', desc: 'İlk e-posta veya notunu kaydet.', icon: 'mail' },
    { id: 'grammar-explorer', name: 'Gramer Kaşifi', desc: 'Yazma Rehberi’nde 5 dersi tamamla.', icon: 'book' },
    { id: 'vocab-builder', name: 'Kelime Ustası', desc: 'Kelime defterine 30 kelime ekle.', icon: 'cards' },
    { id: 'streak-7', name: '7 Günlük Seri', desc: '7 gün üst üste çalış.', icon: 'flame' },
    { id: 'words-1000', name: '1000 Kelime', desc: 'Kaydedilmiş yazılarında toplam 1000 kelimeye ulaş.', icon: 'stack' },
    { id: 'error-reducer', name: 'Hata Avcısı', desc: 'Son 3 analizdeki hata yoğunluğunu ilk 3 analize göre %40 azalt (en az 6 analiz).', icon: 'target' },
    { id: 'writing-champion', name: 'Yazı Şampiyonu', desc: 'En az 150 kelimelik bir essay’de 85+ puan al.', icon: 'trophy' }
  ];

  function day(key) {
    const g = S.get('game');
    key = key || S.today();
    return g.days[key] || { xp: 0, words: 0, seconds: 0, saves: 0, reviews: 0, lessons: 0 };
  }
  function bumpDay(field, amount) {
    S.update('game', g => {
      const k = S.today();
      const d = g.days[k] = g.days[k] || { xp: 0, words: 0, seconds: 0, saves: 0, reviews: 0, lessons: 0 };
      d[field] = (d[field] || 0) + amount;
    });
  }
  function dayCatXp(cat) {
    const g = S.get('game'), t = S.today();
    return Object.keys(g.events).reduce((s, k) => { const e = g.events[k]; return s + (e.day === t && e.cat === cat ? e.xp : 0); }, 0);
  }
  /* Award XP once per unique key. Returns the XP actually given (0 if already awarded or capped). */
  function award(key, xp, label, cat) {
    const g = S.get('game');
    if (g.events[key]) return 0;
    if (cat && DAILY_CAPS[cat]) {
      const left = DAILY_CAPS[cat] - dayCatXp(cat);
      if (left <= 0) return 0;
      xp = Math.min(xp, left);
    }
    const t = S.today();
    S.update('game', gg => {
      gg.xp += xp;
      gg.events[key] = { xp: xp, at: S.nowIso(), day: t, label: label, cat: cat || 'other' };
      const d = gg.days[t] = gg.days[t] || { xp: 0, words: 0, seconds: 0, saves: 0, reviews: 0, lessons: 0 };
      d.xp += xp;
    });
    notify({ type: 'xp', xp: xp, label: label });
    checkDailyGoal();
    checkBadges();
    return xp;
  }
  function levelInfo(xp) {
    // level n needs 100 * n * (n + 1) / 2 XP in total
    let lvl = 1;
    while (100 * lvl * (lvl + 1) / 2 <= xp) lvl++;
    const prev = 100 * (lvl - 1) * lvl / 2, next = 100 * lvl * (lvl + 1) / 2;
    return { level: lvl, xp: xp, into: xp - prev, need: next - prev, pct: Math.round(100 * (xp - prev) / (next - prev)) };
  }
  function activeDays() {
    const g = S.get('game');
    return Object.keys(g.days).filter(k => { const d = g.days[k]; return d.xp > 0 || d.words >= 20 || d.saves > 0 || d.reviews > 0 || d.lessons > 0; });
  }
  function streak() {
    const set = new Set(activeDays());
    const t = S.today();
    let cur = 0;
    let k = set.has(t) ? t : S.addDays(t, -1);
    while (set.has(k)) { cur++; k = S.addDays(k, -1); }
    const sorted = Array.from(set).sort();
    let max = 0, run = 0, prev = null;
    sorted.forEach(d => { run = prev && S.daysBetween(prev, d) === 1 ? run + 1 : 1; max = Math.max(max, run); prev = d; });
    return { current: cur, max: max, activeToday: set.has(t), totalDays: set.size };
  }
  function checkDailyGoal() {
    const st = S.get('settings');
    const d = day();
    if (d.words >= st.dailyWords && !S.get('game').events['daily-goal:' + S.today()]) award('daily-goal:' + S.today(), 10, 'Günlük kelime hedefi', 'goal');
  }
  function checkBadges() {
    const g = S.get('game');
    const earned = [];
    const give = id => { if (!g.badges[id]) { earned.push(id); } };
    const ws = S.get('writings');
    if (ws.some(w => w.kind === 'essay' || (w.kind === 'exam' && w.examType === 'essay'))) give('first-essay');
    if (ws.some(w => w.kind === 'email' || (w.kind === 'exam' && w.examType === 'email'))) give('first-email');
    const les = S.get('lessons');
    if (Object.keys(les).filter(k => les[k].status === 'completed').length >= 5) give('grammar-explorer');
    if (Object.keys(S.get('vocab').words).length >= 30) give('vocab-builder');
    if (streak().max >= 7) give('streak-7');
    if (docs.totalWords() >= 1000) give('words-1000');
    const list = docsByDate().filter(d => d.words >= 40);
    if (list.length >= 6) {
      const dens = d => d.issues.filter(i => i.sev === 'error').length * 100 / d.words;
      const a = list.slice(0, 3).reduce((s, d) => s + dens(d), 0) / 3;
      const b = list.slice(-3).reduce((s, d) => s + dens(d), 0) / 3;
      if (a > 0 && b <= a * 0.6) give('error-reducer');
    }
    if (ws.some(w => (w.kind === 'essay' || w.examType === 'essay' || w.examType === 'advanced') && w.words >= 150 && w.score >= 85)) give('writing-champion');
    if (earned.length) {
      S.update('game', gg => { earned.forEach(id => { gg.badges[id] = S.nowIso(); }); });
      earned.forEach(id => notify({ type: 'badge', badge: BADGES.find(b => b.id === id) }));
    }
    return earned;
  }

  /* XP for a saved writing, with anti-farming rules */
  function awardWriting(rec, isNew, analysis) {
    const minWords = { essay: 100, email: 40, paragraph: 40, exam: 30, challenge: 40 }[rec.kind] || 40;
    const gained = [];
    if (rec.words < minWords) return { xp: 0, reason: 'XP için en az ' + minWords + ' kelime gerekir.' };
    if (docs.duplicateTextExists(rec.text, rec.id)) return { xp: 0, reason: 'Aynı metin daha önce kaydedildiği için XP verilmedi.' };
    const g = S.get('game');
    if (!g.events['first-writing']) gained.push(award('first-writing', 20, 'İlk yazı', 'writing'));
    const map = { essay: ['essay:', 30, 'Essay kaydı'], email: ['email:', 20, 'E-posta kaydı'], paragraph: ['para:', 10, 'Paragraf kaydı'], challenge: ['para:', 10, 'Görev kaydı'], exam: ['exam:', 25, 'Sınav tamamlandı'] };
    const m = map[rec.kind];
    if (m) gained.push(award(m[0] + rec.id, m[1], m[2], 'writing'));
    if (analysis && analysis.overall >= 80) gained.push(award('score80:' + rec.id, 15, '80+ puan', 'writing'));
    const total = gained.reduce((a, b) => a + b, 0);
    return { xp: total, reason: total ? '' : (isNew ? 'Günlük yazma XP sınırına ulaşıldı.' : 'Bu yazı için XP daha önce verildi.') };
  }

  /* ───────────────────────── Daily activity ───────────────────────── */
  function addWords(n) { if (n > 0) { bumpDay('words', Math.min(n, 400)); checkDailyGoal(); } }
  function addSeconds(n) { if (n > 0) bumpDay('seconds', n); }
  function markActivity(field) { bumpDay(field, 1); }

  function weeklyReport() {
    const t = S.today();
    const g = S.get('game');
    const range = (from, to) => { const out = []; for (let i = from; i <= to; i++) out.push(S.addDays(t, -i)); return out; };
    const sum = (days, f) => days.reduce((s, d) => s + ((g.days[d] || {})[f] || 0), 0);
    const thisW = range(0, 6), prevW = range(7, 13);
    const ws = S.get('writings');
    const inRange = (iso, days) => days.indexOf(S.dateKey(new Date(iso))) >= 0;
    const wThis = ws.filter(w => inRange(w.createdAt, thisW)), wPrev = ws.filter(w => inRange(w.createdAt, prevW));
    const avg = l => { const s = l.filter(w => typeof w.score === 'number'); return s.length ? Math.round(s.reduce((a, w) => a + w.score, 0) / s.length) : null; };
    const errDocs = docsByDate().filter(d => inRange(d.at, thisW));
    const errMap = {};
    errDocs.forEach(d => d.issues.forEach(i => { if (i.sev === 'error') errMap[i.ruleId] = (errMap[i.ruleId] || 0) + 1; }));
    const topErrors = Object.keys(errMap).sort((a, b) => errMap[b] - errMap[a]).slice(0, 3).map(id => ({ ruleId: id, count: errMap[id], title: (EWP.grammar.info(id) || { title: id }).title }));
    return {
      days: thisW.slice().reverse().map(d => ({ date: d, words: (g.days[d] || {}).words || 0, xp: (g.days[d] || {}).xp || 0, seconds: (g.days[d] || {}).seconds || 0 })),
      words: sum(thisW, 'words'), wordsPrev: sum(prevW, 'words'),
      minutes: Math.round(sum(thisW, 'seconds') / 60), minutesPrev: Math.round(sum(prevW, 'seconds') / 60),
      xp: sum(thisW, 'xp'), xpPrev: sum(prevW, 'xp'),
      writings: wThis.length, writingsPrev: wPrev.length,
      avgScore: avg(wThis), avgScorePrev: avg(wPrev),
      reviews: sum(thisW, 'reviews'), lessons: sum(thisW, 'lessons'),
      topErrors: topErrors, activeDays: thisW.filter(d => activeDays().indexOf(d) >= 0).length
    };
  }

  /* skill progress over the analysed, saved writings (oldest → newest) */
  const SKILLS = [
    ['grammar', 'Grammar'], ['vocabulary', 'Vocabulary'], ['coherence', 'Coherence'], ['cohesion', 'Cohesion'],
    ['organization', 'Organization'], ['sentenceStructure', 'Sentence Structure'], ['fluency', 'Writing Fluency']
  ];
  function skillHistory(limit) {
    return S.get('writings').filter(w => w.skills).slice().sort((a, b) => a.updatedAt < b.updatedAt ? -1 : 1).slice(-(limit || 12))
      .map(w => ({ id: w.id, title: w.title, at: w.updatedAt, skills: w.skills, score: w.score }));
  }

  /* ───────────────────────── Daily challenge ───────────────────────── */
  function challenge() {
    const t = S.today();
    let h = 0; for (let i = 0; i < t.length; i++) h = (h * 33 + t.charCodeAt(i)) >>> 0;
    const c = D.challenges[h % D.challenges.length];
    const meta = S.get('meta');
    return Object.assign({ date: t, done: !!(meta.challenges && meta.challenges[t]), xp: 15 }, c);
  }
  function completeChallenge(writingId, words) {
    const c = challenge();
    if (c.done) return 0;
    if (words < c.words[0] * 0.8) return -1;
    S.update('meta', m => { m.challenges = m.challenges || {}; m.challenges[c.date] = writingId; });
    return award('challenge:' + c.date, 15, 'Günün görevi', 'challenge');
  }

  /* ───────────────────────── Lessons ───────────────────────── */
  function lessonState(id) { return S.get('lessons')[id] || { status: 'new' }; }
  function startLesson(id) {
    if (lessonState(id).status !== 'new') return;
    S.update('lessons', l => { l[id] = { status: 'started', at: S.nowIso(), best: 0 }; });
  }
  function finishQuiz(id, correct, total) {
    const prev = lessonState(id);
    const passed = correct >= Math.ceil(total * 2 / 3);
    S.update('lessons', l => {
      l[id] = { status: passed || prev.status === 'completed' ? 'completed' : 'started', at: S.nowIso(), best: Math.max(prev.best || 0, correct), total: total };
    });
    markActivity('lessons');
    let xp = 0;
    if (passed) xp = award('lesson:' + id, 10, 'Ders tamamlandı', 'lesson');
    checkBadges();
    return { passed: passed, xp: xp };
  }

  EWP.learn = {
    docs: docs, recordAnalysis: recordAnalysis, errorStats: errorStats, recurring: recurring, setResolved: setResolved,
    errorQuiz: errorQuiz, recordQuiz: recordQuiz, docsByDate: docsByDate,
    BADGES: BADGES, award: award, awardWriting: awardWriting, levelInfo: levelInfo, streak: streak, checkBadges: checkBadges,
    day: day, addWords: addWords, addSeconds: addSeconds, markActivity: markActivity, weeklyReport: weeklyReport,
    SKILLS: SKILLS, skillHistory: skillHistory, challenge: challenge, completeChallenge: completeChallenge,
    lessonState: lessonState, startLesson: startLesson, finishQuiz: finishQuiz,
    on: fn => listeners.push(fn), shuffle: shuffle
  };
})();
