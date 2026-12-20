/* ==========================================================================
   tasks.js — Email & Note Studio, Paragraph Lab, Exam Simulator, Before & After
   ========================================================================== */
(function () {
  'use strict';
  const D = EWP.data, S = EWP.store, U = EWP.ui, L = EWP.learn, ST = EWP.studio;
  const { esc, icon } = U;

  /* ───────────────────────── EMAIL & NOTE STUDIO ───────────────────────── */
  const TONE_NAMES = { formal: 'Resmî', semi: 'Yarı resmî', informal: 'Samimi' };
  function composeEmail(f, body) {
    const lines = [];
    if (f.to) lines.push('To: ' + f.to);
    if (f.subject) lines.push('Subject: ' + f.subject);
    if (lines.length) lines.push('');
    if (f.greeting) lines.push(f.greeting, '');
    lines.push(body.trim());
    if (f.closing || f.signature) lines.push('', [f.closing, f.signature].filter(Boolean).join('\n'));
    return lines.join('\n');
  }
  function quickToneCheck(f, tone) {
    const out = [];
    const g = (f.greeting || '').trim(), c = (f.closing || '').trim();
    if (tone === 'formal' && /^(hi|hey|hiya|yo)\b/i.test(g)) out.push('“' + g + '” resmî bir e-posta için fazla samimi. “Dear Mr/Ms + soyadı,” kullan.');
    if (tone === 'formal' && /^(cheers|see you|take care|love|bye|xx)/i.test(c)) out.push('“' + c + '” resmî bir e-postayı kapatmak için uygun değil. “Kind regards,” veya “Yours sincerely,” kullan.');
    if (tone === 'informal' && /sir or madam|to whom it may concern/i.test(g)) out.push('Samimi bir mesajda “' + g + '” çok resmî kalır. “Hi + isim,” daha doğal.');
    if (tone === 'informal' && /yours (faithfully|sincerely)/i.test(c)) out.push('Samimi bir mesajda “' + c + '” fazla resmîdir.');
    if (/sir or madam/i.test(g) && /yours sincerely/i.test(c)) out.push('İngiliz İngilizcesinde “Dear Sir or Madam” → “Yours faithfully” ile kapanır.');
    return out;
  }

  EWP.views.email = {
    title: 'Email & Note Studio',
    render(root, params) {
      const settings = S.get('settings');
      const challenge = params.challenge ? L.challenge() : null;
      const custom = challenge && challenge.kind === 'email' ? { id: 'challenge-' + challenge.date, cat: 'followup', title: challenge.title, tone: 'semi', tr: challenge.tr, prompt: challenge.prompt, words: challenge.words, minutes: challenge.minutes, level: challenge.level, challenge: true, model: null } : null;
      const st = { scenario: custom || D.emailScenarios.find(s => s.id === params.s) || D.emailScenarios[0], tone: null, level: custom ? custom.level : settings.level, docId: S.uid('w'), editingId: null, fields: {}, lastSaved: '' };
      st.tone = st.scenario.tone;
      let pending = false;
      root.innerHTML =
        '<div class="page-intro"><div><h1>Email & Note Studio</h1><p>8 kategori, 24 senaryo. Tonu seç; hitap, kapanış ve üslup buna göre kontrol edilir.</p></div><div class="row"><span class="label">Seviye</span><span data-levelseg></span><span data-timer></span></div></div>' +
        '<div data-restore style="margin-bottom:14px"></div>' +
        '<div class="studio"><div class="stack" style="min-width:0">' +
        '<div class="card" data-scn></div>' +
        '<div class="card"><div class="grid grid-2" data-fields></div><div style="margin-top:12px" data-editor></div>' +
        '<div class="grid grid-2" style="margin-top:12px" data-fields2></div><div data-tonewarn style="margin-top:10px"></div>' +
        '<div class="action-bar"><button class="btn btn-primary" data-act="analyze">' + icon('chart') + 'E-postayı Değerlendir</button><button class="btn" data-act="save">' + icon('save') + 'Kaydet</button><button class="btn" data-act="copyall">' + icon('copy') + 'Tüm e-postayı kopyala</button><span class="grow"></span><button class="btn btn-ghost" data-act="new">' + icon('plus') + 'Yeni e-posta</button></div></div>' +
        '<div data-analysis></div></div><aside class="card side-panel" data-side></aside></div>';
      const $ = s => root.querySelector(s);
      const tm = U.timer($('[data-timer]'), { minutes: custom ? custom.minutes : settings.timerDefault });
      const FIELDS = [['to', 'Alıcı (Recipient)', 'ör. Ms Carter, HR Department'], ['subject', 'Konu (Subject)', 'ör. Request for a Meeting – Project X'], ['greeting', 'Hitap (Greeting)', 'ör. Dear Ms Carter,']];
      const FIELDS2 = [['closing', 'Kapanış (Closing)', 'ör. Kind regards,'], ['signature', 'İmza (Signature)', 'Adın Soyadın']];
      const fieldHtml = f => '<div class="field"><label for="ef-' + f[0] + '">' + f[1] + '</label><input class="input" id="ef-' + f[0] + '" data-f="' + f[0] + '" placeholder="' + esc(f[2]) + '" autocomplete="off"></div>';
      $('[data-fields]').innerHTML = FIELDS.map(fieldHtml).join('') + '<div class="field"><span class="label">Ton</span><div class="seg" role="group" aria-label="Ton" data-toneseg></div></div>';
      $('[data-fields2]').innerHTML = FIELDS2.map(fieldHtml).join('');
      const ed = U.editor($('[data-editor]'), {
        label: 'E-posta gövdesi (Body)', placeholder: 'E-posta gövdesi (Body). Amacını ilk cümlede belirt.', target: null,
        onSave: () => save(), fileName: () => st.fields.subject || st.scenario.title, getFullText: () => composeEmail(st.fields, ed.get()),
        onChange: (v, prog) => { if (pending && !prog) { pending = false; ST.autoArchivePending('email', $('[data-restore]')); } autosave(); }
      });
      const target = () => st.scenario.words || (st.level === 'B1' ? [80, 130] : st.level === 'B2' ? [100, 160] : [120, 190]);
      const autosave = U.debounce(() => {
        if (S.get('settings').editor.autosave === false) { ed.setSaveState('Otomatik kayıt kapalı'); return; }
        const ok = ST.drafts.set('email', { docId: st.docId, editingId: st.editingId, text: ed.get(), fields: st.fields, tone: st.tone, scenarioId: st.scenario.challenge ? null : st.scenario.id, challenge: !!st.scenario.challenge, title: st.fields.subject || st.scenario.title, prompt: st.scenario.prompt, level: st.level });
        ed.setSaveState(ok ? 'Taslak kaydedildi · ' + new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }) : 'Taslak kaydedilemedi!');
        toneWarn();
      }, 700);
      function toneWarn() {
        const w = quickToneCheck(st.fields, st.tone);
        $('[data-tonewarn]').innerHTML = w.length ? '<div class="notice warn" role="status">' + icon('alert') + '<div><b>Ton uyarısı (' + TONE_NAMES[st.tone] + '):</b><br>' + w.map(esc).join('<br>') + '</div></div>' : '';
      }
      function fillFields() { root.querySelectorAll('[data-f]').forEach(i => { i.value = st.fields[i.dataset.f] || ''; }); }
      root.querySelectorAll('[data-f]').forEach(i => i.addEventListener('input', () => {
        st.fields[i.dataset.f] = i.value;
        if (pending) { pending = false; ST.autoArchivePending('email', $('[data-restore]')); }
        autosave();
      }));
      function restore(d) {
        st.docId = d.docId || st.docId; st.editingId = d.editingId || null; st.fields = d.fields || {}; st.tone = d.tone || st.tone; st.level = d.level || st.level;
        if (d.scenarioId) st.scenario = D.emailScenarios.find(s => s.id === d.scenarioId) || st.scenario;
        const ex = L.docs.get(st.docId); st.lastSaved = ex ? ex.text : '';
        ed.set(d.text || ''); fillFields(); refresh();
      }
      const d0 = ST.drafts.get('email');
      pending = ST.restoreBanner($('[data-restore]'), 'email', { onRestore: restore, onDiscard: () => { pending = false; } });
      if (!pending && d0 && !custom && (!params.s || d0.scenarioId === params.s)) restore(d0);
      else if (!pending && d0 && d0.text && d0.text.trim() && (custom || params.s)) { ST.archiveDraft('email', d0); ST.drafts.clear('email'); U.toast('Önceki e-posta taslağın arşive taşındı.', 'good'); }

      function renderScenario() {
        const s = st.scenario, cat = D.emailCategories[s.cat];
        $('[data-scn]').innerHTML = '<div class="row between"><div class="row">' + (s.challenge ? '<span class="pill warn">Günün Görevi · +15 XP</span>' : '<span class="pill primary">' + esc(cat.name) + '</span>') + '<span class="pill">Önerilen ton: ' + TONE_NAMES[s.tone] + '</span></div>' +
          '<button class="btn btn-sm" data-act="scenarios">' + icon('list') + 'Senaryo değiştir</button></div>' +
          '<h2 style="margin:8px 0 4px">' + esc(s.title) + '</h2><p class="topic-q">' + esc(s.prompt) + '</p><p class="topic-tr">' + esc(s.tr) + '</p>' +
          '<div class="kv"><span>Hedef: <b>' + target()[0] + '–' + target()[1] + ' kelime</b> (gövde)</span><span>Seçili ton: <b>' + TONE_NAMES[st.tone] + '</b></span></div>';
        $('[data-levelseg]').innerHTML = ST.levelSeg(st.level, 'data-level');
        $('[data-toneseg]').innerHTML = ['formal', 'semi', 'informal'].map(t => '<button data-tone="' + t + '" aria-pressed="' + (t === st.tone) + '">' + TONE_NAMES[t] + '</button>').join('');
        ed.setTarget(target());
      }
      let modelShown = false;
      function renderSide() {
        const g = D.toneGuide[st.tone];
        const T = U.tabsHtml([['tone', 'Ton Rehberi'], ['phrases', 'Kalıplar'], ['model', 'Örnek']], 'tone');
        const m = st.scenario.model;
        $('[data-side]').innerHTML = T.bar +
          T.panel('tone', '<h4>' + esc(g.name) + ' — ' + esc(g.tr) + '</h4><p class="small">' + esc(g.tips) + '</p><h4>Hitap</h4>' + g.greet.map(x => '<button class="word-chip" data-setf="greeting" data-val="' + esc(x) + '">' + esc(x) + '</button>').join('') +
            '<h4 style="margin-top:12px">Kapanış</h4>' + g.close.map(x => '<button class="word-chip" data-setf="closing" data-val="' + esc(x) + '">' + esc(x) + '</button>').join('') +
            '<div class="notice info" style="margin-top:12px">' + icon('info') + '<div class="small"><b>Dear Sir or Madam</b> → <b>Yours faithfully</b><br><b>Dear Ms Carter</b> → <b>Yours sincerely / Kind regards</b><br><b>Hi Tom</b> → <b>Best / Cheers / See you</b></div></div>') +
          T.panel('phrases', ST.phraseList(st.level, ['request', 'professional', 'reason', 'result'], 30)) +
          T.panel('model', m ? (modelShown ? '<div class="small"><b>To:</b> ' + esc(m.to) + '<br><b>Subject:</b> ' + esc(m.subject) + '</div><div class="sample-text" style="font-size:14.5px;margin-top:8px">' + esc(m.greeting) + '\n\n' + esc(m.body) + '\n\n' + esc(m.closing) + '\n' + esc(m.signature) + '</div><p class="small muted">Örnek e-posta senin metninin yerine geçmez; yalnızca karşılaştırma içindir.</p>'
            : '<div class="reveal-box"><p class="small">Önce kendin yaz, sonra örnekle karşılaştır.</p><button class="btn btn-sm btn-primary" data-act="model">' + icon('eye') + 'Örnek e-postayı göster</button></div>') : '<p class="small muted">Günün görevi için örnek e-posta yok. Ton rehberini ve kalıpları kullan.</p>');
        U.tabs($('[data-side]')).select(modelShown ? 'model' : 'tone');
      }
      function refresh() { renderScenario(); renderSide(); toneWarn(); }
      refresh(); fillFields();

      function ctx() { return { type: 'email', level: st.level, tone: st.tone, topic: { q: st.scenario.prompt, title: st.scenario.title }, target: target(), emailFields: st.fields }; }
      function analyseNow(silent) {
        if (U.countWords(ed.get()) < 15) { if (!silent) U.toast('Değerlendirme için gövdeye en az 15 kelime yaz.', 'warn'); return null; }
        try { return EWP.analyzer.analyze(ed.get(), ctx()); } catch (e) { U.toast('Analiz hatası: ' + e.message, 'bad'); return null; }
      }
      function analyze(tab) {
        const a = analyseNow(); if (!a) return;
        L.recordAnalysis(st.docId, { title: st.fields.subject || st.scenario.title, kind: 'email' }, a);
        const r = U.renderAnalysis($('[data-analysis]'), a, { text: ed.get(), editor: ed, onFix: i => ST.applyFix(ed, i, st.docId, analyze) });
        if (typeof tab === 'string') r.tabs.select(tab); else r.tabs.select('email');
        if (typeof tab !== 'string') $('[data-analysis]').scrollIntoView({ behavior: 'smooth' });
      }
      function save() {
        const body = ed.get();
        if (!body.trim()) { U.toast('Kaydedilecek metin yok.', 'warn'); return; }
        const a = analyseNow(true);
        const rec = Object.assign({ id: st.docId, kind: 'email', title: st.fields.subject || st.scenario.title, prompt: st.scenario.prompt, scenarioId: st.scenario.challenge ? null : st.scenario.id, emailCat: st.scenario.cat, tone: st.tone, level: st.level, fields: Object.assign({}, st.fields), text: body, words: U.countWords(body), seconds: tm.elapsed(), challenge: !!st.scenario.challenge, draft: false }, ST.recordFrom(a));
        const saved = ST.saveWriting(rec, a);
        if (saved) {
          st.lastSaved = body; st.editingId = st.docId;
          ST.drafts.set('email', { docId: st.docId, editingId: st.docId, text: body, fields: st.fields, tone: st.tone, scenarioId: rec.scenarioId, title: rec.title, level: st.level });
          if (st.scenario.challenge) { const x = L.completeChallenge(st.docId, rec.words); if (x > 0) U.toast('Günün görevi tamamlandı! +' + x + ' XP', 'good'); else if (x < 0) U.toast('Günün görevini tamamlamak için en az ' + Math.round(st.scenario.words[0] * 0.8) + ' kelime yaz.', 'warn'); }
        }
      }
      async function chooseScenario() {
        let cat = st.scenario.challenge ? 'request' : st.scenario.cat;
        const picked = await U.modal({
          title: 'Senaryo seç — 8 kategori', size: 'lg', body: '<div data-b></div>',
          onOpen: (dlg, close) => {
            const box = dlg.querySelector('[data-b]');
            const draw = () => {
              box.innerHTML = '<div class="seg" role="group" aria-label="Kategori" style="margin-bottom:12px">' + Object.keys(D.emailCategories).map(k => '<button data-cat="' + k + '" aria-pressed="' + (k === cat) + '">' + esc(D.emailCategories[k].name) + '</button>').join('') + '</div>' +
                '<p class="small muted">' + esc(D.emailCategories[cat].tr) + ' · Önerilen ton: ' + TONE_NAMES[D.emailCategories[cat].tone] + '</p><div class="grid grid-3">' +
                D.emailScenarios.filter(s => s.cat === cat).map(s => '<button class="lesson-card" data-pick="' + s.id + '"><span class="t">' + esc(s.title) + '</span><span class="small">' + esc(s.tr) + '</span><span class="pill" style="align-self:flex-start">' + TONE_NAMES[s.tone] + '</span></button>').join('') + '</div>';
            };
            draw();
            box.addEventListener('click', e => { const c = e.target.closest('[data-cat]'); if (c) { cat = c.dataset.cat; draw(); return; } const p = e.target.closest('[data-pick]'); if (p) close(p.dataset.pick); });
          }
        });
        if (!picked) return;
        if (ed.get().trim() && ed.get() !== st.lastSaved) {
          const c = await U.modal({ title: 'Senaryo değişiyor', body: '<p>Kaydedilmemiş bir e-posta metnin var.</p>', actions: [{ label: 'Vazgeç', value: 'cancel' }, { label: 'Metni koru', value: 'keep' }, { label: 'Arşive kaydet ve temiz başla', cls: 'btn-primary', value: 'archive' }] });
          if (!c || c === 'cancel') return;
          if (c === 'archive') { save(); st.docId = S.uid('w'); st.editingId = null; st.fields = {}; st.lastSaved = ''; ed.set(''); fillFields(); $('[data-analysis]').innerHTML = ''; }
        }
        st.scenario = D.emailScenarios.find(s => s.id === picked); st.tone = st.scenario.tone; modelShown = false;
        refresh(); autosave();
      }
      async function newEmail() {
        if (ed.get().trim() && ed.get() !== st.lastSaved) {
          const c = await U.modal({ title: 'Yeni e-posta', body: '<p>Editördeki e-posta henüz arşive kaydedilmedi.</p>', actions: [{ label: 'Vazgeç', value: 'cancel' }, { label: 'Kaydetmeden temizle', cls: 'btn-danger', value: 'discard' }, { label: 'Kaydet ve yeni başla', cls: 'btn-primary', value: 'save' }] });
          if (!c || c === 'cancel') return;
          if (c === 'discard' && !(await U.confirm({ title: 'Emin misin?', message: 'Kaydedilmemiş e-posta silinecek.', confirmLabel: 'Temizle', danger: true }))) return;
          if (c === 'save') save();
        }
        st.docId = S.uid('w'); st.editingId = null; st.fields = {}; st.lastSaved = '';
        ed.set(''); fillFields(); tm.reset(); $('[data-analysis]').innerHTML = ''; ST.drafts.clear('email'); toneWarn();
      }
      root.addEventListener('click', e => {
        const lv = e.target.closest('[data-level]'); if (lv) { st.level = lv.dataset.level; refresh(); autosave(); return; }
        const tn = e.target.closest('[data-tone]'); if (tn) { st.tone = tn.dataset.tone; refresh(); autosave(); return; }
        const sf = e.target.closest('[data-setf]');
        if (sf) {
          let v = sf.dataset.val;
          if (/…/.test(v)) v = v.replace('…', st.fields.to && !/department|team|manager|sir/i.test(st.fields.to) ? st.fields.to.split(/\s+/).slice(-1)[0] : '').replace(/\s+,/, ',');
          st.fields[sf.dataset.setf] = v; fillFields(); autosave();
          const inp = root.querySelector('[data-f="' + sf.dataset.setf + '"]'); if (inp) { inp.focus(); }
          return;
        }
        const ins = e.target.closest('[data-insert]'); if (ins) { ed.insert(ins.dataset.insert); return; }
        const b = e.target.closest('[data-act]'); if (!b) return;
        const a = b.dataset.act;
        if (a === 'analyze') analyze();
        else if (a === 'save') save();
        else if (a === 'new') newEmail();
        else if (a === 'scenarios') chooseScenario();
        else if (a === 'model') { modelShown = true; renderSide(); }
        else if (a === 'copyall') { if (!ed.get().trim()) { U.toast('Kopyalanacak metin yok.', 'warn'); return; } U.copyText(composeEmail(st.fields, ed.get())).then(ok => U.toast(ok ? 'E-posta (konu, hitap, gövde, kapanış) kopyalandı.' : 'Kopyalanamadı.', ok ? 'good' : 'warn')); }
      });
      return () => { autosave.flush(); ed.destroy(); tm.destroy(); };
    }
  };

  /* ───────────────────────── PARAGRAPH LAB ───────────────────────── */
  EWP.views.paragraph = {
    title: 'Paragraph Lab',
    render(root, params) {
      const settings = S.get('settings');
      const ch = params.challenge ? L.challenge() : null;
      const custom = ch && ch.kind !== 'email' ? { id: 'challenge-' + ch.date, cat: 'support', mode: 'free', topic: ch.title, prompt: ch.prompt, tr: ch.tr, words: ch.words, minutes: ch.minutes, level: ch.level, challenge: true, note: ch.kind === 'note', samples: null } : null;
      const st = { task: custom || D.paragraphTasks.find(t => t.id === params.t) || D.paragraphTasks[0], level: custom ? custom.level : settings.level, docId: S.uid('w'), editingId: null, lastSaved: '' };
      let pending = false, shown = false;
      root.innerHTML = '<div class="page-intro"><div><h1>Paragraph Lab</h1><p>7 kategoride paragraf becerisi: giriş, tez, konu cümlesi, destek, örnek, karşı argüman ve sonuç.</p></div><div class="row"><span class="label">Seviye</span><span data-levelseg></span><span data-timer></span></div></div>' +
        '<div data-restore style="margin-bottom:14px"></div>' +
        '<div class="studio"><div class="stack" style="min-width:0"><div class="card" data-task></div><div class="card"><div data-editor></div>' +
        '<div class="action-bar"><button class="btn btn-primary" data-act="analyze">' + icon('chart') + 'Paragrafı Analiz Et</button><button class="btn" data-act="save">' + icon('save') + 'Kaydet</button><span class="grow"></span><button class="btn btn-ghost" data-act="new">' + icon('plus') + 'Yeni paragraf</button></div></div>' +
        '<div class="card" data-examples></div><div data-analysis></div></div><aside class="card side-panel" data-side></aside></div>';
      const $ = s => root.querySelector(s);
      const tm = U.timer($('[data-timer]'), { minutes: custom ? custom.minutes : settings.timerDefault });
      const target = () => st.task.words || (st.level === 'B1' ? [50, 90] : st.level === 'B2' ? [70, 120] : [90, 150]);
      const ed = U.editor($('[data-editor]'), {
        label: 'Paragraf metni', placeholder: 'Paragrafını buraya yaz.', target: target(), onSave: () => save(), fileName: () => st.task.topic,
        onChange: (v, prog) => { if (pending && !prog) { pending = false; ST.autoArchivePending('paragraph', $('[data-restore]')); } autosave(); }
      });
      const autosave = U.debounce(() => {
        if (S.get('settings').editor.autosave === false) { ed.setSaveState('Otomatik kayıt kapalı'); return; }
        const ok = ST.drafts.set('paragraph', { docId: st.docId, editingId: st.editingId, text: ed.get(), taskId: st.task.challenge ? null : st.task.id, title: st.task.topic, prompt: st.task.prompt, level: st.level, kindOverride: st.task.challenge ? 'challenge' : 'paragraph' });
        ed.setSaveState(ok ? 'Taslak kaydedildi · ' + new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }) : 'Taslak kaydedilemedi!');
      }, 700);
      function restore(d) {
        st.docId = d.docId || st.docId; st.editingId = d.editingId || null; st.level = d.level || st.level;
        if (d.taskId) st.task = D.paragraphTasks.find(t => t.id === d.taskId) || st.task;
        const ex = L.docs.get(st.docId); st.lastSaved = ex ? ex.text : '';
        ed.set(d.text || ''); refresh();
      }
      const d0 = ST.drafts.get('paragraph');
      pending = ST.restoreBanner($('[data-restore]'), 'paragraph', { onRestore: restore, onDiscard: () => { pending = false; startText(); } });
      if (!pending && d0 && !custom && (!params.t || d0.taskId === params.t)) restore(d0);
      else if (!pending && d0 && d0.text && d0.text.trim() && (custom || params.t)) { ST.archiveDraft('paragraph', d0); ST.drafts.clear('paragraph'); U.toast('Önceki paragraf taslağın arşive taşındı.', 'good'); }
      function startText() { if (!ed.get().trim() && st.task.mode === 'complete' && st.task.start) { ed.set(st.task.start + ' '); } }

      function renderTask() {
        const t = st.task;
        const cat = D.paragraphCategories[t.cat];
        $('[data-levelseg]').innerHTML = ST.levelSeg(st.level, 'data-level');
        $('[data-task]').innerHTML = '<div class="row between"><div class="row">' + (t.challenge ? '<span class="pill warn">Günün Görevi · +15 XP</span>' : '<span class="pill primary">' + esc(cat.name) + '</span><span class="pill">' + (t.mode === 'complete' ? 'Tamamlama' : 'Türkçeden İngilizceye') + '</span>') + '</div><button class="btn btn-sm" data-act="tasks">' + icon('list') + 'Görev değiştir</button></div>' +
          '<h2 style="margin:8px 0 4px">' + esc(t.topic) + '</h2><p class="topic-q">' + esc(t.prompt) + '</p>' + (t.tr ? '<p class="topic-tr">' + esc(t.tr) + '</p>' : '') +
          (t.start ? '<div class="notice info">' + icon('pen') + '<div><b>Başlangıç cümlesi:</b> ' + esc(t.start) + '</div></div>' : '') +
          (!t.challenge ? '<p class="small muted" style="margin-top:8px">' + esc(cat.tr) + '</p>' : '') +
          '<div class="kv"><span>Hedef: <b>' + target()[0] + '–' + target()[1] + ' kelime</b></span></div>';
        ed.setTarget(target());
      }
      function renderExamples() {
        const t = st.task;
        if (!t.samples) { $('[data-examples]').innerHTML = '<h3>İpucu</h3><p class="small">' + (t.note ? 'Kısa notlarda selamlama, ana mesaj, gerekirse bir rica ve kısa bir kapanış yeterlidir.' : 'Bir konu cümlesiyle başla, iki neden ve bir somut örnek ver, son cümlede ana fikre geri dön.') + '</p>'; return; }
        $('[data-examples]').innerHTML = '<div class="row between"><h3 style="margin:0">B1 / B2 / C1 örnek paragraflar</h3>' + (shown ? '' : '<button class="btn btn-sm btn-primary" data-act="show">' + icon('eye') + 'Örnekleri göster</button>') + '</div>' +
          (shown ? ['B1', 'B2', 'C1'].map(l => '<div style="margin-top:12px"><div class="row"><span class="pill lvl-' + l + '">' + l + '</span><span class="small muted">' + U.countWords(t.samples[l]) + ' kelime</span></div><div class="sample-text" style="margin-top:6px;font-size:15px">' + esc(t.samples[l]) + '</div></div>').join('') +
            '<p class="small muted" style="margin-top:8px">Seviyeler arasındaki farka dikkat et: B1 kısa ve net cümleler, B2 daha fazla bağlaç ve açıklama, C1 nüanslı ve akademik ifadeler kullanır.</p>' : '<p class="small muted" style="margin-top:6px">Önce kendin yaz; sonra seviyeler arası farkları incele.</p>');
      }
      function renderSide() {
        const cats = { introduction: ['opinion', 'addition'], thesis: ['opinion'], topic: ['addition', 'reason'], support: ['reason', 'result', 'addition'], examples: ['example'], counter: ['contrast'], conclusion: ['conclusion', 'recommendation'] }[st.task.cat];
        $('[data-side]').innerHTML = '<h3>' + st.level + ' kalıpları</h3>' + ST.phraseList(st.level, cats, 20) + '<h4 style="margin-top:12px">Paragraf yapısı</h4><ul class="bullets small">' + D.paragraphGuide['Body Paragraph'].map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>';
      }
      function refresh() { renderTask(); renderExamples(); renderSide(); }
      refresh();
      if (!pending && !ed.get()) startText();

      function analyseNow(silent) {
        if (U.countWords(ed.get()) < 15) { if (!silent) U.toast('Analiz için en az 15 kelime yaz.', 'warn'); return null; }
        try { return EWP.analyzer.analyze(ed.get(), { type: 'paragraph', tone: st.task.note ? 'informal' : undefined, level: st.level, topic: { q: st.task.prompt + ' ' + st.task.topic, title: st.task.topic }, target: target() }); }
        catch (e) { U.toast('Analiz hatası: ' + e.message, 'bad'); return null; }
      }
      function analyze(tab) {
        const a = analyseNow(); if (!a) return;
        L.recordAnalysis(st.docId, { title: st.task.topic, kind: 'paragraph' }, a);
        const r = U.renderAnalysis($('[data-analysis]'), a, { text: ed.get(), editor: ed, onFix: i => ST.applyFix(ed, i, st.docId, analyze) });
        if (typeof tab === 'string') r.tabs.select(tab); else $('[data-analysis]').scrollIntoView({ behavior: 'smooth' });
      }
      function save() {
        const text = ed.get();
        if (!text.trim() || text.trim() === (st.task.start || '').trim()) { U.toast('Kaydedilecek metin yok.', 'warn'); return; }
        const a = analyseNow(true);
        const kind = st.task.challenge ? 'challenge' : 'paragraph';
        const rec = Object.assign({ id: st.docId, kind: kind, title: st.task.topic, prompt: st.task.prompt, taskId: st.task.challenge ? null : st.task.id, paraCat: st.task.cat, level: st.level, text: text, words: U.countWords(text), seconds: tm.elapsed(), draft: false }, ST.recordFrom(a));
        if (ST.saveWriting(rec, a)) {
          st.lastSaved = text; st.editingId = st.docId;
          ST.drafts.set('paragraph', { docId: st.docId, editingId: st.docId, text: text, taskId: rec.taskId, title: rec.title, level: st.level, kindOverride: kind });
          if (st.task.challenge) { const x = L.completeChallenge(st.docId, rec.words); if (x > 0) U.toast('Günün görevi tamamlandı! +' + x + ' XP', 'good'); else if (x < 0) U.toast('Günün görevini tamamlamak için en az ' + Math.round(st.task.words[0] * 0.8) + ' kelime yaz.', 'warn'); }
        }
      }
      async function chooseTask() {
        let cat = st.task.challenge ? 'introduction' : st.task.cat;
        const picked = await U.modal({
          title: 'Paragraf görevi seç', size: 'lg', body: '<div data-b></div>',
          onOpen: (dlg, close) => {
            const box = dlg.querySelector('[data-b]');
            const draw = () => {
              box.innerHTML = '<div class="seg" role="group" style="margin-bottom:12px">' + Object.keys(D.paragraphCategories).map(k => '<button data-cat="' + k + '" aria-pressed="' + (k === cat) + '">' + esc(D.paragraphCategories[k].name) + '</button>').join('') + '</div><p class="small muted">' + esc(D.paragraphCategories[cat].tr) + '</p><div class="grid grid-3">' +
                D.paragraphTasks.filter(t => t.cat === cat).map(t => '<button class="lesson-card" data-pick="' + t.id + '"><span class="pill" style="align-self:flex-start">' + (t.mode === 'complete' ? 'Tamamlama' : 'Çeviri') + '</span><span class="t">' + esc(t.topic) + '</span><span class="small">' + esc(t.prompt.slice(0, 140)) + (t.prompt.length > 140 ? '…' : '') + '</span></button>').join('') + '</div>';
            };
            draw();
            box.addEventListener('click', e => { const c = e.target.closest('[data-cat]'); if (c) { cat = c.dataset.cat; draw(); return; } const p = e.target.closest('[data-pick]'); if (p) close(p.dataset.pick); });
          }
        });
        if (!picked) return;
        const txt = ed.get().trim();
        if (txt && txt !== (st.task.start || '').trim() && ed.get() !== st.lastSaved) {
          const c = await U.modal({ title: 'Görev değişiyor', body: '<p>Kaydedilmemiş bir paragraf metnin var.</p>', actions: [{ label: 'Vazgeç', value: 'cancel' }, { label: 'Metni koru', value: 'keep' }, { label: 'Arşive kaydet ve temiz başla', cls: 'btn-primary', value: 'archive' }] });
          if (!c || c === 'cancel') return;
          if (c === 'archive') { save(); st.docId = S.uid('w'); st.editingId = null; st.lastSaved = ''; ed.set(''); $('[data-analysis]').innerHTML = ''; }
        } else if (txt === (st.task.start || '').trim()) { ed.set(''); }
        st.task = D.paragraphTasks.find(t => t.id === picked); shown = false;
        refresh(); startText(); autosave();
      }
      async function newPara() {
        const txt = ed.get().trim();
        if (txt && txt !== (st.task.start || '').trim() && ed.get() !== st.lastSaved) {
          const c = await U.modal({ title: 'Yeni paragraf', body: '<p>Editördeki paragraf henüz kaydedilmedi.</p>', actions: [{ label: 'Vazgeç', value: 'cancel' }, { label: 'Kaydetmeden temizle', cls: 'btn-danger', value: 'discard' }, { label: 'Kaydet ve yeni başla', cls: 'btn-primary', value: 'save' }] });
          if (!c || c === 'cancel') return;
          if (c === 'discard' && !(await U.confirm({ title: 'Emin misin?', message: 'Kaydedilmemiş paragraf silinecek.', confirmLabel: 'Temizle', danger: true }))) return;
          if (c === 'save') save();
        }
        st.docId = S.uid('w'); st.editingId = null; st.lastSaved = '';
        ed.set(''); startText(); tm.reset(); $('[data-analysis]').innerHTML = ''; ST.drafts.clear('paragraph');
      }
      root.addEventListener('click', e => {
        const lv = e.target.closest('[data-level]'); if (lv) { st.level = lv.dataset.level; refresh(); autosave(); return; }
        const ins = e.target.closest('[data-insert]'); if (ins) { ed.insert(ins.dataset.insert); return; }
        const b = e.target.closest('[data-act]'); if (!b) return;
        const a = b.dataset.act;
        if (a === 'analyze') analyze(); else if (a === 'save') save(); else if (a === 'new') newPara(); else if (a === 'tasks') chooseTask();
        else if (a === 'show') { shown = true; renderExamples(); }
      });
      return () => { autosave.flush(); ed.destroy(); tm.destroy(); };
    }
  };

  /* ───────────────────────── EXAM SIMULATOR ───────────────────────── */
  function parseEmailText(text) {
    const lines = text.split('\n');
    const nonEmpty = lines.map((l, i) => [l.trim(), i]).filter(x => x[0]);
    const f = {};
    let bodyStart = 0, bodyEnd = lines.length;
    if (nonEmpty.length && /^(dear|hi|hello|hey|to whom)/i.test(nonEmpty[0][0]) && nonEmpty[0][0].length < 60) { f.greeting = nonEmpty[0][0]; bodyStart = nonEmpty[0][1] + 1; }
    const tail = nonEmpty.slice(-3);
    const ci = tail.findIndex(x => /^(yours|kind regards|best|regards|sincerely|many thanks|thanks|cheers|see you|take care|love|all the best|warm regards|with best)/i.test(x[0]) && x[0].length < 40);
    if (ci >= 0) {
      f.closing = tail[ci][0]; bodyEnd = tail[ci][1];
      const sig = tail.slice(ci + 1).map(x => x[0]).join(' ');
      f.signature = sig;
    }
    f.subject = 'Exam task';
    return { fields: f, body: lines.slice(bodyStart, bodyEnd).join('\n').trim() };
  }

  EWP.views.exam = {
    title: 'Exam Simulator',
    render(root) {
      const settings = S.get('settings');
      let session = null, timerIv = null, ed = null, finished = false;
      function lobby() {
        finished = false;
        EWP.app.setGuard(null);
        root.innerHTML = '<div class="page-intro"><div><h1>Exam Simulator</h1><p>Gerçek sınav koşullarında yaz: süre başlar, yardımcı paneller kapanır, süre bitince yazın (isteğe bağlı) otomatik teslim edilir.</p></div></div>' +
          '<div class="exam-modes">' + D.examModes.map(m => '<button class="mode-card" data-mode="' + m.id + '"><div class="big">' + m.minutes + ' dk</div><div style="font-weight:700;margin:4px 0">' + esc(m.name) + '</div><div class="small muted">' + m.words[0] + '–' + m.words[1] + ' kelime · ' + m.level + ' · ' + (m.type === 'email' ? 'E-posta/Not' : m.type === 'paragraph' ? 'Paragraf' : 'Essay') + '</div></button>').join('') + '</div>' +
          '<div class="card" style="margin-top:16px"><label class="switch"><input type="checkbox" data-auto ' + (S.get('settings').examAutoSubmit ? 'checked' : '') + '> Süre bitince otomatik teslim et</label><p class="small muted" style="margin:8px 0 0">Kapalıysa süre bittiğinde uyarı alırsın ve yazmaya devam edebilirsin; raporda süre aşımı belirtilir. Son ' + '¼ sürede ve son dakikada uyarı gösterilir.</p></div>' +
          pastExams();
        root.querySelector('[data-auto]').addEventListener('change', e => { S.update('settings', s => { s.examAutoSubmit = e.target.checked; }); });
        root.querySelectorAll('[data-mode]').forEach(b => b.addEventListener('click', () => choosePrompt(D.examModes.find(m => m.id === b.dataset.mode))));
      }
      function pastExams() {
        const list = L.docs.list().filter(w => w.kind === 'exam').slice(0, 6);
        if (!list.length) return '';
        return '<div class="card" style="margin-top:16px"><h3>Son sınavların</h3><ul class="list">' + list.map(w => '<li class="recent-item"><div><div class="t">' + esc(w.examName || 'Sınav') + ' — ' + esc(w.title) + '</div><div class="small muted">' + U.fmtDate(w.createdAt, true) + ' · ' + w.words + ' kelime · ' + U.fmtTime(w.seconds || 0) + ' süre</div></div><span class="pill ' + U.scoreClass(w.score || 0) + '">' + (w.score === undefined ? '—' : w.score) + '/100</span></li>').join('') + '</ul></div>';
      }
      async function choosePrompt(mode) {
        const idx = await U.modal({
          title: mode.name + ' — görev seç', size: 'lg',
          body: '<p class="small muted">' + mode.minutes + ' dakika · hedef ' + mode.words[0] + '–' + mode.words[1] + ' kelime · ' + mode.level + ' seviyesinde değerlendirilir.</p>' +
            mode.prompts.map((p, i) => '<button class="lesson-card" style="width:100%;margin-bottom:8px" data-i="' + i + '"><span class="small">' + esc(p) + '</span></button>').join('') +
            '<button class="btn" data-i="r">' + icon('sparkle') + 'Rastgele görev</button>',
          onOpen: (dlg, close) => dlg.querySelectorAll('[data-i]').forEach(b => b.addEventListener('click', () => close(b.dataset.i)))
        });
        if (idx === null || idx === undefined) return;
        const i = idx === 'r' ? Math.floor(Math.random() * mode.prompts.length) : +idx;
        start(mode, mode.prompts[i]);
      }
      function start(mode, prompt) {
        session = { mode: mode, prompt: prompt, left: mode.minutes * 60, used: 0, over: 0, started: Date.now(), id: S.uid('w'), warned: { q: false, m: false }, auto: S.get('settings').examAutoSubmit };
        EWP.app.setGuard(async () => {
          if (finished || !ed || !ed.get().trim()) return true;
          const ok = await U.confirm({ title: 'Sınavdan çıkılsın mı?', message: 'Sınav devam ediyor. Çıkarsan metnin arşive “yarım sınav” olarak kaydedilir; hiçbir şey silinmez.', confirmLabel: 'Kaydet ve çık' });
          if (ok) { saveExam(true); }
          return ok;
        });
        root.innerHTML = '<div class="exam-bar"><div><div class="small muted">' + esc(mode.name) + ' · ' + mode.level + '</div><div class="exam-clock" role="timer" aria-live="off" data-clock>' + U.fmtTime(session.left) + '</div></div>' +
          '<div class="grow" style="flex:1;min-width:200px"><div class="small"><b>Görev:</b> ' + esc(prompt) + '</div><div class="small muted">Hedef ' + mode.words[0] + '–' + mode.words[1] + ' kelime' + (mode.type === 'email' ? ' · Hitap ve kapanışı metnin içine yaz (ör. “Dear …,” / “Kind regards,”).' : '') + '</div></div>' +
          '<button class="btn" data-x="pause">' + icon('pause') + 'Duraklat</button><button class="btn btn-primary" data-x="submit">' + icon('send') + 'Teslim et</button></div>' +
          '<div data-msg aria-live="assertive"></div><div data-editor></div>';
        ed = U.editor(root.querySelector('[data-editor]'), { label: 'Sınav metni', placeholder: 'Süre başladı. Yazmaya başla…', target: mode.words, fileName: () => mode.name, onChange: () => { } });
        ed.focus();
        let paused = false;
        const clock = root.querySelector('[data-clock]');
        const msg = root.querySelector('[data-msg]');
        timerIv = setInterval(() => {
          if (paused || finished) return;
          session.used++;
          if (session.left > 0) {
            session.left--;
            if (!session.warned.q && session.left <= Math.floor(mode.minutes * 60 / 4) && session.left > 60) { session.warned.q = true; U.toast('Sürenin son çeyreği: ' + U.fmtTime(session.left) + ' kaldı.', 'warn', { force: true }); }
            if (!session.warned.m && session.left <= 60) { session.warned.m = true; U.toast('Son 1 dakika! Sonuç cümleni yaz.', 'warn', { force: true }); }
            if (session.left === 0) {
              if (session.auto) { U.toast('Süre doldu — yazın otomatik teslim edildi.', 'warn', { force: true }); submit(true); return; }
              msg.innerHTML = '<div class="notice bad" style="margin-bottom:12px">' + icon('alert') + '<div><b>Süre doldu.</b> Yazmaya devam edebilirsin ama süre aşımı raporda belirtilecek.</div></div>';
            }
          } else session.over++;
          clock.textContent = session.left > 0 ? U.fmtTime(session.left) : '+' + U.fmtTime(session.over);
          clock.classList.toggle('low', session.left <= 60);
        }, 1000);
        root.querySelector('[data-x="pause"]').addEventListener('click', e => {
          paused = !paused;
          e.currentTarget.innerHTML = icon(paused ? 'play' : 'pause') + (paused ? 'Devam et' : 'Duraklat');
          ed.readonly(paused);
          msg.innerHTML = paused ? '<div class="notice info" style="margin-bottom:12px">' + icon('info') + '<div>Sınav duraklatıldı. Gerçek sınavda duraklatma yoktur; bu özellik yalnızca pratik içindir.</div></div>' : '';
        });
        root.querySelector('[data-x="submit"]').addEventListener('click', async () => {
          if (session.left > 0) {
            const ok = await U.confirm({ title: 'Teslim edilsin mi?', message: 'Hâlâ ' + U.fmtTime(session.left) + ' süren var. Şimdi teslim etmek istiyor musun?', confirmLabel: 'Teslim et' });
            if (!ok) return;
          }
          submit(false);
        });
      }
      function analyseExam(text) {
        const m = session.mode;
        if (m.type === 'email') {
          const p = parseEmailText(text);
          return { a: EWP.analyzer.analyze(p.body || text, { type: 'email', level: m.level, tone: /note|flatmate|classmate|neighbour/i.test(session.prompt) ? 'informal' : 'formal', topic: { q: session.prompt }, target: m.words, emailFields: p.fields }), fields: p.fields };
        }
        return { a: EWP.analyzer.analyze(text, { type: m.type, level: m.level, essayType: m.id === 'advanced' || m.type === 'essay' ? (/advantages|disadvantages/i.test(session.prompt) ? 'advantages' : /discuss both/i.test(session.prompt) ? 'discussion' : /problem|solution|measures/i.test(session.prompt) ? 'problem' : 'opinion') : undefined, topic: { q: session.prompt }, target: m.words }) };
      }
      function saveExam(partial) {
        const text = ed.get();
        if (!text.trim()) return null;
        let res = null;
        try { if (U.countWords(text) >= 20) res = analyseExam(text); } catch (e) { res = null; }
        const a = res && res.a;
        const rec = Object.assign({ id: session.id, kind: 'exam', examType: session.mode.id === 'advanced' ? 'advanced' : session.mode.type === 'email' ? 'email' : session.mode.type, examName: session.mode.name, title: (partial ? '(Yarım) ' : '') + session.prompt.slice(0, 70) + (session.prompt.length > 70 ? '…' : ''), prompt: session.prompt, level: session.mode.level, text: text, words: U.countWords(text), seconds: session.used, overtime: session.over, minutes: session.mode.minutes, draft: !!partial }, ST.recordFrom(a));
        return { rec: ST.saveWriting(rec, a), a: a };
      }
      function submit(auto) {
        if (finished) return;
        finished = true;
        clearInterval(timerIv);
        EWP.app.setGuard(null);
        const text = ed.get();
        if (!text.trim()) { U.toast('Boş metin teslim edildi; rapor oluşturulamadı.', 'warn'); ed.destroy(); lobby(); return; }
        const r = saveExam(false);
        report(r ? r.a : null, auto);
      }
      function report(a, auto) {
        const m = session.mode;
        const text = ed.get();
        const words = U.countWords(text);
        ed.destroy(); ed = null;
        const timeLine = 'Kullanılan süre: <b>' + U.fmtTime(session.used) + '</b> / ' + m.minutes + ':00' + (session.over ? ' · <span class="delta-down">Süre aşımı: ' + U.fmtTime(session.over) + '</span>' : '') + (auto ? ' · Otomatik teslim' : '');
        const wpm = session.used ? Math.round(words / (session.used / 60)) : 0;
        const fit = words < m.words[0] ? 'Hedefin altında (' + (m.words[0] - words) + ' kelime eksik)' : words > m.words[1] ? 'Hedefin üstünde (' + (words - m.words[1]) + ' kelime fazla)' : 'Hedef aralıkta ✓';
        root.innerHTML = '<div class="page-intro"><div><h1>Sınav Raporu</h1><p>' + esc(m.name) + ' · ' + m.level + ' · ' + esc(session.prompt) + '</p></div><div class="row"><button class="btn" data-x="again">' + icon('reset') + 'Yeni sınav</button><a class="btn" href="#/archive">' + icon('archive') + 'Arşivde gör</a></div></div>' +
          '<div class="grid grid-4"><div class="stat"><div class="k">Kelime</div><div class="v">' + words + '</div><div class="s">' + fit + '</div></div><div class="stat"><div class="k">Süre</div><div class="v">' + U.fmtTime(session.used) + '</div><div class="s">' + m.minutes + ' dakikalık sınav</div></div><div class="stat"><div class="k">Yazma hızı</div><div class="v">' + wpm + '</div><div class="s">kelime / dakika</div></div><div class="stat"><div class="k">Genel puan</div><div class="v">' + (a ? a.overall : '—') + '</div><div class="s">' + (a ? 'Tahmini seviye: ' + esc(a.cefr.label) : 'Analiz için en az 20 kelime gerekir') + '</div></div></div>' +
          '<p class="small" style="margin-top:10px">' + timeLine + '</p>' +
          (a ? '<div class="card" style="margin-top:12px"><h3>Zaman yönetimi</h3><p class="small">' + esc(session.used < m.minutes * 60 * 0.6 ? 'Süren bol kaldı. Kalan zamanı yazını gözden geçirmek (gramer, bağlaç, tekrar) için kullanabilirdin.' : session.over ? 'Süreyi aştın. Gerçek sınavda planlamaya en fazla 2–3 dakika ayır ve paragraf başına süre hedefi koy.' : 'Süreyi verimli kullandın.') + '</p></div><div data-analysis></div>' : '');
        if (a) U.renderAnalysis(root.querySelector('[data-analysis]'), a, { text: text });
        root.querySelector('[data-x="again"]').addEventListener('click', lobby);
      }
      lobby();
      return () => { clearInterval(timerIv); if (ed) ed.destroy(); EWP.app.setGuard(null); };
    }
  };

  /* ───────────────────────── BEFORE & AFTER ───────────────────────── */
  EWP.views.improve = {
    title: 'Before & After',
    render(root) {
      const src = EWP.improveSource || null;
      EWP.improveSource = null;
      root.innerHTML = '<div class="page-intro"><div><h1>Before & After</h1><p>Metnini B2 ve C1 seviyesine yaklaştıran öneriler. Her değişikliğin nedeni Türkçe açıklanır.</p></div></div>' +
        '<div class="notice warn" style="margin-bottom:14px">' + icon('info') + '<div><b>Önemli:</b> Bu özellik bir yapay zekâ değildir. Önceden tanımlanmış dönüşüm kurallarıyla (kelime yükseltme, bağlaç çeşitlendirme, güvenli gramer düzeltmeleri) çalışır ve sınırlıdır. Anlamı korumaya çalışır, ancak her öneriyi okuyup bağlama uyup uymadığına sen karar vermelisin.</div></div>' +
        '<div class="card"><div class="row between"><label class="label" for="ba-in">Orijinal metin</label><div class="row"><button class="btn btn-sm" data-x="load">' + icon('archive') + 'Arşivden yükle</button><button class="btn btn-sm" data-x="sample">Örnek B1 metni</button></div></div>' +
        '<textarea class="textarea" id="ba-in" style="min-height:180px;margin-top:8px;font-size:15.5px;line-height:1.6" placeholder="Geliştirmek istediğin metni buraya yapıştır veya yaz."></textarea>' +
        '<div class="action-bar"><button class="btn btn-primary" data-x="run">' + icon('wand') + 'B2 ve C1 sürümlerini oluştur</button><span class="small muted" data-count></span></div></div><div data-out style="margin-top:16px"></div>';
      const ta = root.querySelector('#ba-in'), out = root.querySelector('[data-out]');
      const cnt = () => { root.querySelector('[data-count]').textContent = U.countWords(ta.value) + ' kelime'; };
      ta.addEventListener('input', cnt);
      if (src) ta.value = src.text;
      cnt();
      function markHtml(s) { return esc(s).replace(/\u0001/g, '<mark>').replace(/\u0002/g, '</mark>'); }
      function run() {
        const text = ta.value.trim();
        if (U.countWords(text) < 10) { U.toast('En az 10 kelimelik bir metin gir.', 'warn'); return; }
        let b2, c1;
        try { b2 = EWP.analyzer.improve(text, 'B2'); c1 = EWP.analyzer.improve(text, 'C1'); } catch (e) { U.toast('Dönüşüm sırasında bir sorun oluştu: ' + e.message, 'bad'); return; }
        const T = U.tabsHtml([['compare', 'Yan yana'], ['B2', 'B2 sürümü (' + b2.totalChanges + ' değişiklik)'], ['C1', 'C1 sürümü (' + c1.totalChanges + ' değişiklik)']], 'compare');
        const detail = res => res.totalChanges ? res.sentences.filter(s => s.changes.length).map(s => '<div class="ba-sentence"><div class="orig"><b>Önce:</b> ' + esc(s.orig) + '</div><div class="out"><b>Sonra:</b> ' + markHtml(s.out) + '</div>' +
          s.changes.map(c => '<div class="change"><div class="ft"><s>' + esc(c.from) + '</s> → <ins>' + esc(c.to) + '</ins> <span class="pill ' + (c.kind === 'grammar' ? 'bad' : 'info') + '" style="font-size:11px">' + (c.kind === 'grammar' ? 'Gramer düzeltmesi' : 'Üslup / seviye') + '</span></div><div>' + esc(c.tr) + '</div>' + (c.purpose ? '<div class="muted">Amaç: ' + esc(c.purpose) + '</div>' : '') + (c.alts && c.alts.length ? '<div class="muted">Alternatifler: ' + c.alts.map(esc).join(', ') + '</div>' : '') + '</div>').join('') + '</div>').join('')
          : '<div class="empty"><h3>Önerilecek değişiklik bulunamadı</h3><p>Metnin zaten bu seviyeye uygun ifadeler içeriyor olabilir ya da kural setinin kapsamı dışında kalıyor. Analiz panelindeki önerilere de göz at.</p></div>';
        const full = res => '<div class="row" style="margin-bottom:10px"><button class="btn btn-sm" data-copy="' + res.level + '">' + icon('copy') + 'Kopyala</button><button class="btn btn-sm" data-dl="' + res.level + '">' + icon('download') + 'TXT indir</button></div><div class="sample-text" style="font-family:var(--font);font-size:15px">' + res.sentences.reduce((acc, s, i, arr) => acc + markHtml(s.out) + (i < arr.length - 1 ? (arr[i + 1].para !== s.para ? '\n\n' : ' ') : ''), '').replace(/\n\n/g, '<br><br>') + '</div><h3 style="margin-top:16px">Değişikliklerin açıklaması</h3>' + detail(res);
        out.innerHTML = '<div class="card">' + T.bar +
          T.panel('compare', '<div class="grid grid-3"><div><h3>Orijinal</h3><div class="sample-text" style="font-family:var(--font);font-size:14.5px">' + esc(text).replace(/\n\s*\n/g, '<br><br>') + '</div><p class="small muted">' + U.countWords(text) + ' kelime</p></div>' +
            '<div><h3>B2</h3><div class="sample-text" style="font-family:var(--font);font-size:14.5px">' + esc(b2.text).replace(/\n\s*\n/g, '<br><br>') + '</div><p class="small muted">' + U.countWords(b2.text) + ' kelime · ' + b2.totalChanges + ' değişiklik</p></div>' +
            '<div><h3>C1</h3><div class="sample-text" style="font-family:var(--font);font-size:14.5px">' + esc(c1.text).replace(/\n\s*\n/g, '<br><br>') + '</div><p class="small muted">' + U.countWords(c1.text) + ' kelime · ' + c1.totalChanges + ' değişiklik</p></div></div>') +
          T.panel('B2', full(b2)) + T.panel('C1', full(c1)) + '</div>';
        U.tabs(out);
        const map = { B2: b2, C1: c1 };
        out.querySelectorAll('[data-copy]').forEach(b => b.addEventListener('click', () => U.copyText(map[b.dataset.copy].text).then(ok => U.toast(ok ? b.dataset.copy + ' sürümü kopyalandı.' : 'Kopyalanamadı.', ok ? 'good' : 'warn'))));
        out.querySelectorAll('[data-dl]').forEach(b => b.addEventListener('click', () => U.download('improved-' + b.dataset.dl.toLowerCase() + '.txt', map[b.dataset.dl].text)));
        out.scrollIntoView({ behavior: 'smooth' });
      }
      root.addEventListener('click', async e => {
        const b = e.target.closest('[data-x]'); if (!b) return;
        if (b.dataset.x === 'run') run();
        else if (b.dataset.x === 'sample') {
          if (ta.value.trim() && !(await U.confirm({ title: 'Metin değiştirilsin mi?', message: 'Kutudaki metin örnek metinle değiştirilecek. (Kutudaki metin arşivde değilse kaybolur.)', confirmLabel: 'Değiştir' }))) return;
          ta.value = 'Nowadays technology is very important in our lives. A lot of people use smartphones every day. I think technology is good because it makes life easy. For example, we can buy things online and we can talk with our friends. But there are some bad things. Some people use their phones too much and they don\'t sleep enough. In conclusion, technology is good but we should use it carefully.';
          cnt();
        } else if (b.dataset.x === 'load') {
          const list = L.docs.list().filter(w => w.text && w.text.trim()).slice(0, 30);
          if (!list.length) { U.toast('Arşivde henüz yazı yok.', 'warn'); return; }
          const id = await U.modal({ title: 'Arşivden yazı seç', size: 'lg', body: '<ul class="list">' + list.map(w => '<li class="recent-item"><div><div class="t">' + esc(w.title) + '</div><div class="small muted">' + esc(L.docs.KIND_NAMES[w.kind] || w.kind) + ' · ' + w.words + ' kelime · ' + U.fmtDate(w.updatedAt) + '</div></div><button class="btn btn-sm" data-pick="' + esc(w.id) + '">Seç</button></li>').join('') + '</ul>',
            onOpen: (dlg, close) => dlg.querySelectorAll('[data-pick]').forEach(x => x.addEventListener('click', () => close(x.dataset.pick))) });
          if (id) { ta.value = L.docs.get(id).text; cnt(); }
        }
      });
      if (src) run();
      return null;
    }
  };
})();
