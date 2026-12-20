/* ==========================================================================
   app.js — application shell, hash router, Dashboard, My Archive,
   Settings (data management) and first-launch onboarding.
   ========================================================================== */
(function () {
  'use strict';
  const D = EWP.data, S = EWP.store, U = EWP.ui, L = EWP.learn, V = EWP.vocab, ST = EWP.studio;
  const { esc, icon } = U;

  const NAV = [
    ['Çalış', null],
    ['dashboard', 'Dashboard', 'dashboard'],
    ['essay', 'Essay Studio', 'pen'],
    ['email', 'Email & Note Studio', 'mail'],
    ['paragraph', 'Paragraph Lab', 'paragraph'],
    ['exam', 'Exam Simulator', 'clock'],
    ['improve', 'Before & After', 'wand'],
    ['Öğren', null],
    ['vocabulary', 'Vocabulary Center', 'cards'],
    ['phrases', 'Phrase Library', 'list'],
    ['grammar', 'Grammar & Error Center', 'checkCircle'],
    ['guide', 'Writing Guide', 'book'],
    ['progress', 'Personal Learning Center', 'target'],
    ['Kayıtlar', null],
    ['archive', 'My Archive', 'archive'],
    ['settings', 'Settings', 'settings']
  ];

  /* ───────────────────────── Theme ───────────────────────── */
  const mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  function applyTheme() {
    const t = S.get('settings').theme;
    const dark = t === 'dark' || (t === 'system' && mq && mq.matches);
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
    const b = document.getElementById('theme-btn');
    if (b) { b.innerHTML = icon(dark ? 'sun' : 'moon'); b.setAttribute('aria-label', dark ? 'Açık temaya geç' : 'Koyu temaya geç'); b.title = b.getAttribute('aria-label'); }
  }
  if (mq && mq.addEventListener) mq.addEventListener('change', applyTheme);

  /* ───────────────────────── Shell ───────────────────────── */
  function shell() {
    document.getElementById('app').innerHTML =
      '<a class="skip-link" href="#main">İçeriğe geç</a>' +
      '<div class="app"><aside class="sidebar" id="sidebar" aria-label="Ana menü">' +
      '<a class="brand" href="#/dashboard"><span class="brand-mark" aria-hidden="true">EW</span><span><span class="brand-name">English Writing</span><br><span class="brand-sub">Learning Platform</span></span></a>' +
      '<nav class="nav" aria-label="Modüller">' + NAV.map(n => n[1] === null ? '<div class="nav-group">' + n[0] + '</div>' : '<a href="#/' + n[0] + '" data-nav="' + n[0] + '">' + icon(n[2]) + '<span>' + n[1] + '</span>' + (n[0] === 'vocabulary' ? '<span class="badge-count" data-due hidden></span>' : '') + '</a>').join('') + '</nav>' +
      '<div class="sidebar-foot">Çevrimdışı çalışır · Veriler yalnızca bu tarayıcıda saklanır.<br><a href="#/settings">Yedek al →</a></div></aside>' +
      '<div class="scrim" id="scrim"></div>' +
      '<div class="main"><header class="topbar"><button class="icon-btn menu-btn" id="menu-btn" aria-label="Menüyü aç" aria-controls="sidebar" aria-expanded="false">' + icon('menu') + '</button>' +
      '<span class="page-title" id="page-title"></span><span class="spacer"></span>' +
      '<span class="chip-stat hide-sm" id="chip-level" title="Varsayılan seviye ve hedef"></span>' +
      '<a class="chip-stat" id="chip-streak" href="#/progress" title="Günlük seri"></a>' +
      '<a class="chip-stat" id="chip-xp" href="#/progress" title="Toplam XP"></a>' +
      '<button class="icon-btn" id="theme-btn"></button></header>' +
      '<main class="content" id="main" tabindex="-1"></main></div></div>' +
      '<div class="toasts" id="toasts" aria-live="polite" aria-atomic="false"></div>';
    const sb = document.getElementById('sidebar'), scrim = document.getElementById('scrim'), mb = document.getElementById('menu-btn');
    const setMenu = on => { sb.classList.toggle('open', on); scrim.classList.toggle('open', on); mb.setAttribute('aria-expanded', on); };
    mb.addEventListener('click', () => setMenu(!sb.classList.contains('open')));
    scrim.addEventListener('click', () => setMenu(false));
    sb.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && sb.classList.contains('open')) setMenu(false); });
    document.getElementById('theme-btn').addEventListener('click', () => {
      const dark = document.documentElement.getAttribute('data-theme') === 'dark';
      S.update('settings', s => { s.theme = dark ? 'light' : 'dark'; });
      applyTheme();
    });
    applyTheme();
  }
  function refreshChrome() {
    const g = S.get('game'), sk = L.streak(), st = S.get('settings'), due = V.stats().due;
    const cs = document.getElementById('chip-streak');
    if (!cs) return;
    cs.innerHTML = icon('flame') + sk.current + ' gün';
    cs.style.color = sk.activeToday ? 'var(--warn)' : '';
    document.getElementById('chip-xp').innerHTML = icon('star') + g.xp + ' XP';
    document.getElementById('chip-level').innerHTML = esc(st.level) + ' → ' + esc(st.targetLevel);
    const b = document.querySelector('[data-due]');
    if (b) { b.hidden = !due; b.textContent = due; b.setAttribute('aria-label', due + ' kelime tekrar bekliyor'); }
  }

  /* ───────────────────────── Router ───────────────────────── */
  let cleanup = null, guard = null, current = null, navigating = false, lastHash = '';
  function parse() {
    const h = location.hash.replace(/^#\/?/, '');
    const [path, q] = h.split('?');
    const params = {};
    (q || '').split('&').filter(Boolean).forEach(p => { const [k, v] = p.split('='); params[decodeURIComponent(k)] = decodeURIComponent(v || ''); });
    return { name: path || 'dashboard', params: params };
  }
  async function route() {
    if (navigating) return;
    const r = parse();
    if (guard && location.hash !== lastHash) {
      navigating = true;
      const ok = await guard();
      navigating = false;
      if (!ok) { history.replaceState(null, '', lastHash || '#/dashboard'); return; }
    }
    const view = EWP.views[r.name];
    if (!view) { location.replace('#/dashboard'); return; }
    if (cleanup) { try { cleanup(); } catch (e) { /* ignore */ } cleanup = null; }
    guard = null;
    current = r.name; lastHash = location.hash || '#/dashboard';
    document.querySelectorAll('[data-nav]').forEach(a => { if (a.dataset.nav === r.name) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    document.getElementById('page-title').textContent = view.title;
    document.title = view.title + ' · English Writing & Learning Platform';
    const main = document.getElementById('main');
    main.innerHTML = '';
    // a fresh container per page, so event listeners never pile up between routes
    const page = document.createElement('div');
    page.className = 'page page-' + r.name;
    main.appendChild(page);
    try {
      cleanup = view.render(page, r.params) || null;
    } catch (e) {
      console.error(e);
      page.innerHTML = '<div class="notice bad">' + icon('alert') + '<div><b>Bu sayfa yüklenirken bir sorun oluştu.</b><div class="small">' + esc(e.message) + '</div><div class="small">Verilerin güvende. Sayfayı yenilemeyi veya Dashboard’a dönmeyi dene.</div></div></div>';
    }
    window.scrollTo(0, 0);
    main.focus({ preventScroll: true });
    refreshChrome();
  }
  function setGuard(fn) { guard = fn; }
  window.addEventListener('beforeunload', e => {
    if (cleanup && current) { /* views flush their autosave in cleanup */ }
    if (guard) { e.preventDefault(); e.returnValue = ''; }
  });
  window.addEventListener('pagehide', () => { if (cleanup) try { cleanup(); cleanup = null; } catch (e) { /* ignore */ } });

  /* Insert a phrase/word into the most recent studio draft (from the libraries) */
  function insertIntoDraft(text) {
    const all = ST.drafts.all();
    const kinds = ['essay', 'email', 'paragraph'].filter(k => all[k]);
    if (!kinds.length) {
      ST.drafts.set('essay', { docId: S.uid('w'), text: text + ' ', topicId: (D.topics.find(t => t.demo) || D.topics[0]).id, title: (D.topics.find(t => t.demo) || D.topics[0]).title, level: S.get('settings').level, caret: text.length + 1 });
      ST.decided.essay = true;
      return { title: 'Essay', route: '#/essay' };
    }
    kinds.sort((a, b) => (all[a].updatedAt || '') < (all[b].updatedAt || '') ? 1 : -1);
    const k = kinds[0], d = all[k];
    const t = d.text || '';
    const pos = typeof d.caret === 'number' && d.caret <= t.length ? d.caret : t.length;
    const before = t.slice(0, pos), after = t.slice(pos);
    const ins = (before && !/\s$/.test(before) ? ' ' : '') + text + (after && !/^[\s.,;:!?]/.test(after) ? ' ' : (after ? '' : ' '));
    ST.drafts.set(k, { text: before + ins + after, caret: pos + ins.length });
    ST.decided[k] = true;
    return { title: { essay: 'Essay', email: 'E-posta', paragraph: 'Paragraf' }[k], route: '#/' + k };
  }

  /* ───────────────────────── DASHBOARD ───────────────────────── */
  EWP.views.dashboard = {
    title: 'Dashboard',
    render(root) {
      const st = S.get('settings'), g = S.get('game'), sk = L.streak(), lv = L.levelInfo(g.xp);
      const ws = L.docs.list(), vs = V.stats(), ch = L.challenge(), today = L.day();
      const scored = ws.filter(w => typeof w.score === 'number' && !w.draft);
      const avg5 = scored.slice(0, 5);
      const avg = avg5.length ? Math.round(avg5.reduce((s, w) => s + w.score, 0) / avg5.length) : null;
      const demo = D.topics.find(t => t.demo);
      const draft = ST.drafts.get('essay');
      const rec = L.recurring(5).filter(r => !r.resolvedAt).slice(0, 3);
      const due = V.due(5);
      const w = L.weeklyReport();
      const minutesToday = Math.round(today.seconds / 60);
      const greetingHour = new Date().getHours();
      const hello = greetingHour < 12 ? 'Günaydın' : greetingHour < 18 ? 'İyi günler' : 'İyi akşamlar';
      const chRoute = ch.kind === 'email' ? '#/email?challenge=today' : '#/paragraph?challenge=today';
      root.innerHTML =
        '<div class="page-intro"><div><h1>' + hello + '! 👋</h1><p>Seviye: <b>' + esc(st.level) + '</b> · Hedef: <b>' + esc(st.targetLevel) + '</b> · ' + U.fmtDate(S.today()) + '</p></div><div class="row"><a class="btn btn-primary" href="#/essay">' + icon('pen') + 'Yazmaya başla</a><a class="btn" href="#/vocabulary?tab=review">' + icon('cards') + 'Kelime tekrarı' + (vs.due ? ' (' + vs.due + ')' : '') + '</a></div></div>' +
        '<div class="hero"><div class="card challenge"><span class="tag">' + icon('target', '') + ' Günün Görevi · +' + ch.xp + ' XP</span><h2>' + esc(ch.title) + '</h2><p style="margin:0">' + esc(ch.prompt) + '</p><p class="small muted" style="margin:4px 0 0">' + esc(ch.tr) + '</p>' +
        '<div class="kv"><span>Seviye: <b>' + ch.level + '</b></span><span>Kelime: <b>' + ch.words[0] + '–' + ch.words[1] + '</b></span><span>Süre: <b>' + ch.minutes + ' dk</b></span><span>Tür: <b>' + (ch.kind === 'email' ? 'E-posta' : ch.kind === 'note' ? 'Kısa not' : 'Paragraf') + '</b></span></div>' +
        (ch.done ? '<span class="pill good">✓ Bugünün görevi tamamlandı</span>' : '<a class="btn btn-primary" href="' + chRoute + '">' + icon('play') + 'Göreve başla</a>') + '</div>' +
        '<div class="card"><h3>Bugünkü hedefler</h3>' +
        goal('Yazılan kelime', today.words, st.dailyWords, '') + goal('Aktif yazma süresi', minutesToday, st.dailyMinutes, ' dk') + goal('Kelime tekrarı', V.reviewedToday(), st.dailyReviews, '') +
        '<div class="row between small"><span>' + icon('flame') + ' Seri: <b>' + sk.current + ' gün</b> (en uzun ' + sk.max + ')</span><span>Lv ' + lv.level + ' · ' + lv.into + '/' + lv.need + ' XP</span></div></div></div>' +
        '<div class="stats-grid">' +
        stat('pen', 'Kayıtlı yazı', ws.filter(x => !x.draft).length, ws.filter(x => x.draft).length ? ws.filter(x => x.draft).length + ' taslak arşivde' : 'Essay, e-posta, paragraf, sınav') +
        stat('stack', 'Toplam kelime', L.docs.totalWords(), 'Arşivdeki tüm yazılar') +
        stat('chart', 'Ortalama puan', avg === null ? '—' : avg, avg === null ? 'Henüz puanlı yazı yok' : 'Son ' + avg5.length + ' yazı') +
        stat('cards', 'Kelime defteri', vs.total, vs.mastered + ' öğrenildi · ' + vs.due + ' tekrar bekliyor') + '</div>' +
        '<div class="grid grid-2" style="margin-top:16px">' +
        '<div class="card"><div class="card-head"><h2>' + (draft && draft.text && draft.text.trim() ? 'Devam et' : 'Demo görev') + '</h2>' + (draft && draft.text && draft.text.trim() ? '<span class="pill">Taslak</span>' : '<span class="pill warn">Başlangıç</span>') + '</div>' +
        (draft && draft.text && draft.text.trim() ? '<p><b>' + esc(draft.title || 'Essay') + '</b></p><p class="small muted">' + U.countWords(draft.text) + ' kelime · son değişiklik ' + U.fmtDate(draft.updatedAt, true) + '</p><a class="btn btn-primary" href="#/essay">' + icon('pen') + 'Yazmaya devam et</a>'
          : '<p><b>Opinion Essay:</b> ' + esc(demo.q) + '</p><div class="kv"><span>Seviye: <b>B1</b></span><span>Hedef: <b>B2</b></span><span>Kelime: <b>180–220</b></span><span>Süre: <b>20 dk</b></span></div><a class="btn btn-primary" href="#/essay?topic=' + demo.id + '">' + icon('play') + 'Demo görevi başlat</a>') + '</div>' +
        '<div class="card"><div class="card-head"><h2>Bugünkü kelime tekrarları</h2><a class="btn btn-sm" href="#/vocabulary?tab=review">Tümü</a></div>' +
        (due.length ? '<ul class="list">' + due.map(e => { const i = V.find(e.word) || { tr: '' }; return '<li class="row between"><span><b>' + esc(e.word) + '</b> <span class="muted small">' + esc(i.tr) + '</span></span><span class="pill status-' + V.statusOf(e.stage) + '">' + V.STATUS[V.statusOf(e.stage)] + '</span></li>'; }).join('') + '</ul>'
          : '<p class="muted small">' + (vs.total ? 'Bugün tekrar edilecek kelime yok. Harika!' : 'Defterinde henüz kelime yok. Vocabulary Center’dan kelime ekleyerek aralıklı tekrara başla.') + '</p>' + (vs.total ? '' : '<a class="btn btn-sm" href="#/vocabulary">Kelime ekle</a>')) + '</div></div>' +
        '<div class="card" style="margin-top:16px"><div class="card-head"><h2>7 becerideki ilerleme</h2><a class="btn btn-sm" href="#/progress">Detay</a></div><div data-skills></div></div>' +
        '<div class="grid grid-2" style="margin-top:16px"><div class="card"><div class="card-head"><h2>Haftalık rapor</h2><span class="small muted">son 7 gün</span></div><div data-week></div>' +
        '<div class="row small" style="margin-top:10px;gap:16px"><span>Kelime: <b>' + w.words + '</b></span><span>Süre: <b>' + w.minutes + ' dk</b></span><span>Yazı: <b>' + w.writings + '</b></span><span>Ort. puan: <b>' + (w.avgScore === null ? '—' : w.avgScore) + '</b></span><span>Aktif gün: <b>' + w.activeDays + '/7</b></span></div></div>' +
        '<div class="card"><div class="card-head"><h2>Dikkat etmen gereken hatalar</h2><a class="btn btn-sm" href="#/grammar">Hata merkezi</a></div>' +
        (rec.length ? rec.map(r => '<div class="notice warn" style="margin-bottom:8px">' + icon('alert') + '<div><b>' + esc(r.title) + '</b><div class="small">' + esc(r.message) + '</div></div></div>').join('') : '<p class="muted small">' + (L.docsByDate().length ? 'Son yazılarında tekrarlayan bir hata yok. 👏' : 'Yazılarını analiz ettikçe tekrarlayan hataların burada görünecek.') + '</p>') + '</div></div>' +
        '<div class="card" style="margin-top:16px"><div class="card-head"><h2>Son yazılar</h2><a class="btn btn-sm" href="#/archive">Arşiv</a></div>' +
        (ws.length ? '<ul class="list">' + ws.slice(0, 5).map(x => '<li class="recent-item"><div><div class="t">' + esc(x.title) + (x.draft ? ' <span class="pill">Taslak</span>' : '') + '</div><div class="small muted">' + esc(L.docs.KIND_NAMES[x.kind] || x.kind) + ' · ' + esc(x.level || '') + ' · ' + (x.words || 0) + ' kelime · ' + U.fmtDate(x.updatedAt, true) + '</div></div>' + (typeof x.score === 'number' ? '<span class="pill ' + U.scoreClass(x.score) + '">' + x.score + '/100</span>' : '') + '</li>').join('') + '</ul>' : '<p class="muted small">Henüz kayıtlı yazın yok. İlk yazını kaydettiğinde burada görünecek.</p>') + '</div>';
      EWP.centers.skillCharts(root.querySelector('[data-skills]'), L.skillHistory(12));
      U.columnChart(root.querySelector('[data-week]'), { values: w.days.map(d => d.words), labels: w.days.map(d => U.WEEKDAYS[S.parseDay(d.date).getDay()]), titles: w.days.map(d => U.fmtDate(d.date)), name: 'Son 7 gün yazılan kelime', unit: ' kelime' });
      return null;
    }
  };
  function goal(label, v, target, unit) {
    const pct = target ? 100 * v / target : 0;
    return '<div class="goal-row"><span>' + label + '</span><b>' + v + unit + ' / ' + target + unit + (pct >= 100 ? ' ✓' : '') + '</b>' + U.progressBar(pct, pct >= 100 ? 'good' : '') + '</div>';
  }
  function stat(ic, k, v, s) { return '<div class="stat"><div class="k">' + icon(ic) + esc(k) + '</div><div class="v">' + esc(v) + '</div><div class="s">' + esc(s) + '</div></div>'; }

  /* ───────────────────────── MY ARCHIVE ───────────────────────── */
  function writingTxt(w) {
    const head = [w.title, (L.docs.KIND_NAMES[w.kind] || w.kind) + ' · ' + (w.level || '') + ' · ' + U.fmtDate(w.updatedAt, true), w.prompt ? 'Task: ' + w.prompt : '', typeof w.score === 'number' ? 'Score: ' + w.score + '/100 · Estimated level: ' + (w.cefr || '—') : ''].filter(Boolean).join('\n');
    let body = w.text;
    if (w.kind === 'email' && w.fields) {
      const f = w.fields;
      body = [f.to ? 'To: ' + f.to : '', f.subject ? 'Subject: ' + f.subject : '', '', f.greeting || '', '', w.text, '', f.closing || '', f.signature || ''].join('\n').replace(/\n{3,}/g, '\n\n').trim();
    }
    return head + '\n\n' + body + (w.note ? '\n\n---\nNote: ' + w.note : '') + '\n';
  }
  EWP.views.archive = {
    title: 'My Archive',
    render(root) {
      const f = { q: '', kind: 'all', level: 'all', sort: 'new' };
      root.innerHTML = '<div class="page-intro"><div><h1>My Archive</h1><p>Tüm yazıların, notların, puanların ve düzenleme geçmişi. Ara, filtrele, düzenle, karşılaştır veya dışa aktar.</p></div></div>' +
        '<div data-drafts></div>' +
        '<div class="card"><div class="row" style="margin-bottom:12px"><div style="flex:1;min-width:200px"><label class="sr-only" for="ar-q">Arşivde ara</label><input class="input" id="ar-q" placeholder="Başlık, metin veya notlarda ara…"></div>' +
        '<label class="sr-only" for="ar-k">Tür</label><select class="select" id="ar-k" style="width:auto"><option value="all">Tüm türler</option>' + Object.keys(L.docs.KIND_NAMES).map(k => '<option value="' + k + '">' + esc(L.docs.KIND_NAMES[k]) + '</option>').join('') + '<option value="draft">Yalnızca taslaklar</option></select>' +
        '<label class="sr-only" for="ar-l">Seviye</label><select class="select" id="ar-l" style="width:auto"><option value="all">Tüm seviyeler</option><option>B1</option><option>B2</option><option>C1</option></select>' +
        '<label class="sr-only" for="ar-s">Sırala</label><select class="select" id="ar-s" style="width:auto"><option value="new">En yeni</option><option value="old">En eski</option><option value="hi">Puan (yüksek)</option><option value="lo">Puan (düşük)</option><option value="words">Kelime sayısı</option><option value="title">Başlık (A–Z)</option></select></div><div data-list></div></div>';
      const $ = s => root.querySelector(s);
      function drafts() {
        const all = ST.drafts.all();
        const ks = Object.keys(all).filter(k => all[k] && all[k].text && all[k].text.trim() && (!L.docs.get(all[k].docId) || L.docs.get(all[k].docId).text !== all[k].text));
        $('[data-drafts]').innerHTML = ks.length ? '<div class="card" style="margin-bottom:16px"><h3>Kaydedilmemiş taslaklar (otomatik kayıt)</h3><ul class="list">' + ks.map(k => '<li class="recent-item"><div><div class="t">' + esc(all[k].title || ST.KIND_TITLE[k]) + '</div><div class="small muted">' + esc(ST.KIND_TITLE[k]) + ' · ' + U.countWords(all[k].text) + ' kelime · ' + U.fmtDate(all[k].updatedAt, true) + '</div></div><div class="row"><a class="btn btn-sm btn-primary" href="#/' + k + '" data-open-draft="' + k + '">Devam et</a><button class="btn btn-sm" data-arch-draft="' + k + '">Arşive taşı</button></div></li>').join('') + '</ul></div>' : '';
      }
      function list() {
        let items = L.docs.list().slice();
        if (f.kind === 'draft') items = items.filter(w => w.draft); else if (f.kind !== 'all') items = items.filter(w => w.kind === f.kind);
        if (f.level !== 'all') items = items.filter(w => w.level === f.level);
        if (f.q) items = items.filter(w => (w.title + ' ' + w.text + ' ' + (w.note || '') + ' ' + (w.prompt || '')).toLowerCase().indexOf(f.q) >= 0);
        const sc = w => typeof w.score === 'number' ? w.score : -1;
        items.sort({ new: (a, b) => a.updatedAt < b.updatedAt ? 1 : -1, old: (a, b) => a.updatedAt > b.updatedAt ? 1 : -1, hi: (a, b) => sc(b) - sc(a), lo: (a, b) => sc(a) - sc(b), words: (a, b) => (b.words || 0) - (a.words || 0), title: (a, b) => a.title.localeCompare(b.title) }[f.sort]);
        const total = L.docs.list().length;
        $('[data-list]').innerHTML = '<p class="small muted">' + items.length + ' / ' + total + ' kayıt</p>' + (items.length ? items.map(w =>
          '<div class="archive-item"><div><div class="row"><span class="t">' + esc(w.title) + '</span>' + (w.draft ? '<span class="pill">Taslak</span>' : '') + '</div>' +
          '<div class="row small" style="margin-top:3px"><span class="pill primary">' + esc(L.docs.KIND_NAMES[w.kind] || w.kind) + '</span>' + (w.level ? '<span class="pill lvl-' + w.level + '">' + w.level + '</span>' : '') + (typeof w.score === 'number' ? '<span class="pill ' + U.scoreClass(w.score) + '">' + w.score + '/100</span>' : '') + (w.cefr ? '<span class="pill">Tahmini: ' + esc(w.cefr) + '</span>' : '') + (w.issueCounts ? '<span class="pill">' + w.issueCounts.error + ' hata</span>' : '') + '<span class="muted">' + (w.words || 0) + ' kelime · ' + U.fmtDate(w.updatedAt, true) + (w.history && w.history.length ? ' · ' + w.history.length + ' eski sürüm' : '') + '</span></div>' +
          '<div class="snip">' + esc(w.text.slice(0, 260)) + '</div>' + (w.note ? '<div class="small" style="margin-top:4px">📝 ' + esc(w.note) + '</div>' : '') + '</div>' +
          '<div class="archive-actions"><button class="btn btn-sm" data-a="view" data-id="' + esc(w.id) + '">' + icon('eye') + 'Aç</button>' + (['essay', 'email', 'paragraph', 'challenge'].indexOf(w.kind) >= 0 ? '<button class="btn btn-sm" data-a="edit" data-id="' + esc(w.id) + '">' + icon('edit') + 'Düzenle</button>' : '') +
          '<button class="icon-btn" data-a="copy" data-id="' + esc(w.id) + '" title="Kopyala" aria-label="Kopyala">' + icon('copy') + '</button><button class="icon-btn" data-a="txt" data-id="' + esc(w.id) + '" title="TXT indir" aria-label="TXT indir">' + icon('download') + '</button><button class="icon-btn" data-a="json" data-id="' + esc(w.id) + '" title="JSON indir" aria-label="JSON indir">' + icon('file') + '</button><button class="icon-btn" data-a="del" data-id="' + esc(w.id) + '" title="Sil" aria-label="Sil" style="color:var(--bad)">' + icon('trash') + '</button></div></div>').join('')
          : '<div class="empty">' + icon('archive') + '<h3>' + (total ? 'Eşleşen kayıt yok' : 'Arşivin boş') + '</h3><p>' + (total ? 'Filtreleri değiştir.' : 'Studio’larda “Kaydet” dediğin her yazı burada saklanır.') + '</p></div>');
      }
      async function view(id) {
        const w = L.docs.get(id); if (!w) return;
        const hist = (w.history || []).slice().reverse();
        const body = '<div class="row" style="margin-bottom:8px"><span class="pill primary">' + esc(L.docs.KIND_NAMES[w.kind]) + '</span>' + (w.level ? '<span class="pill lvl-' + w.level + '">' + w.level + '</span>' : '') + (typeof w.score === 'number' ? '<span class="pill ' + U.scoreClass(w.score) + '">' + w.score + '/100</span>' : '<span class="pill">Puan yok</span>') + (w.cefr ? '<span class="pill">Tahmini seviye: ' + esc(w.cefr) + '</span>' : '') + '<span class="pill">' + (w.words || 0) + ' kelime</span>' + (w.issueCounts ? '<span class="pill bad">' + w.issueCounts.error + ' hata</span><span class="pill warn">' + w.issueCounts.check + ' kontrol et</span>' : '') + '</div>' +
          '<p class="small muted">Oluşturma: ' + U.fmtDate(w.createdAt, true) + ' · Son düzenleme: ' + U.fmtDate(w.updatedAt, true) + (w.seconds ? ' · Süre: ' + U.fmtTime(w.seconds) : '') + '</p>' +
          (w.prompt ? '<p class="small"><b>Görev:</b> ' + esc(w.prompt) + '</p>' : '') +
          (w.kind === 'email' && w.fields ? '<p class="small"><b>To:</b> ' + esc(w.fields.to || '—') + ' · <b>Subject:</b> ' + esc(w.fields.subject || '—') + ' · <b>Ton:</b> ' + esc(w.tone || '—') + '</p>' : '') +
          '<div class="sample-text" style="font-size:15px;max-height:300px;overflow:auto">' + (w.kind === 'email' && w.fields ? esc(w.fields.greeting || '') + '\n\n' : '') + esc(w.text) + (w.kind === 'email' && w.fields ? '\n\n' + esc(w.fields.closing || '') + '\n' + esc(w.fields.signature || '') : '') + '</div>' +
          (w.criteria ? '<h3 style="margin-top:14px">Kriterler</h3>' + w.criteria.map(c => '<div class="crit-bar"><span>' + esc(c.name) + '</span>' + U.progressBar(c.score) + '<b>' + c.score + '</b></div>').join('') : '') +
          (w.topIssues && w.topIssues.length ? '<h3 style="margin-top:14px">Tespit edilen hatalar</h3><ul class="bullets small">' + w.topIssues.map(i => '<li><b>' + esc(i.title) + ':</b> <s>' + esc(i.text) + '</s> → ' + esc(i.fix) + '</li>').join('') + '</ul>' : '') +
          '<div class="field" style="margin-top:14px"><label for="ar-note">Notun</label><textarea class="textarea" id="ar-note" placeholder="Bu yazı hakkında kendine bir not bırak…">' + esc(w.note || '') + '</textarea></div>' +
          '<h3 style="margin-top:14px">Düzenleme geçmişi</h3>' + (hist.length ? '<ul class="list small">' + hist.map((h, i) => '<li class="row between"><span>' + U.fmtDate(h.at, true) + ' · ' + (h.words || 0) + ' kelime' + (typeof h.score === 'number' ? ' · ' + h.score + '/100' : '') + '</span><button class="btn btn-sm" data-cmp="' + (hist.length - 1 - i) + '">' + icon('compare') + 'Şimdiki sürümle karşılaştır</button></li>').join('') + '</ul>' : '<p class="small muted">Bu yazının eski sürümü yok. Yazıyı düzenleyip tekrar kaydettiğinde önceki sürüm burada saklanır.</p>');
        await U.modal({
          title: w.title, size: 'lg', body: body,
          actions: [{ label: 'Kapat', value: null }, { label: 'Notu kaydet', cls: 'btn-primary', onClick: dlg => { L.docs.setNote(w.id, dlg.querySelector('#ar-note').value.trim()); U.toast('Not kaydedildi.', 'good'); list(); } }],
          onOpen: (dlg, close) => dlg.querySelectorAll('[data-cmp]').forEach(b => b.addEventListener('click', () => { close(null); compare(w, w.history[+b.dataset.cmp]); }))
        });
      }
      function wordDiff(a, b) {
        // simple LCS-based word diff for the side-by-side comparison
        const A = a.split(/(\s+)/), B = b.split(/(\s+)/);
        if (A.length * B.length > 4000000) return { left: esc(a), right: esc(b) };
        const n = A.length, m = B.length, dp = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
        for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) dp[i][j] = A[i] === B[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
        let i = 0, j = 0, left = '', right = '';
        while (i < n && j < m) {
          if (A[i] === B[j]) { left += esc(A[i]); right += esc(B[j]); i++; j++; }
          else if (dp[i + 1][j] >= dp[i][j + 1]) { left += /\S/.test(A[i]) ? '<mark style="background:var(--bad-soft)">' + esc(A[i]) + '</mark>' : esc(A[i]); i++; }
          else { right += /\S/.test(B[j]) ? '<mark style="background:var(--good-soft)">' + esc(B[j]) + '</mark>' : esc(B[j]); j++; }
        }
        while (i < n) { left += /\S/.test(A[i]) ? '<mark style="background:var(--bad-soft)">' + esc(A[i]) + '</mark>' : esc(A[i]); i++; }
        while (j < m) { right += /\S/.test(B[j]) ? '<mark style="background:var(--good-soft)">' + esc(B[j]) + '</mark>' : esc(B[j]); j++; }
        return { left: left, right: right };
      }
      function compare(w, old) {
        const d = wordDiff(old.text, w.text);
        const dw = (w.words || 0) - (old.words || 0);
        const ds = typeof w.score === 'number' && typeof old.score === 'number' ? w.score - old.score : null;
        U.modal({
          title: 'Sürüm karşılaştırma — ' + w.title, size: 'xl',
          body: '<div class="row" style="margin-bottom:10px"><span class="pill">Kelime farkı: <span class="' + (dw >= 0 ? 'delta-up' : 'delta-down') + '">' + (dw >= 0 ? '+' : '') + dw + '</span></span>' + (ds !== null ? '<span class="pill">Puan farkı: <span class="' + (ds >= 0 ? 'delta-up' : 'delta-down') + '">' + (ds >= 0 ? '+' : '') + ds + '</span></span>' : '') + '<span class="small muted">Kırmızı: çıkarılan · Yeşil: eklenen</span></div>' +
            '<div class="compare-grid"><div><h3>Eski sürüm <span class="small muted">' + U.fmtDate(old.at, true) + ' · ' + (old.words || 0) + ' kelime' + (typeof old.score === 'number' ? ' · ' + old.score + '/100' : '') + '</span></h3><div class="hl-text" style="max-height:60vh">' + d.left + '</div></div>' +
            '<div><h3>Güncel sürüm <span class="small muted">' + U.fmtDate(w.updatedAt, true) + ' · ' + (w.words || 0) + ' kelime' + (typeof w.score === 'number' ? ' · ' + w.score + '/100' : '') + '</span></h3><div class="hl-text" style="max-height:60vh">' + d.right + '</div></div></div>',
          actions: [{ label: 'Kapat', value: null }, { label: 'Eski sürümü kopyala', onClick: () => { U.copyText(old.text).then(ok => U.toast(ok ? 'Eski sürüm kopyalandı.' : 'Kopyalanamadı.', ok ? 'good' : 'warn')); return false; } }]
        });
      }
      async function edit(id) {
        const w = L.docs.get(id); if (!w) return;
        const kind = w.kind === 'challenge' ? 'paragraph' : w.kind;
        const cur = ST.drafts.get(kind);
        if (cur && cur.text && cur.text.trim() && cur.docId !== w.id) {
          const saved = L.docs.get(cur.docId);
          if (!saved || saved.text !== cur.text) {
            const ok = await U.confirm({ title: 'Açık taslak var', message: ST.KIND_TITLE[kind] + '’da kaydedilmemiş bir taslak var. Devam edersen bu taslak arşive “Taslak” olarak taşınacak.', confirmLabel: 'Taslağı arşive taşı ve düzenle' });
            if (!ok) return;
            ST.archiveDraft(kind, cur);
          }
        }
        const data = { docId: w.id, editingId: w.id, text: w.text, title: w.title, level: w.level, prompt: w.prompt, caret: w.text.length };
        if (kind === 'essay') Object.assign(data, { topicId: w.topicId, essayType: w.essayType, plan: w.plan || {} });
        if (kind === 'email') Object.assign(data, { fields: w.fields || {}, tone: w.tone, scenarioId: w.scenarioId });
        if (kind === 'paragraph') Object.assign(data, { taskId: w.taskId, kindOverride: w.kind });
        S.update('drafts', d => { d[kind] = Object.assign(data, { updatedAt: S.nowIso() }); });
        ST.decided[kind] = true;
        location.hash = '#/' + kind + (kind === 'essay' && w.topicId ? '?topic=' + w.topicId : kind === 'email' && w.scenarioId ? '?s=' + w.scenarioId : kind === 'paragraph' && w.taskId ? '?t=' + w.taskId : '');
      }
      root.addEventListener('click', async e => {
        const ad = e.target.closest('[data-arch-draft]');
        if (ad) { const k = ad.dataset.archDraft; ST.archiveDraft(k, ST.drafts.get(k)); ST.drafts.clear(k); U.toast('Taslak arşive taşındı.', 'good'); drafts(); list(); return; }
        const od = e.target.closest('[data-open-draft]'); if (od) { ST.decided[od.dataset.openDraft] = true; return; }
        const b = e.target.closest('[data-a]'); if (!b) return;
        const w = L.docs.get(b.dataset.id); if (!w) return;
        const a = b.dataset.a;
        if (a === 'view') view(w.id);
        else if (a === 'edit') edit(w.id);
        else if (a === 'copy') U.copyText(writingTxt(w)).then(ok => U.toast(ok ? 'Kopyalandı.' : 'Kopyalanamadı.', ok ? 'good' : 'warn'));
        else if (a === 'txt') U.download(U.slug(w.title) + '.txt', writingTxt(w));
        else if (a === 'json') U.download(U.slug(w.title) + '.json', JSON.stringify(w, null, 2), 'application/json');
        else if (a === 'del') {
          const ok = await U.confirm({ title: 'Yazı silinsin mi?', html: '<b>' + esc(w.title) + '</b> (' + (w.words || 0) + ' kelime' + (w.history && w.history.length ? ', ' + w.history.length + ' eski sürüm' : '') + ') kalıcı olarak silinecek. İstersen önce TXT/JSON olarak indir.', confirmLabel: 'Kalıcı olarak sil', danger: true });
          if (ok) {
            L.docs.remove(w.id);
            ['essay', 'email', 'paragraph'].forEach(k => { const d = ST.drafts.get(k); if (d && d.docId === w.id) ST.drafts.set(k, { docId: S.uid('w'), editingId: null }); });
            U.toast('Yazı silindi.'); list(); drafts();
          }
        }
      });
      $('#ar-q').addEventListener('input', U.debounce(e => { f.q = e.target.value.toLowerCase().trim(); list(); }, 200));
      $('#ar-k').addEventListener('change', e => { f.kind = e.target.value; list(); });
      $('#ar-l').addEventListener('change', e => { f.level = e.target.value; list(); });
      $('#ar-s').addEventListener('change', e => { f.sort = e.target.value; list(); });
      drafts(); list();
      return null;
    }
  };

  /* ───────────────────────── SETTINGS ───────────────────────── */
  EWP.views.settings = {
    title: 'Settings',
    render(root) {
      const s = S.get('settings');
      const sel = (id, val, opts) => '<select class="select" id="' + id + '" data-set="' + id + '">' + opts.map(o => '<option value="' + o[0] + '"' + (String(o[0]) === String(val) ? ' selected' : '') + '>' + esc(o[1]) + '</option>').join('') + '</select>';
      const num = (id, val, min, max, step) => '<input class="input" type="number" id="' + id + '" data-set="' + id + '" value="' + val + '" min="' + min + '" max="' + max + '" step="' + (step || 1) + '">';
      const sw = (id, val, label) => '<label class="switch"><input type="checkbox" data-set="' + id + '"' + (val ? ' checked' : '') + '> ' + esc(label) + '</label>';
      const u = S.usage();
      root.innerHTML = '<div class="page-intro"><div><h1>Settings</h1><p>Tercihlerin değiştiği anda kaydedilir.</p></div></div>' +
        '<div class="grid grid-2"><div class="card"><h2>Görünüm ve seviye</h2><div class="stack">' +
        '<div class="field"><label for="theme">Tema</label>' + sel('theme', s.theme, [['system', 'Sistem ayarını izle'], ['light', 'Açık'], ['dark', 'Koyu']]) + '</div>' +
        '<div class="field"><label for="level">Varsayılan seviye</label>' + sel('level', s.level, [['B1', 'B1 — Intermediate'], ['B2', 'B2 — Upper-Intermediate'], ['C1', 'C1 — Advanced']]) + '</div>' +
        '<div class="field"><label for="targetLevel">Hedef seviye</label>' + sel('targetLevel', s.targetLevel, [['B1', 'B1'], ['B2', 'B2'], ['C1', 'C1']]) + '</div>' +
        '<div class="field"><label for="essayType">Varsayılan essay türü</label>' + sel('essayType', s.essayType, D.essayTypes.map(t => [t.id, t.name])) + '</div></div></div>' +
        '<div class="card" style="margin-top:0"><h2>Günlük hedefler ve zamanlayıcı</h2><div class="stack">' +
        '<div class="field"><label for="dailyWords">Günlük kelime hedefi</label>' + num('dailyWords', s.dailyWords, 20, 5000, 10) + '</div>' +
        '<div class="field"><label for="dailyMinutes">Günlük çalışma süresi (dakika)</label>' + num('dailyMinutes', s.dailyMinutes, 5, 600, 5) + '</div>' +
        '<div class="field"><label for="dailyReviews">Günlük kelime tekrarı hedefi</label>' + num('dailyReviews', s.dailyReviews, 1, 500) + '</div>' +
        '<div class="field"><label for="timerDefault">Varsayılan zamanlayıcı</label>' + sel('timerDefault', s.timerDefault, [[0, 'Süresiz'], [5, '5 dk'], [10, '10 dk'], [15, '15 dk'], [20, '20 dk'], [30, '30 dk']]) + '<span class="help">Essay Studio’da konu süresi önceliklidir; bu değer diğer studio’larda kullanılır.</span></div>' +
        sw('examAutoSubmit', s.examAutoSubmit, 'Sınavda süre bitince otomatik teslim et') + '</div></div></div>' +
        '<div class="grid grid-2" style="margin-top:16px"><div class="card"><h2>Bildirimler</h2><div class="stack">' + sw('notify.toasts', s.notify.toasts, 'Bilgi bildirimleri (uyarılar ve hatalar her zaman gösterilir)') + sw('notify.xp', s.notify.xp, 'XP verilmediğinde nedenini göster') + sw('notify.dueReminder', s.notify.dueReminder, 'Açılışta bekleyen kelime tekrarlarını hatırlat') + '</div></div>' +
        '<div class="card" style="margin-top:0"><h2>Editör</h2><div class="stack"><div class="field"><label for="editor.fontSize">Yazı boyutu</label>' + sel('editor.fontSize', s.editor.fontSize, [[15, '15 px'], [16, '16 px'], [17, '17 px'], [18, '18 px'], [20, '20 px']]) + '</div>' +
        sw('editor.serif', s.editor.serif, 'Serif yazı tipi (kâğıt hissi)') + sw('editor.spellcheck', s.editor.spellcheck, 'Tarayıcının yazım denetimini aç') + sw('editor.autosave', s.editor.autosave, 'Otomatik taslak kaydı (önerilir)') + '</div></div></div>' +
        '<div class="card" style="margin-top:16px"><h2>Veri yönetimi</h2><p class="small">Tüm veriler yalnızca bu tarayıcının LocalStorage alanında saklanır. Tarayıcı verilerini temizlersen veya başka cihaza geçersen kaybolmaması için düzenli olarak JSON yedeği al.</p>' +
        '<div class="row" style="margin:10px 0"><span class="pill">Kullanılan alan: ~' + Math.round(u.total / 1024) + ' KB</span>' + Object.keys(u.items).filter(k => u.items[k]).map(k => '<span class="pill">' + k + ': ' + Math.max(1, Math.round(u.items[k] / 1024)) + ' KB</span>').join('') + (S.isAvailable() ? '' : '<span class="pill bad">LocalStorage kullanılamıyor — veriler yalnızca bu oturumda tutuluyor</span>') + '</div>' +
        '<div class="row"><button class="btn btn-primary" data-d="export">' + icon('download') + 'JSON yedeği indir</button><label class="btn" for="imp-file" tabindex="0" data-d="importlabel">' + icon('upload') + 'JSON yedeği yükle</label><input type="file" id="imp-file" accept=".json,application/json" class="sr-only"><button class="btn" data-d="txt">' + icon('file') + 'Tüm yazıları TXT indir</button><button class="btn" data-d="view">' + icon('eye') + 'Tüm verileri görüntüle</button><button class="btn" data-d="onboard">' + icon('info') + 'Tanıtımı yeniden göster</button></div>' +
        (u.backups.length ? '<h3 style="margin-top:16px">Güvenlik yedekleri</h3><p class="small muted">İçe aktarma öncesi veya bozuk veri tespit edildiğinde otomatik oluşturulur.</p><ul class="list small">' + u.backups.map(k => '<li class="row between"><span>' + esc(k.replace('ewp.backup.', '')) + '</span><span class="row"><button class="btn btn-sm" data-bk-dl="' + esc(k) + '">İndir</button><button class="btn btn-sm btn-danger" data-bk-rm="' + esc(k) + '">Sil</button></span></li>').join('') + '</ul>' : '') +
        '<hr class="divider"><h3 style="color:var(--bad)">Tehlikeli bölge</h3><p class="small">Tüm yazıları, taslakları, kelime defterini, XP’yi ve ayarları kalıcı olarak siler.</p><button class="btn btn-danger" data-d="clear">' + icon('trash') + 'Tüm verileri sil</button></div>' +
        '<div class="card"><h2>Hakkında</h2><p class="small">English Writing & Learning Platform tamamen tarayıcıda çalışır; sunucu, hesap veya yapay zekâ API’si kullanmaz. Analizler <b>kural tabanlı ve heuristiktir</b>: gramer kuralları, kelime listeleri ve istatistiksel göstergelerle çalışır. Sonuçlar yol göstericidir; resmî sınav puanı veya CEFR sertifikası değildir.</p></div>';
      root.addEventListener('change', e => {
        const el = e.target.closest('[data-set]'); if (!el) return;
        const key = el.dataset.set;
        let val = el.type === 'checkbox' ? el.checked : el.value;
        if (el.type === 'number') {
          val = Math.round(+val);
          const min = +el.min, max = +el.max;
          if (!isFinite(val) || val < min || val > max) { U.toast('Lütfen ' + min + ' ile ' + max + ' arasında bir değer gir.', 'warn'); el.value = key.split('.').reduce((o, k) => o[k], S.get('settings')); return; }
        }
        if (['timerDefault', 'editor.fontSize'].indexOf(key) >= 0) val = +val;
        S.update('settings', st => { const p = key.split('.'); if (p.length === 2) st[p[0]][p[1]] = val; else st[key] = val; });
        if (key === 'theme') applyTheme();
        refreshChrome();
        U.toast('Ayar kaydedildi.', 'good', { timeout: 1500 });
      });
      root.querySelector('#imp-file').addEventListener('change', async e => {
        const file = e.target.files[0]; e.target.value = '';
        if (!file) return;
        if (file.size > 20 * 1024 * 1024) { U.toast('Dosya çok büyük (20 MB üstü).', 'bad'); return; }
        let obj;
        try { obj = JSON.parse(await U.readFile(file)); } catch (err) { U.toast('Dosya okunamadı: geçerli bir JSON değil. Mevcut verilerine dokunulmadı.', 'bad'); return; }
        const v = S.validateImport(obj);
        if (!v.ok) {
          U.modal({ title: 'Yedek dosyası geçersiz', body: '<p>Bu dosya içe aktarılamaz. Mevcut verilerine <b>hiç dokunulmadı</b>.</p><ul class="bullets small">' + v.errors.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>', actions: [{ label: 'Tamam', cls: 'btn-primary' }] });
          return;
        }
        const mode = await U.modal({
          title: 'Yedeği içe aktar',
          body: '<p>Yedek tarihi: <b>' + U.fmtDate(v.exportedAt, true) + '</b></p><ul class="bullets small"><li>' + (v.summary.writings || 0) + ' yazı</li><li>' + (v.summary.vocab || 0) + ' defter kelimesi</li><li>' + (v.summary.xp || 0) + ' XP</li><li>' + (v.summary.analyses || 0) + ' analiz kaydı</li></ul>' +
            '<p class="small"><b>Birleştir:</b> mevcut verini korur, yedekteki eksik yazı ve kelimeleri ekler.<br><b>Üzerine yaz:</b> mevcut verinin tamamını yedekteki veriyle değiştirir.</p><p class="small muted">Her iki durumda da işlem öncesinde mevcut verinin otomatik güvenlik yedeği alınır.</p>',
          actions: [{ label: 'Vazgeç', value: null }, { label: 'Birleştir', value: 'merge' }, { label: 'Üzerine yaz', cls: 'btn-danger-solid', value: 'replace' }]
        });
        if (!mode) return;
        if (mode === 'replace' && !(await U.confirm({ title: 'Mevcut veriler değiştirilecek', message: 'Mevcut tüm yazıların, kelime defterin ve ilerlemen yedekteki verilerle değiştirilecek. Emin misin?', confirmLabel: 'Evet, üzerine yaz', danger: true }))) return;
        const r = S.importAll(obj, mode);
        if (!r.ok) { U.toast('İçe aktarma başarısız: ' + r.errors.join(' '), 'bad'); return; }
        U.toast(mode === 'merge' ? 'Birleştirildi: ' + r.added + ' yeni yazı eklendi.' : 'Yedek geri yüklendi.', 'good');
        applyTheme(); refreshChrome(); route();
      });
      root.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-d="importlabel"]')) { e.preventDefault(); root.querySelector('#imp-file').click(); } });
      root.addEventListener('click', async e => {
        const bd = e.target.closest('[data-bk-dl]'); if (bd) { U.download(bd.dataset.bkDl.replace(/[^a-z0-9.-]/gi, '_') + '.json', S.readBackup(bd.dataset.bkDl) || '', 'application/json'); return; }
        const br = e.target.closest('[data-bk-rm]'); if (br) { if (await U.confirm({ title: 'Yedek silinsin mi?', message: 'Bu güvenlik yedeği kalıcı olarak silinecek.', confirmLabel: 'Sil', danger: true })) { S.removeBackup(br.dataset.bkRm); route(); } return; }
        const b = e.target.closest('[data-d]'); if (!b) return;
        const d = b.dataset.d;
        if (d === 'export') { U.download('english-writing-backup-' + S.today() + '.json', JSON.stringify(S.exportAll(), null, 2), 'application/json'); S.update('meta', m => { m.lastExport = S.nowIso(); }); U.toast('Yedek indirildi.', 'good'); }
        else if (d === 'txt') { const ws = L.docs.list(); if (!ws.length) { U.toast('Arşivde yazı yok.', 'warn'); return; } U.download('english-writing-all-' + S.today() + '.txt', ws.map(writingTxt).join('\n==============================\n\n')); }
        else if (d === 'view') { U.modal({ title: 'Tüm veriler (JSON)', size: 'lg', body: '<pre class="json">' + esc(JSON.stringify(S.exportAll(), null, 2)) + '</pre>', actions: [{ label: 'Kapat', cls: 'btn-primary' }] }); }
        else if (d === 'onboard') onboarding(true);
        else if (d === 'clear') {
          const ok = await U.modal({
            title: 'Tüm veriler silinsin mi?', body: '<p>Bu işlem <b>geri alınamaz</b>. ' + L.docs.list().length + ' yazı, ' + V.stats().total + ' kelime ve tüm ilerlemen silinecek.</p><p class="small">Önce JSON yedeği almanı öneririz. Onaylamak için aşağıya <b>SİL</b> yaz.</p><label class="sr-only" for="del-conf">Onay</label><input class="input" id="del-conf" autocomplete="off" autofocus>',
            actions: [{ label: 'Vazgeç', value: false }, { label: 'Önce yedek indir', onClick: () => { U.download('english-writing-backup-' + S.today() + '.json', JSON.stringify(S.exportAll(), null, 2), 'application/json'); return false; } }, { label: 'Kalıcı olarak sil', cls: 'btn-danger-solid', value: true, onClick: dlg => { if (dlg.querySelector('#del-conf').value.trim().toLocaleUpperCase('tr') !== 'SİL') { U.toast('Onaylamak için “SİL” yaz.', 'warn'); return false; } } }],
            escValue: false
          });
          if (ok === true) { S.clearAll(true); Object.keys(ST.decided).forEach(k => delete ST.decided[k]); applyTheme(); U.toast('Tüm veriler silindi. (Güvenlik yedekleri korunuyor; istersen onları da bu sayfadan silebilirsin.)', 'good'); location.hash = '#/dashboard'; route(); }
        }
      });
      return null;
    }
  };

  /* ───────────────────────── Onboarding ───────────────────────── */
  function onboarding(force) {
    const s = S.get('settings');
    if (s.onboarded && !force) return;
    const steps = [
      ['Hoş geldin! 👋', '<p>Bu platform İngilizce yazma becerini <b>B1 → B2 → C1</b> yolunda geliştirmek için tasarlandı. Kurulum, hesap veya internet gerekmez; tüm verilerin bu tarayıcıda saklanır.</p><p>İlk görevin hazır: <b>Opinion Essay</b> — “' + esc(D.topics.find(t => t.demo).q) + '” (B1 seviyesi, hedef B2, 180–220 kelime, 20 dakika).</p>'],
      ['Yaz, analiz et, gelis', '<ul class="bullets"><li><b>Essay / Email / Paragraph</b> studio’larında yaz; taslağın otomatik kaydedilir.</li><li><b>Analiz Et</b> butonu 5 kriterde puan verir ve her puanın nedenini Türkçe açıklar.</li><li>Hatalar <span class="pill bad">kesin hata</span>, <span class="pill warn">kontrol et</span> ve <span class="pill info">üslup</span> olarak ayrılır.</li></ul>'],
      ['Dürüst bir not', '<div class="notice warn">' + icon('info') + '<div>Analiz motoru bir yapay zekâ <b>değildir</b>. Kural tabanlı ve heuristik çalışır: bilinen hata kalıplarını, kelime listelerini ve metin istatistiklerini kullanır. Bazı hataları kaçırabilir; bazı “kontrol et” uyarıları bağlama göre doğru olabilir. Tahmini seviye resmî bir CEFR sonucu değildir.</div></div>'],
      ['Seviyeni seç', '<p>Varsayılan seviyen ve hedefin (istediğin zaman Ayarlar’dan değiştirebilirsin):</p><div class="grid grid-2"><div class="field"><label for="ob-l">Şu anki seviyem</label><select class="select" id="ob-l"><option' + (s.level === 'B1' ? ' selected' : '') + '>B1</option><option' + (s.level === 'B2' ? ' selected' : '') + '>B2</option><option' + (s.level === 'C1' ? ' selected' : '') + '>C1</option></select></div><div class="field"><label for="ob-t">Hedef seviyem</label><select class="select" id="ob-t"><option' + (s.targetLevel === 'B1' ? ' selected' : '') + '>B1</option><option' + (s.targetLevel === 'B2' ? ' selected' : '') + '>B2</option><option' + (s.targetLevel === 'C1' ? ' selected' : '') + '>C1</option></select></div></div><p class="small muted" style="margin-top:10px">İpucu: Ayarlar → Veri Yönetimi’nden düzenli JSON yedeği al.</p>']
    ];
    steps[1][0] = 'Yaz, analiz et, geliş';
    let i = 0;
    U.modal({
      title: 'Hızlı başlangıç', noBackdropClose: true,
      body: steps.map((st, k) => '<div class="onboard-step' + (k === 0 ? ' active' : '') + '" data-step="' + k + '"><h3>' + st[0] + '</h3>' + st[1] + '</div>').join(''),
      footExtra: '<div class="onboard-dots" aria-hidden="true">' + steps.map((_, k) => '<span class="' + (k === 0 ? 'on' : '') + '"></span>').join('') + '</div>',
      actions: [{ label: 'Atla', value: 'skip' }, { label: 'Geri', onClick: dlg => { if (i > 0) { i--; draw(dlg); } return false; } }, { label: 'İleri', cls: 'btn-primary', onClick: dlg => { if (i < steps.length - 1) { i++; draw(dlg); return false; } dlg._lvl = [dlg.querySelector('#ob-l').value, dlg.querySelector('#ob-t').value]; }, value: 'done' }],
      onOpen: dlg => { window._obDlg = dlg; draw(dlg); }
    }).then(v => {
      const dlg = window._obDlg; window._obDlg = null;
      S.update('settings', st => { st.onboarded = true; if (v === 'done' && dlg && dlg._lvl) { st.level = dlg._lvl[0]; st.targetLevel = dlg._lvl[1]; } });
      refreshChrome();
      if (current === 'dashboard') route();
    });
    function draw(dlg) {
      dlg.querySelectorAll('[data-step]').forEach(el => el.classList.toggle('active', +el.dataset.step === i));
      dlg.querySelectorAll('.onboard-dots span').forEach((el, k) => el.classList.toggle('on', k === i));
      const btns = dlg.querySelectorAll('.modal-foot .btn');
      btns[1].disabled = i === 0;
      btns[2].textContent = i === steps.length - 1 ? 'Başla' : 'İleri';
    }
  }

  /* ───────────────────────── Boot ───────────────────────── */
  function boot() {
    shell();
    S.on('error', e => {
      if (e.type === 'quota') U.toast('Depolama alanı dolu! Son değişiklik kaydedilemedi. Ayarlar → Veri Yönetimi’nden yedek alıp eski yazıları silebilirsin.', 'bad', { timeout: 12000, force: true, action: { label: 'Ayarlar', fn: () => { location.hash = '#/settings'; } } });
      else if (e.type === 'write') U.toast('Veri kaydedilemedi (tarayıcı depolamaya izin vermiyor olabilir).', 'bad', { force: true });
    });
    S.on('corrupt', e => U.toast('“' + e.name + '” verisi okunamadı (bozuk). Ham veri silinmedi; Ayarlar’daki güvenlik yedeklerinde saklandı. Bu bölüm varsayılan değerlerle açıldı.', 'warn', { timeout: 14000, force: true }));
    L.on(evt => {
      if (evt.type === 'badge' && evt.badge) U.toast('🏅 Yeni rozet: <b>' + esc(evt.badge.name) + '</b> — ' + esc(evt.badge.desc), 'good', { html: true, timeout: 7000, force: true });
      if (evt.type === 'xp' || evt.type === 'badge') refreshChrome();
    });
    if (!S.isAvailable()) setTimeout(() => U.toast('Tarayıcın LocalStorage’a izin vermiyor (gizli mod olabilir). Veriler yalnızca bu sekme açıkken tutulur; JSON yedeği almayı unutma.', 'warn', { timeout: 12000, force: true }), 400);
    S.update('meta', m => { m.lastOpen = S.nowIso(); });
    window.addEventListener('hashchange', route);
    if (!location.hash) history.replaceState(null, '', '#/dashboard');
    route();
    L.checkBadges();
    const st = S.get('settings');
    if (!st.onboarded) setTimeout(() => onboarding(false), 300);
    else if (st.notify.dueReminder) { const due = V.stats().due; if (due) setTimeout(() => U.toast(due + ' kelime bugün tekrar bekliyor.', '', { action: { label: 'Tekrar et', fn: () => { location.hash = '#/vocabulary?tab=review'; } } }), 600); }
  }

  EWP.app = { route: route, setGuard: setGuard, refreshChrome: refreshChrome, insertIntoDraft: insertIntoDraft, onboarding: onboarding, applyTheme: applyTheme };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
