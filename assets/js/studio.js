/* ==========================================================================
   studio.js — shared studio helpers (drafts, restore banner, saving, fixes)
   and the Essay Studio view.
   ========================================================================== */
(function () {
  'use strict';
  const D = EWP.data, S = EWP.store, U = EWP.ui, L = EWP.learn;
  const { esc, icon } = U;
  EWP.views = EWP.views || {};

  /* ───────────────────────── Drafts ───────────────────────── */
  const decided = {}; // per page load: has the user decided about a draft from an earlier session?
  const drafts = {
    get: kind => S.get('drafts')[kind] || null,
    set: (kind, data) => S.update('drafts', d => { d[kind] = Object.assign({}, d[kind] || {}, data, { updatedAt: S.nowIso() }); }),
    clear: kind => S.update('drafts', d => { delete d[kind]; }),
    all: () => S.get('drafts')
  };
  const KIND_TITLE = { essay: 'Essay Studio', email: 'Email & Note Studio', paragraph: 'Paragraph Lab' };

  /* Move a draft into the archive (used before discarding so nothing is lost silently) */
  function archiveDraft(kind, d) {
    if (!d || !d.text || !d.text.trim()) return null;
    const rec = {
      id: d.docId || S.uid('w'), kind: d.kindOverride || kind, title: d.title || 'Taslak', draft: true,
      topicId: d.topicId || null, prompt: d.prompt || '', essayType: d.essayType || null, level: d.level || S.get('settings').level,
      text: d.text, words: U.countWords(d.text), fields: d.fields || null, tone: d.tone || null, plan: d.plan || null
    };
    const ex = L.docs.get(rec.id);
    if (ex && ex.text === rec.text) return ex; // already archived with the same text
    if (ex) { rec.draft = ex.draft; rec.score = ex.score; }
    const r = L.docs.save(rec);
    return r && r.record;
  }

  /* Renders the restore banner. Returns true if a decision is pending. */
  function restoreBanner(box, kind, opts) {
    const d = drafts.get(kind);
    if (!d || !d.text || !d.text.trim() || decided[kind]) { decided[kind] = true; return false; }
    box.innerHTML = '<div class="notice info" role="region" aria-label="Taslak bulundu">' + icon('history') +
      '<div class="grow"><b>Kaydedilmemiş bir taslağın var.</b><div class="small">' + esc(d.title || 'Taslak') + ' · ' + U.countWords(d.text) + ' kelime · son değişiklik ' + U.fmtDate(d.updatedAt, true) + '</div>' +
      '<div class="small muted">Yeni bir şey yazmaya başlarsan bu taslak otomatik olarak arşive taşınır; hiçbir metin silinmez.</div></div>' +
      '<div class="row"><button class="btn btn-primary btn-sm" data-r="restore">Taslağı geri yükle</button><button class="btn btn-sm" data-r="archive">Arşive taşı, yeni başla</button><button class="btn btn-sm btn-danger" data-r="delete">Sil</button></div></div>';
    box.addEventListener('click', async e => {
      const b = e.target.closest('[data-r]'); if (!b) return;
      if (b.dataset.r === 'restore') { decided[kind] = true; box.innerHTML = ''; opts.onRestore(d); U.toast('Taslak geri yüklendi.', 'good'); }
      else if (b.dataset.r === 'archive') { decided[kind] = true; archiveDraft(kind, d); drafts.clear(kind); box.innerHTML = ''; U.toast('Taslak “Arşivim” bölümüne taşındı.', 'good'); opts.onDiscard && opts.onDiscard(); }
      else if (b.dataset.r === 'delete') {
        const ok = await U.confirm({ title: 'Taslak silinsin mi?', message: 'Bu taslak (' + U.countWords(d.text) + ' kelime) kalıcı olarak silinecek. Bu işlem geri alınamaz.', confirmLabel: 'Taslağı sil', danger: true });
        if (ok) { decided[kind] = true; drafts.clear(kind); box.innerHTML = ''; U.toast('Taslak silindi.'); opts.onDiscard && opts.onDiscard(); }
      }
    });
    return true;
  }
  /* call when the user starts typing while a restore decision is pending */
  function autoArchivePending(kind, box) {
    if (decided[kind]) return;
    decided[kind] = true;
    const d = drafts.get(kind);
    if (d && d.text && d.text.trim()) { archiveDraft(kind, d); drafts.clear(kind); U.toast('Önceki taslağın arşive taşındı (Arşivim → Taslak).', 'good'); }
    if (box) box.innerHTML = '';
  }

  /* ───────────────────────── Saving ───────────────────────── */
  function saveWriting(rec, analysis) {
    const r = L.docs.save(rec);
    if (!r) { U.toast('Kaydedilemedi. Depolama alanı dolu olabilir; Ayarlar → Veri Yönetimi bölümünden yedek alıp eski kayıtları temizleyebilirsin.', 'bad'); return null; }
    if (analysis) L.recordAnalysis(rec.id, { title: rec.title, kind: rec.kind }, analysis);
    L.markActivity('saves');
    const x = L.awardWriting(r.record, r.isNew, analysis);
    const settings = S.get('settings');
    U.toast((r.isNew ? 'Arşive kaydedildi.' : 'Güncellendi (önceki sürüm geçmişe eklendi).') + (x.xp ? ' +' + x.xp + ' XP' : (x.reason && settings.notify.xp ? ' ' + x.reason : '')), 'good', {
      action: { label: 'Arşivi aç', fn: () => { location.hash = '#/archive'; } }
    });
    L.checkBadges();
    return r.record;
  }
  function recordFrom(a) {
    if (!a) return {};
    return {
      score: a.overall, cefr: a.cefr.label, skills: a.skills, criteria: a.criteria.map(c => ({ key: c.key, name: c.name, score: c.score })),
      issueCounts: a.issueCounts, words: a.stats.words, topIssues: a.issues.filter(i => i.sev !== 'style').slice(0, 12).map(i => ({ ruleId: i.ruleId, title: i.title, text: i.text, fix: i.fix, sev: i.sev }))
    };
  }

  /* Apply a suggested fix in the editor and re-run the analysis */
  function applyFix(ed, issue, docId, rerun) {
    const text = ed.get();
    let start = issue.start;
    if (text.slice(start, issue.end) !== issue.text) {
      start = text.indexOf(issue.text);
      if (start < 0) { U.toast('Bu ifade metinde artık bulunamadı. Metni değiştirdiysen analizi yeniden çalıştır.', 'warn'); return; }
    }
    ed.replaceRange(start, start + issue.text.length, issue.fix);
    const xp = L.award('fix:' + docId + ':' + issue.ruleId, 5, 'Hata düzeltme', 'fix');
    U.toast('Düzeltme uygulandı' + (xp ? ' · +' + xp + ' XP' : '') + '. Geri almak için Ctrl+Z.', 'good');
    if (rerun) rerun('errors');
  }

  function levelSeg(level, attr) {
    return '<div class="seg" role="group" aria-label="Seviye">' + ['B1', 'B2', 'C1'].map(l => '<button ' + attr + '="' + l + '" aria-pressed="' + (l === level) + '">' + l + '</button>').join('') + '</div>';
  }
  function vocabForText(text, level) {
    const order = { B1: 1, B2: 2, C1: 3 };
    const lower = ' ' + String(text).toLowerCase() + ' ';
    return EWP.vocab.all().filter(w => !w.custom && order[w.level] <= order[level] + (level === 'C1' ? 0 : 1) && new RegExp('[^a-z]' + w.word.toLowerCase().replace(/[-]/g, '.') + '(s|es|ed|d|ing)?[^a-z]').test(lower)).slice(0, 18);
  }
  function wordChips(list) {
    if (!list.length) return '<p class="muted small">Bu seviye için öneri bulunamadı.</p>';
    return list.map(w => '<button class="word-chip" data-insert="' + esc(w.word) + '" title="' + esc(w.tr + ' — ' + w.example) + '">' + esc(w.word) + ' <span class="pill lvl-' + w.level + '" style="font-size:10.5px;padding:0 6px">' + w.level + '</span></button>').join('');
  }
  function phraseList(level, cats, limit) {
    const order = { B1: 1, B2: 2, C1: 3 };
    let list = D.phrasesRaw.filter(p => order[p[2]] <= order[level] && (!cats || cats.indexOf(p[3]) >= 0));
    list = list.sort((a, b) => order[b[2]] - order[a[2]]).slice(0, limit || 24);
    return list.map(p => '<div class="phrase-item"><div class="grow"><div class="p">' + esc(p[0]) + ' <span class="pill lvl-' + p[2] + '" style="font-size:10.5px">' + p[2] + '</span></div><div class="small muted">' + esc(p[1]) + ' · ' + esc(p[4]) + '</div></div><button class="btn btn-sm" data-insert="' + esc(p[0]) + '" aria-label="' + esc(p[0]) + ' ifadesini ekle">' + icon('plus') + 'Ekle</button></div>').join('');
  }

  /* ───────────────────────── ESSAY STUDIO ───────────────────────── */
  const PLAN_FIELDS = [
    ['thesis', 'Ana görüş (Thesis)', 'Tek cümlede ana fikrin / görüşün'],
    ['hook', 'Giriş fikri (Hook & context)', 'Konuyu nasıl tanıtacaksın?'],
    ['body1', 'Gelişme 1 — ana fikir', 'Topic sentence'],
    ['ex1', 'Gelişme 1 — destek ve örnek', 'Neden? Somut örnek?'],
    ['body2', 'Gelişme 2 — ana fikir', 'Topic sentence'],
    ['ex2', 'Gelişme 2 — destek ve örnek', 'Neden? Somut örnek?'],
    ['counter', 'Karşı görüş ve cevabın', 'Diğer taraf ne düşünüyor? Neden ikna edici değil?'],
    ['conclusion', 'Sonuç', 'Görüşünü farklı kelimelerle özetle']
  ];
  function topicTarget(topic, level) { return (topic.words && topic.words[level]) || D.levels[level].words; }
  function topicMinutes(topic, level) { return (topic.minutes && topic.minutes[level]) || D.levels[level].minutes; }

  EWP.views.essay = {
    title: 'Essay Studio',
    render(root, params) {
      const settings = S.get('settings');
      const st = { level: settings.level, topic: null, docId: S.uid('w'), editingId: null, plan: {}, lastSaved: '', analysis: null, analysedText: null, sampleLevel: null };
      const d0 = drafts.get('essay');
      const pickTopic = id => D.topics.find(t => t.id === id);
      st.topic = (params.topic && pickTopic(params.topic)) || D.topics.find(t => t.demo) || D.topics[0];
      if (!params.topic && settings.essayType && settings.essayType !== 'opinion') st.topic = D.topics.find(t => t.type === settings.essayType) || st.topic;
      let pending = false;

      root.innerHTML =
        '<div class="page-intro"><div><h1>Essay Studio</h1><p>Konu seç, seviyeni belirle, planla ve yaz. Analiz kural tabanlıdır ve her puanın nedenini açıklar.</p></div>' +
        '<div class="row"><span class="label">Seviye</span><span data-levelseg></span><span data-timer></span></div></div>' +
        '<div data-restore style="margin-bottom:14px"></div>' +
        '<div class="studio"><div class="stack" style="min-width:0">' +
        '<div class="card topic-card" data-topic></div>' +
        '<div class="card" style="padding-top:8px" data-work></div>' +
        '<div data-analysis></div></div>' +
        '<aside class="card side-panel" data-side aria-label="Yardımcı panel"></aside></div>';
      const $ = s => root.querySelector(s);
      const tm = U.timer($('[data-timer]'), { minutes: topicMinutes(st.topic, st.level) });

      const T = U.tabsHtml([['write', icon('pen') + ' Yaz'], ['plan', 'Plan'], ['guide', 'Paragraf Rehberi'], ['sample', 'Örnek Essay']], 'write');
      $('[data-work]').innerHTML = T.bar +
        T.panel('write', '<div data-editor></div><div class="action-bar"><button class="btn btn-primary" data-act="analyze">' + icon('chart') + 'Analiz Et</button><button class="btn" data-act="save">' + icon('save') + 'Kaydet</button><button class="btn" data-act="improve">' + icon('wand') + 'Before & After</button><span class="grow"></span><button class="btn btn-ghost" data-act="new">' + icon('plus') + 'Yeni yazı</button></div><div data-feedback style="margin-top:10px"></div>') +
        T.panel('plan', '<p class="small muted">Planlama isteğe bağlıdır ama yazını çok daha düzenli yapar. Plan, taslağınla birlikte otomatik kaydedilir.</p><div class="planner">' +
          PLAN_FIELDS.map(f => '<div class="field"><label for="pl-' + f[0] + '">' + f[1] + '</label><textarea class="textarea" id="pl-' + f[0] + '" data-plan="' + f[0] + '" placeholder="' + esc(f[2]) + '"></textarea></div>').join('') + '</div>') +
        T.panel('guide', '<div data-guide></div>') +
        T.panel('sample', '<div data-sample></div>');
      const workTabs = U.tabs($('[data-work]'), name => { if (name === 'sample') renderSample(); });

      const fullText = () => ed.get();
      const ed = U.editor($('[data-editor]'), {
        label: 'Essay metni', placeholder: 'Essay’ini buraya yaz. Paragraflar arasında boş bir satır bırak.',
        target: topicTarget(st.topic, st.level), onSave: () => save(),
        fileName: () => st.topic.title, getFullText: fullText,
        onChange: (v, programmatic) => {
          if (pending && !programmatic) { pending = false; autoArchivePending('essay', $('[data-restore]')); }
          autosave(); liveFeedback();
        }
      });
      const autosave = U.debounce(() => {
        if (S.get('settings').editor.autosave === false) { ed.setSaveState('Otomatik kayıt kapalı'); return; }
        const ok = drafts.set('essay', { docId: st.docId, editingId: st.editingId, text: ed.get(), topicId: st.topic.id, title: st.topic.title, prompt: st.topic.q, essayType: st.topic.type, level: st.level, plan: st.plan, caret: ed.textarea.selectionStart });
        ed.setSaveState(ok ? 'Taslak kaydedildi · ' + new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }) : 'Taslak kaydedilemedi!');
      }, 800);
      const liveFeedback = U.debounce(() => {
        const c = ed.counts(), tgt = topicTarget(st.topic, st.level);
        const fb = $('[data-feedback]');
        if (!c.words) { fb.innerHTML = ''; return; }
        const msgs = [];
        if (c.words >= 40 && c.paragraphs < 2) msgs.push('Metni paragraflara böl: giriş, gelişme ve sonuç için boş satır bırak.');
        if (c.words > tgt[1] * 1.15) msgs.push('Hedef kelime sayısını aştın; gereksiz tekrarları kısaltmayı düşün.');
        if (c.words >= tgt[0] && c.paragraphs >= 3) msgs.push('Hedefe ulaştın. “Analiz Et” ile ayrıntılı geri bildirim al.');
        fb.innerHTML = msgs.length ? '<div class="notice ' + (c.words >= tgt[0] && c.paragraphs >= 3 ? 'good' : 'info') + '">' + icon('lightbulb') + '<div>' + msgs.map(esc).join('<br>') + '</div></div>' : '';
      }, 500);

      function restore(d) {
        st.docId = d.docId || st.docId; st.editingId = d.editingId || null;
        if (d.topicId && pickTopic(d.topicId)) st.topic = pickTopic(d.topicId);
        if (d.level) st.level = d.level;
        st.plan = d.plan || {};
        const ex = st.editingId ? L.docs.get(st.editingId) : L.docs.get(st.docId);
        st.lastSaved = ex ? ex.text : '';
        ed.set(d.text || '');
        if (d.caret !== undefined) ed.caret = d.caret;
        refreshAll();
      }
      pending = restoreBanner($('[data-restore]'), 'essay', { onRestore: restore, onDiscard: () => { pending = false; } });
      if (!pending && d0 && d0.text !== undefined && (!params.topic || d0.topicId === params.topic)) restore(d0);
      else if (!pending && d0 && params.topic && d0.topicId !== params.topic && d0.text && d0.text.trim()) {
        // the user opened a different topic from a link: keep the old draft safely in the archive
        archiveDraft('essay', d0); drafts.clear('essay');
        U.toast('Önceki essay taslağın arşive taşındı.', 'good');
      }

      // planner binding
      root.querySelectorAll('[data-plan]').forEach(t => {
        t.value = st.plan[t.dataset.plan] || '';
        t.addEventListener('input', () => { st.plan[t.dataset.plan] = t.value; if (pending) { pending = false; autoArchivePending('essay', $('[data-restore]')); } autosave(); });
      });

      function renderLevelSeg() {
        $('[data-levelseg]').innerHTML = levelSeg(st.level, 'data-level');
      }
      function renderTopic() {
        const t = st.topic, type = D.essayTypes.find(x => x.id === t.type), tgt = topicTarget(t, st.level);
        $('[data-topic]').innerHTML =
          '<div class="row between"><div class="row"><span class="pill primary">' + esc(type.name) + '</span><span class="pill lvl-' + t.diff + '">Konu zorluğu: ' + t.diff + '</span>' + (t.demo ? '<span class="pill warn">Demo görev</span>' : '') + '</div>' +
          '<button class="btn btn-sm" data-act="topics">' + icon('list') + 'Konu değiştir</button></div>' +
          '<h2>' + esc(t.title) + '</h2><p class="topic-q">' + esc(t.q) + '</p><p class="topic-tr">' + esc(t.tr) + '</p>' +
          '<div class="kv"><span>Hedef: <b>' + tgt[0] + '–' + tgt[1] + ' kelime</b></span><span>Önerilen süre: <b>' + topicMinutes(t, st.level) + ' dk</b></span><span>Seçili seviye: <b>' + st.level + '</b></span><span>Hedef seviye: <b>' + esc(settings.targetLevel) + '</b></span></div>' +
          '<div class="meta-row">' + t.skills.map(s => '<span class="pill">' + esc(s) + '</span>').join('') + '</div>' +
          '<details style="margin-top:10px"><summary class="small" style="cursor:pointer;font-weight:600">Bu konu için strateji notu</summary><p class="small" style="margin-top:6px">' + esc(t.note) + '</p><p class="small"><b>' + esc(type.name) + ' planı:</b> ' + type.plan.map(esc).join(' → ') + '</p></details>';
      }
      function renderGuide() {
        const type = D.essayTypes.find(x => x.id === st.topic.type);
        $('[data-guide]').innerHTML = '<p class="small">' + esc(type.tr) + ': ' + esc(type.desc) + '</p><div class="grid grid-2">' +
          Object.keys(D.paragraphGuide).map(k => '<div class="crit-card"><h4>' + esc(k) + '</h4><ul class="bullets small">' + D.paragraphGuide[k].map(x => '<li>' + esc(x) + '</li>').join('') + '</ul></div>').join('') + '</div>' +
          '<h3 style="margin-top:16px">' + esc(type.name) + ' yapısı</h3><ol class="small">' + type.plan.map(x => '<li>' + esc(x) + '</li>').join('') + '</ol>' +
          '<h3>' + st.level + ' seviyesinde başarı kriterleri</h3><ul class="bullets small">' + D.levels[st.level].criteria.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>';
      }
      let sampleShown = false;
      function renderSample() {
        const lvl = st.sampleLevel || st.level;
        const box = $('[data-sample]');
        const text = st.topic.samples[lvl];
        const head = '<div class="row between" style="margin-bottom:10px"><div class="row"><span class="label">Örnek seviyesi</span>' + levelSeg(lvl, 'data-slevel') + '</div>' +
          (sampleShown ? '<button class="btn btn-sm" data-act="copy-sample">' + icon('copy') + 'Örneği kopyala</button>' : '') + '</div>';
        if (!sampleShown) {
          box.innerHTML = head + '<div class="reveal-box"><p>Önce kendi essay’ini yazmayı dene; sonra örnekle karşılaştır. Örnek metin editördeki yazının yerine <b>asla</b> geçmez.</p><button class="btn btn-primary" data-act="reveal">' + icon('eye') + 'Örnek essay’i göster</button></div>';
          return;
        }
        const a = EWP.analyzer.analyze(text, { type: 'essay', level: lvl, essayType: st.topic.type, topic: st.topic });
        const ps = text.split(/\n\s*\n/).map(p => p.trim()).filter(Boolean);
        const role = i => i === 0 ? 'Giriş' : i === ps.length - 1 ? 'Sonuç' : (st.topic.type !== 'discussion' && i === ps.length - 2 && /\b(some people|others|critics|admittedly|although|however|of course|it is true|opponents)\b/i.test(ps[i].slice(0, 120)) ? 'Karşı görüş' : 'Gelişme ' + i);
        const ex = a.sentences.examples;
        const structs = [['relative', 'Relative clause'], ['passive', 'Passive voice'], ['conditional', 'Conditional'], ['concessive', 'Contrast / concession'], ['complex', 'Complex sentence']].filter(k => ex[k[0]]);
        box.innerHTML = head +
          '<div class="row" style="margin-bottom:10px"><span class="pill lvl-' + lvl + '">' + lvl + ' örneği</span><span class="pill">' + a.stats.words + ' kelime</span><span class="pill">' + ps.length + ' paragraf</span><span class="pill">' + a.stats.sentences + ' cümle</span></div>' +
          '<div class="sample-text">' + U.paras(text) + '</div>' +
          '<div class="grid grid-2" style="margin-top:14px">' +
          '<div class="crit-card"><h4>Yapı</h4><ol class="small" style="padding-left:18px;margin:0">' + ps.map((p, i) => '<li><b>' + role(i) + ':</b> ' + esc(EWP.analyzer.splitSentences(p)[0] ? EWP.analyzer.splitSentences(p)[0].text : p.slice(0, 80)) + '</li>').join('') + '</ol></div>' +
          '<div class="crit-card"><h4>Kullanılan bağlaçlar</h4><div class="small">' + (a.cohesion.list.length ? a.cohesion.list.map(c => '<span class="word-chip" style="cursor:default">' + esc(c.c) + '</span>').join('') : '—') + '</div>' +
          '<h4 style="margin-top:10px">Akademik / gelişmiş kelimeler</h4><div class="small">' + (a.vocab.advancedWords.length ? a.vocab.advancedWords.slice(0, 14).map(w => '<span class="word-chip" style="cursor:default">' + esc(w) + '</span>').join('') : '—') + '</div></div></div>' +
          '<div class="crit-card" style="margin-top:12px"><h4>Önemli yapılar</h4>' + (structs.length ? '<ul class="bullets small">' + structs.map(s => '<li><b>' + s[1] + ':</b> <i>' + esc(ex[s[0]]) + '</i></li>').join('') + '</ul>' : '<p class="small muted">Bu seviyede çoğunlukla basit ve bileşik cümleler kullanılmıştır.</p>') + '</div>' +
          '<div class="notice info" style="margin-top:12px">' + icon('info') + '<div><b>Türkçe açıklama:</b> Bu ' + lvl + ' örneği ' + ps.length + ' paragraftan ve ' + a.stats.words + ' kelimeden oluşur. İlk paragraf konuyu tanıtıp ana görüşü belirtir; gelişme paragrafları birer ana fikir, açıklama ve örnek içerir; son paragraf görüşü farklı kelimelerle özetler. ' +
          'Ortalama cümle uzunluğu ' + a.stats.avgSentence + ' kelime; ' + a.cohesion.used.length + ' farklı bağlaç kategorisi kullanılmıştır. ' + esc(lvl === 'B1' ? 'Cümleler kısa ve nettir; temel bağlaçlar (because, so, however) fikirleri bağlar.' : lvl === 'B2' ? 'Yan cümleler, akademik kelimeler ve karşı görüş, metni B2 seviyesine taşır.' : 'Nüanslı ifadeler (hedging), edilgen yapılar ve sofistike bağlaçlar metne C1 akademik tonunu verir.') + ' ' + esc(st.topic.note) + '</div></div>';
      }
      function renderSide() {
        const lvl = st.level;
        const S2 = U.tabsHtml([['words', 'Kelimeler'], ['phrases', 'Kalıplar'], ['criteria', 'Kriterler']], 'words');
        const vocab = vocabForText(Object.values(st.topic.samples).join(' '), lvl);
        $('[data-side]').innerHTML = S2.bar +
          S2.panel('words', '<p class="small muted">Bu konu ve <b>' + lvl + '</b> seviyesi için önerilen kelimeler. Tıklayınca imleç konumuna eklenir.</p>' + wordChips(vocab) +
            '<h4 style="margin-top:14px">Cümle başlangıçları (' + lvl + ')</h4>' + D.starters[lvl].map(s => '<button class="word-chip" data-insert="' + esc(s.replace(/…/g, '').trim()) + '">' + esc(s) + '</button>').join('')) +
          S2.panel('phrases', '<p class="small muted">' + lvl + ' seviyesine uygun bağlaç ve kalıplar.</p>' + phraseList(lvl, ['opinion', 'addition', 'contrast', 'reason', 'example', 'result', 'conclusion'], 30) + '<a class="btn btn-sm" style="margin-top:8px" href="#/phrases">Tüm ifade kütüphanesi</a>') +
          S2.panel('criteria', '<h4>' + esc(D.levels[lvl].name) + '</h4><p class="small">' + esc(D.levels[lvl].desc) + '</p><ul class="bullets small">' + D.levels[lvl].criteria.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>' +
            '<h4 style="margin-top:12px">Puanlama ağırlıkları (Essay)</h4><ul class="list small"><li>Görev Başarısı %20</li><li>Organizasyon %20</li><li>Kelime Bilgisi %20</li><li>Gramer Doğruluğu %25</li><li>Bağlaçlar ve Akıcılık %15</li></ul>' +
            '<p class="small muted">Kelime ve cümle beklentileri seçili seviyeye göre ayarlanır: ' + lvl + ' için ortalama cümle ≈ ' + D.levels[lvl].expect.avgSentence + ' kelime, gelişmiş kelime oranı ≈ %' + Math.round(D.levels[lvl].expect.advRatio * 100) + '.</p>');
        U.tabs($('[data-side]'));
      }
      function refreshAll() {
        renderLevelSeg(); renderTopic(); renderGuide(); renderSide();
        ed.setTarget(topicTarget(st.topic, st.level));
        root.querySelectorAll('[data-plan]').forEach(t => { t.value = st.plan[t.dataset.plan] || ''; });
        if (!$('[data-sample]').closest('[role="tabpanel"]').hidden) renderSample();
      }
      refreshAll();

      async function chooseTopic() {
        let type = st.topic.type;
        const bodyFor = () => '<div class="seg" role="group" aria-label="Essay türü" style="margin-bottom:12px">' + D.essayTypes.map(t => '<button data-type="' + t.id + '" aria-pressed="' + (t.id === type) + '">' + esc(t.name.replace(' Essay', '')) + '</button>').join('') + '</div>' +
          '<p class="small muted">' + esc(D.essayTypes.find(t => t.id === type).desc) + '</p><div class="grid grid-2">' +
          D.topics.filter(t => t.type === type).map(t => '<button class="lesson-card" data-pick="' + t.id + '"' + (t.id === st.topic.id ? ' style="border-color:var(--primary)"' : '') + '><span class="row"><span class="pill lvl-' + t.diff + '">' + t.diff + '</span>' + (t.id === st.topic.id ? '<span class="pill primary">Seçili</span>' : '') + '</span><span class="t">' + esc(t.title) + '</span><span class="small">' + esc(t.q) + '</span><span class="small muted">' + esc(t.tr) + '</span></button>').join('') + '</div>';
        const picked = await U.modal({
          title: 'Konu seç — 8 essay türü, 40 konu', size: 'lg', body: '<div data-tb></div>',
          onOpen: (dlg, close) => {
            const box = dlg.querySelector('[data-tb]');
            const draw = () => { box.innerHTML = bodyFor(); };
            draw();
            box.addEventListener('click', e => {
              const tb = e.target.closest('[data-type]'); if (tb) { type = tb.dataset.type; draw(); return; }
              const p = e.target.closest('[data-pick]'); if (p) close(p.dataset.pick);
            });
          }
        });
        if (!picked || picked === st.topic.id) return;
        if (ed.get().trim()) {
          const choice = await U.modal({
            title: 'Konu değişiyor', body: '<p>Editörde ' + U.countWords(ed.get()) + ' kelimelik bir metin var. Ne yapmak istersin?</p><p class="small muted">Metnin hiçbir durumda sessizce silinmez.</p>',
            actions: [{ label: 'Vazgeç', value: 'cancel' }, { label: 'Metni koru, konuyu değiştir', value: 'keep' }, { label: 'Arşive kaydet ve temiz başla', cls: 'btn-primary', value: 'archive' }]
          });
          if (!choice || choice === 'cancel') return;
          if (choice === 'archive') {
            saveWriting(buildRecord(), analyseNow(true));
            st.docId = S.uid('w'); st.editingId = null; st.lastSaved = ''; st.plan = {};
            ed.set('');
            $('[data-analysis]').innerHTML = '';
          }
        }
        st.topic = pickTopic(picked); sampleShown = false; st.sampleLevel = null;
        tm.setMinutes(topicMinutes(st.topic, st.level));
        refreshAll(); autosave.flush();
        U.toast('Konu: ' + st.topic.title);
      }

      function ctx() { return { type: 'essay', level: st.level, essayType: st.topic.type, topic: st.topic, target: topicTarget(st.topic, st.level), minutes: topicMinutes(st.topic, st.level) }; }
      function analyseNow(silent) {
        const text = ed.get();
        if (U.countWords(text) < 20) { if (!silent) U.toast('Analiz için en az 20 kelime yaz.', 'warn'); return null; }
        try { return EWP.analyzer.analyze(text, ctx()); }
        catch (e) { U.toast('Analiz sırasında beklenmeyen bir sorun oluştu: ' + e.message, 'bad'); return null; }
      }
      function analyze(tab) {
        const a = analyseNow();
        if (!a) return;
        st.analysis = a; st.analysedText = ed.get();
        L.recordAnalysis(st.docId, { title: st.topic.title, kind: 'essay' }, a);
        const r = U.renderAnalysis($('[data-analysis]'), a, { text: ed.get(), editor: ed, onFix: issue => applyFix(ed, issue, st.docId, analyze) });
        if (typeof tab === 'string') r.tabs.select(tab);
        else $('[data-analysis]').scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      function buildRecord() {
        const text = ed.get();
        return { id: st.docId, kind: 'essay', title: st.topic.title, topicId: st.topic.id, prompt: st.topic.q, essayType: st.topic.type, level: st.level, targetLevel: settings.targetLevel, text: text, words: U.countWords(text), plan: st.plan, seconds: tm.elapsed(), draft: false };
      }
      function save() {
        const text = ed.get();
        if (!text.trim()) { U.toast('Kaydedilecek metin yok.', 'warn'); return; }
        const a = analyseNow(true);
        const rec = Object.assign(buildRecord(), recordFrom(a));
        const saved = saveWriting(rec, a);
        if (saved) { st.lastSaved = text; drafts.set('essay', { docId: st.docId, editingId: st.docId, text: text, topicId: st.topic.id, title: st.topic.title, level: st.level, plan: st.plan }); st.editingId = st.docId; ed.setSaveState('Arşive kaydedildi'); }
      }
      async function newWriting() {
        const text = ed.get();
        if (text.trim() && text !== st.lastSaved) {
          const c = await U.modal({ title: 'Yeni yazıya başla', body: '<p>Editördeki metin henüz arşive kaydedilmedi.</p>', actions: [{ label: 'Vazgeç', value: 'cancel' }, { label: 'Kaydetmeden temizle', cls: 'btn-danger', value: 'discard' }, { label: 'Kaydet ve yeni başla', cls: 'btn-primary', value: 'save' }] });
          if (!c || c === 'cancel') return;
          if (c === 'discard') {
            const ok = await U.confirm({ title: 'Emin misin?', message: 'Kaydedilmemiş metin (' + U.countWords(text) + ' kelime) silinecek.', confirmLabel: 'Evet, temizle', danger: true });
            if (!ok) return;
          }
          if (c === 'save') save();
        }
        st.docId = S.uid('w'); st.editingId = null; st.lastSaved = ''; st.plan = {}; st.analysis = null;
        ed.set(''); tm.reset();
        $('[data-analysis]').innerHTML = '';
        drafts.clear('essay');
        refreshAll();
        ed.focus();
      }

      root.addEventListener('click', e => {
        const lv = e.target.closest('[data-level]');
        if (lv) { st.level = lv.dataset.level; tm.setMinutes(topicMinutes(st.topic, st.level)); st.sampleLevel = null; refreshAll(); autosave(); U.toast('Seviye ' + st.level + ': hedefler, kelime ve kalıp önerileri güncellendi. Metnin değişmedi.'); return; }
        const sl = e.target.closest('[data-slevel]');
        if (sl) { st.sampleLevel = sl.dataset.slevel; renderSample(); return; }
        const ins = e.target.closest('[data-insert]');
        if (ins) { if (pending) { pending = false; autoArchivePending('essay', $('[data-restore]')); } ed.insert(ins.dataset.insert); workTabs.select('write'); return; }
        const b = e.target.closest('[data-act]'); if (!b) return;
        const act = b.dataset.act;
        if (act === 'topics') chooseTopic();
        else if (act === 'analyze') analyze();
        else if (act === 'save') save();
        else if (act === 'new') newWriting();
        else if (act === 'reveal') { sampleShown = true; renderSample(); }
        else if (act === 'copy-sample') U.copyText(st.topic.samples[st.sampleLevel || st.level]).then(ok => U.toast(ok ? 'Örnek kopyalandı.' : 'Kopyalanamadı.', ok ? 'good' : 'warn'));
        else if (act === 'improve') {
          if (U.countWords(ed.get()) < 10) { U.toast('Before & After için en az 10 kelime yaz.', 'warn'); return; }
          autosave.flush();
          EWP.improveSource = { text: ed.get(), title: st.topic.title };
          location.hash = '#/improve';
        }
      });

      return () => { autosave.flush(); ed.destroy(); tm.destroy(); };
    }
  };

  EWP.studio = { drafts: drafts, archiveDraft: archiveDraft, restoreBanner: restoreBanner, autoArchivePending: autoArchivePending, saveWriting: saveWriting, recordFrom: recordFrom, applyFix: applyFix, levelSeg: levelSeg, phraseList: phraseList, wordChips: wordChips, vocabForText: vocabForText, KIND_TITLE: KIND_TITLE, decided: decided, topicTarget: topicTarget, topicMinutes: topicMinutes };
})();
