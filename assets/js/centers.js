/* ==========================================================================
   centers.js — Vocabulary Center (bank, upgrades, notebook, SRS review,
   flashcards), Phrase Library, Grammar & Error Center, Personal Learning
   Center and Writing Guide (lessons + mini tests).
   ========================================================================== */
(function () {
  'use strict';
  const D = EWP.data, S = EWP.store, U = EWP.ui, L = EWP.learn, V = EWP.vocab;
  const { esc, icon } = U;
  const POS_TR = { noun: 'isim', verb: 'fiil', adjective: 'sıfat', adverb: 'zarf', phrase: 'kalıp', 'phrasal verb': 'öbek fiil', preposition: 'edat', conjunction: 'bağlaç' };

  function statusPill(word) {
    const e = V.notebook()[word.toLowerCase()];
    if (!e) return '';
    const s = V.statusOf(e.stage);
    return '<span class="pill status-' + s + '">' + V.STATUS[s] + '</span>';
  }
  function insertIntoWriting(text) {
    const r = EWP.app.insertIntoDraft(text);
    if (r) U.toast('“' + text + '” ' + r.title + ' taslağına eklendi.', 'good', { action: { label: 'Editöre git', fn: () => { location.hash = r.route; } } });
  }

  /* ───────────────────────── VOCABULARY CENTER ───────────────────────── */
  EWP.views.vocabulary = {
    title: 'Vocabulary Center',
    render(root, params) {
      const f = { q: '', cat: 'all', level: 'all', nb: 'all' };
      const s0 = V.stats();
      const T = U.tabsHtml([['bank', 'Kelime Bankası'], ['upgrade', 'Seviye Yükseltme'], ['notebook', 'Kelime Defterim (' + s0.total + ')'], ['review', 'Tekrar (' + s0.due + ')'], ['cards', 'Flashcards']], params.tab || 'bank');
      root.innerHTML = '<div class="page-intro"><div><h1>Vocabulary Center</h1><p>' + V.all().filter(x => !x.custom).length + ' kelime, 8 kategori. Kelimeleri defterine ekle; aralıklı tekrar (0-1-3-7-14-30 gün) ile kalıcı öğren.</p></div><div class="row" data-wotd></div></div>' +
        '<div class="card">' + T.bar + T.panel('bank', '<div data-bank></div>') + T.panel('upgrade', '<div data-up></div>') + T.panel('notebook', '<div data-nb></div>') + T.panel('review', '<div data-rv></div>') + T.panel('cards', '<div data-fc></div>') + '</div>';
      const $ = s => root.querySelector(s);
      const w = V.wordOfDay();
      $('[data-wotd]').innerHTML = '<div class="chip-stat" title="' + esc(w.tr) + '">' + icon('sparkle') + 'Günün kelimesi: <b>' + esc(w.word) + '</b> — ' + esc(w.tr) + '</div>';
      const tabCtl = U.tabs(root.querySelector('.card'), name => { if (name === 'review') renderReview(); if (name === 'notebook') renderNotebook(); if (name === 'cards') renderCards(); });

      /* bank */
      function renderBankShell() {
        $('[data-bank]').innerHTML = '<div class="row" style="margin-bottom:12px"><div style="flex:1;min-width:200px"><label class="sr-only" for="vb-q">Kelime ara</label><input class="input" id="vb-q" placeholder="Kelime, Türkçe anlam veya örnek ara…" data-vq></div>' +
          '<label class="sr-only" for="vb-c">Kategori</label><select class="select" id="vb-c" style="width:auto" data-vc><option value="all">Tüm kategoriler</option>' + Object.keys(D.vocabCategories).map(k => '<option value="' + k + '">' + esc(D.vocabCategories[k]) + '</option>').join('') + '</select>' +
          '<label class="sr-only" for="vb-l">Seviye</label><select class="select" id="vb-l" style="width:auto" data-vl><option value="all">Tüm seviyeler</option><option>B1</option><option>B2</option><option>C1</option></select></div><div data-vlist></div>';
        $('[data-vq]').addEventListener('input', U.debounce(e => { f.q = e.target.value.toLowerCase().trim(); renderBank(); }, 200));
        $('[data-vc]').addEventListener('change', e => { f.cat = e.target.value; renderBank(); });
        $('[data-vl]').addEventListener('change', e => { f.level = e.target.value; renderBank(); });
      }
      function renderBank() {
        const list = V.all().filter(x => !x.custom && (f.cat === 'all' || x.cat === f.cat) && (f.level === 'all' || x.level === f.level) &&
          (!f.q || x.word.toLowerCase().indexOf(f.q) >= 0 || x.tr.toLowerCase().indexOf(f.q) >= 0 || x.example.toLowerCase().indexOf(f.q) >= 0));
        $('[data-vlist]').innerHTML = '<p class="small muted">' + list.length + ' kelime</p>' + (list.length ? list.slice(0, 120).map(x =>
          '<div class="vocab-row"><div><div class="row"><span class="w">' + esc(x.word) + '</span><span class="muted small">' + esc(x.pos) + (POS_TR[x.pos] ? ' (' + POS_TR[x.pos] + ')' : '') + '</span><span class="pill lvl-' + x.level + '">' + x.level + '</span><span class="pill">' + esc(D.vocabCategories[x.cat]) + '</span>' + statusPill(x.word) + '</div>' +
          '<div>' + esc(x.tr) + '</div><div class="ex">' + esc(x.example) + '</div>' + (x.syn.length ? '<div class="small"><b>Eş anlamlılar:</b> ' + x.syn.map(esc).join(', ') + '</div>' : '') + (x.note ? '<div class="small muted">' + esc(x.note) + '</div>' : '') + '</div>' +
          '<div class="row" style="align-items:flex-start">' + (V.inNotebook(x.word) ? '<span class="pill good">✓ Defterde</span>' : '<button class="btn btn-sm btn-primary" data-add="' + esc(x.word) + '">' + icon('plus') + 'Deftere ekle</button>') + '<button class="btn btn-sm" data-ins="' + esc(x.word) + '" title="Son taslağa ekle">Yazıya ekle</button></div></div>').join('') + (list.length > 120 ? '<p class="small muted">İlk 120 sonuç gösteriliyor. Aramayı daralt.</p>' : '') : '<div class="empty"><h3>Sonuç yok</h3><p>Farklı bir arama dene.</p></div>');
      }
      renderBankShell(); renderBank();

      /* upgrades */
      $('[data-up]').innerHTML = '<p class="small">Aynı fikri daha ileri bir seviyede ifade et. Her satırdaki Türkçe not, kelimenin hangi bağlamda doğru olduğunu açıklar; yükseltmeyi mekanik yapma.</p><div class="table-wrap"><table class="table"><thead><tr><th>B1</th><th>B2</th><th>C1</th><th>Kullanım notu</th></tr></thead><tbody>' +
        D.upgrades.map(r => '<tr><td>' + esc(r[0]) + '</td><td><b>' + esc(r[1]) + '</b></td><td><b>' + esc(r[2]) + '</b></td><td class="small">' + esc(r[3]) + '</td></tr>').join('') + '</tbody></table></div>';

      /* notebook */
      function renderNotebook() {
        const nb = V.notebook();
        const keys = Object.keys(nb).filter(k => f.nb === 'all' || V.statusOf(nb[k].stage) === f.nb).sort((a, b) => nb[a].due < nb[b].due ? -1 : 1);
        const st = V.stats();
        $('[data-nb]').innerHTML = '<div class="row between" style="margin-bottom:12px"><div class="seg" role="group" aria-label="Duruma göre filtrele">' + [['all', 'Tümü (' + st.total + ')'], ['new', 'Yeni (' + st.new + ')'], ['learning', 'Öğreniliyor (' + st.learning + ')'], ['review', 'Tekrar (' + st.review + ')'], ['mastered', 'Öğrenildi (' + st.mastered + ')']].map(x => '<button data-nbf="' + x[0] + '" aria-pressed="' + (f.nb === x[0]) + '">' + x[1] + '</button>').join('') + '</div><button class="btn btn-sm" data-custom>' + icon('plus') + 'Kendi kelimeni ekle</button></div>' +
          (keys.length ? keys.map(k => {
            const e = nb[k], info = V.find(k) || { word: k, tr: '', example: '', pos: '' };
            const s = V.statusOf(e.stage);
            return '<div class="vocab-row"><div><div class="row"><span class="w">' + esc(k) + '</span>' + (info.level ? '<span class="pill lvl-' + info.level + '">' + info.level + '</span>' : '') + '<span class="pill status-' + s + '">' + V.STATUS[s] + '</span><span class="small muted">Sonraki tekrar: ' + U.relDay(e.due) + ' · ' + (e.reviews || 0) + ' tekrar · ' + (e.lapses || 0) + ' unutma</span></div>' +
              '<div>' + esc(info.tr) + '</div>' + (info.example ? '<div class="ex">' + esc(info.example) + '</div>' : '') + '</div>' +
              '<div class="row" style="align-items:flex-start"><label class="sr-only" for="st-' + esc(k) + '">Durum</label><select class="select" style="width:auto;padding:5px 8px;font-size:13px" id="st-' + esc(k) + '" data-status="' + esc(k) + '">' + Object.keys(V.STATUS).map(x => '<option value="' + x + '"' + (x === s ? ' selected' : '') + '>' + V.STATUS[x] + '</option>').join('') + '</select><button class="icon-btn" data-rm="' + esc(k) + '" aria-label="' + esc(k) + ' kelimesini defterden çıkar" title="Defterden çıkar">' + icon('trash') + '</button></div></div>';
          }).join('') : '<div class="empty">' + icon('cards') + '<h3>' + (st.total ? 'Bu filtrede kelime yok' : 'Defterin boş') + '</h3><p>Kelime Bankası’ndan “Deftere ekle” ile kelime ekleyebilir veya kendi kelimeni yazabilirsin.</p></div>');
      }
      /* SRS review */
      let queue = [], qi = 0, flipped = false, sessionStats = { ok: 0, fail: 0 };
      function renderReview(restart) {
        if (restart || !queue.length || qi >= queue.length) { queue = V.due(); qi = 0; sessionStats = { ok: 0, fail: 0 }; }
        const box = $('[data-rv]');
        const st = V.stats();
        const up = V.upcoming(7);
        const header = '<div class="row between" style="margin-bottom:12px"><div class="small">Bugün tekrar edilecek: <b>' + st.due + '</b> · Bugün tekrar edilen: <b>' + V.reviewedToday() + '</b> / hedef ' + S.get('settings').dailyReviews + '</div><div class="small muted">Önümüzdeki 7 gün: ' + up.map(u => u.count).join(' · ') + '</div></div>';
        if (!queue.length || qi >= queue.length) {
          box.innerHTML = header + '<div class="empty">' + icon('checkCircle') + '<h3>' + (sessionStats.ok + sessionStats.fail ? 'Tekrar tamamlandı!' : 'Bugün tekrar edilecek kelime yok') + '</h3><p>' + (sessionStats.ok + sessionStats.fail ? 'Hatırlanan: ' + sessionStats.ok + ' · Unutulan: ' + sessionStats.fail + '. Unuttuğun kelimeler yarın tekrar gelecek.' : st.total ? 'Bir sonraki tekrar zamanı geldiğinde burada görünecek.' : 'Önce Kelime Bankası’ndan defterine kelime ekle.') + '</p>' + (st.total ? '' : '<button class="btn btn-primary" data-gotab="bank">Kelime Bankası’na git</button>') + '</div>';
          return;
        }
        const e = queue[qi], info = V.find(e.word) || { word: e.word, tr: '(kendi kelimen)', example: '', syn: [], note: '' };
        flipped = false;
        box.innerHTML = header + '<p class="small muted" style="text-align:center">' + (qi + 1) + ' / ' + queue.length + ' · Kartı çevirmek için tıkla veya Boşluk tuşuna bas</p>' +
          '<div class="flashcard-wrap"><div class="flashcard" data-flip tabindex="0" role="button" aria-label="Kartı çevir"><div class="face"><div class="word">' + esc(info.word) + '</div><div class="muted">' + esc(info.pos || '') + (info.level ? ' · ' + info.level : '') + '</div><div class="small muted" style="margin-top:14px">Anlamını hatırlıyor musun?</div></div>' +
          '<div class="face back"><div style="font-size:20px;font-weight:700">' + esc(info.tr) + '</div>' + (info.example ? '<div class="ex" style="margin-top:10px;font-style:italic">' + esc(info.example) + '</div>' : '') + (info.syn && info.syn.length ? '<div class="small" style="margin-top:8px">≈ ' + info.syn.map(esc).join(', ') + '</div>' : '') + '</div></div></div>' +
          '<div class="row" style="justify-content:center;margin-top:16px"><button class="btn btn-danger btn-lg" data-rv="0" disabled>Hatırlamadım <span class="tiny muted">(1)</span></button><button class="btn btn-primary btn-lg" data-rv="1" disabled>Hatırladım <span class="tiny">(2)</span></button></div>' +
          '<p class="small muted" style="text-align:center;margin-top:10px">Hatırlarsan aralık uzar (1→3→7→14→30 gün). Unutursan kelime yarın tekrar gelir.</p>';
        const card = box.querySelector('[data-flip]');
        card.focus();
      }
      function flip() {
        const card = $('[data-rv] [data-flip]'); if (!card) return;
        flipped = !flipped; card.classList.toggle('flipped', flipped);
        if (flipped) $('[data-rv]').querySelectorAll('button[data-rv]').forEach(b => { b.disabled = false; });
      }
      function answer(ok) {
        const e = queue[qi]; if (!e) return;
        const r = V.review(e.word, ok);
        L.markActivity('reviews');
        if (ok) sessionStats.ok++; else sessionStats.fail++;
        if (ok && r && r.first) { const x = L.award('vocab:' + e.word, 5, 'Kelime tekrarı', 'vocab'); if (x) U.toast('+' + x + ' XP · “' + e.word + '” ilk kez hatırlandı', 'good'); }
        if (r) U.toast(ok ? '“' + e.word + '” → sonraki tekrar ' + U.relDay(r.due) + (r.status === 'mastered' ? ' (öğrenildi!)' : '') : '“' + e.word + '” yarın tekrar gelecek.', ok ? 'good' : '');
        qi++;
        renderReview();
        updateTabCounts();
      }
      function updateTabCounts() {
        const st = V.stats();
        const tabs = root.querySelectorAll('[role="tab"]');
        tabs.forEach(t => { if (t.dataset.tab === 'notebook') t.textContent = 'Kelime Defterim (' + st.total + ')'; if (t.dataset.tab === 'review') t.textContent = 'Tekrar (' + st.due + ')'; });
        EWP.app.refreshChrome();
      }
      /* practice flashcards (do not change SRS) */
      let fcCat = 'all', fcList = [], fcI = 0;
      function renderCards(reshuffle) {
        if (reshuffle || !fcList.length) { fcList = L.shuffle(V.all().filter(x => !x.custom && (fcCat === 'all' || x.cat === fcCat))); fcI = 0; }
        const x = fcList[fcI];
        $('[data-fc]').innerHTML = '<div class="row between" style="margin-bottom:12px"><div class="row"><label class="sr-only" for="fc-c">Kategori</label><select class="select" id="fc-c" style="width:auto" data-fcc><option value="all">Tüm kategoriler</option>' + Object.keys(D.vocabCategories).map(k => '<option value="' + k + '"' + (k === fcCat ? ' selected' : '') + '>' + esc(D.vocabCategories[k]) + '</option>').join('') + '</select><button class="btn btn-sm" data-fcs>' + icon('reset') + 'Karıştır</button></div><span class="small muted">Pratik modu aralıklı tekrar programını etkilemez.</span></div>' +
          '<p class="small muted" style="text-align:center">' + (fcI + 1) + ' / ' + fcList.length + '</p>' +
          '<div class="flashcard-wrap"><div class="flashcard" data-fcflip tabindex="0" role="button" aria-label="Kartı çevir"><div class="face"><div class="word">' + esc(x.word) + '</div><div class="muted">' + esc(x.pos) + ' · ' + x.level + ' · ' + esc(D.vocabCategories[x.cat]) + '</div></div><div class="face back"><div style="font-size:20px;font-weight:700">' + esc(x.tr) + '</div><div style="margin-top:10px;font-style:italic">' + esc(x.example) + '</div><div class="small" style="margin-top:8px">≈ ' + x.syn.map(esc).join(', ') + '</div></div></div></div>' +
          '<div class="row" style="justify-content:center;margin-top:16px"><button class="btn" data-fcn="-1" aria-label="Önceki kart">' + icon('chevronLeft') + 'Önceki</button>' + (V.inNotebook(x.word) ? '<span class="pill good">✓ Defterde</span>' : '<button class="btn btn-primary" data-add="' + esc(x.word) + '">' + icon('plus') + 'Deftere ekle</button>') + '<button class="btn" data-fcn="1" aria-label="Sonraki kart">Sonraki' + icon('chevron') + '</button></div>';
        $('[data-fcc]').addEventListener('change', e => { fcCat = e.target.value; renderCards(true); });
      }

      async function addCustom() {
        const res = await U.modal({
          title: 'Kendi kelimeni ekle',
          body: '<div class="stack"><div class="field"><label for="cw-w">Kelime (İngilizce)</label><input class="input" id="cw-w" autofocus autocomplete="off"></div><div class="field"><label for="cw-p">Tür</label><select class="select" id="cw-p"><option value="">Seç (isteğe bağlı)</option>' + Object.keys(POS_TR).map(p => '<option value="' + p + '">' + p + ' (' + POS_TR[p] + ')</option>').join('') + '</select></div><div class="field"><label for="cw-t">Türkçe anlamı</label><input class="input" id="cw-t" autocomplete="off"></div><div class="field"><label for="cw-e">Örnek cümle</label><input class="input" id="cw-e" autocomplete="off"></div><p class="help" data-err role="alert"></p></div>',
          actions: [{ label: 'Vazgeç', value: null }, { label: 'Ekle', cls: 'btn-primary', onClick: (dlg) => {
            const word = dlg.querySelector('#cw-w').value.trim();
            if (!/^[A-Za-z][A-Za-z' -]{0,40}$/.test(word)) { dlg.querySelector('[data-err]').textContent = 'Geçerli bir İngilizce kelime gir (yalnızca harf, boşluk, kesme işareti veya tire).'; return false; }
            dlg._val = { word: word, pos: dlg.querySelector('#cw-p').value, tr: dlg.querySelector('#cw-t').value.trim(), example: dlg.querySelector('#cw-e').value.trim() };
          }, value: 'ok' }],
          onOpen: (dlg) => { root._dlg = dlg; }
        });
        if (res !== 'ok') return;
        const r = V.addCustom(root._dlg._val);
        if (r.ok) U.toast(r.existedInBank ? 'Bu kelime bankada vardı; defterine eklendi.' : 'Kelime defterine eklendi.', 'good');
        else U.toast(r.reason === 'exists' ? 'Bu kelime zaten defterinde.' : 'Kelime eklenemedi.', 'warn');
        renderNotebook(); updateTabCounts(); L.checkBadges();
      }

      root.addEventListener('click', async e => {
        const t = e.target;
        const add = t.closest('[data-add]');
        if (add) { const r = V.add(add.dataset.add); U.toast(r.ok ? '“' + add.dataset.add + '” defterine eklendi. Bugün ilk tekrarı yapabilirsin.' : 'Bu kelime zaten defterinde.', r.ok ? 'good' : 'warn'); if (!$('[data-bank]').closest('[role="tabpanel"]').hidden) renderBank(); else renderCards(); updateTabCounts(); L.checkBadges(); return; }
        const ins = t.closest('[data-ins]'); if (ins) { insertIntoWriting(ins.dataset.ins); return; }
        const nbf = t.closest('[data-nbf]'); if (nbf) { f.nb = nbf.dataset.nbf; renderNotebook(); return; }
        const rm = t.closest('[data-rm]');
        if (rm) { if (await U.confirm({ title: 'Kelime çıkarılsın mı?', message: '“' + rm.dataset.rm + '” defterinden ve tekrar programından çıkarılacak.', confirmLabel: 'Çıkar', danger: true })) { V.remove(rm.dataset.rm); renderNotebook(); updateTabCounts(); } return; }
        if (t.closest('[data-custom]')) { addCustom(); return; }
        if (t.closest('[data-flip]')) { flip(); return; }
        const rv = t.closest('button[data-rv]'); if (rv) { answer(rv.dataset.rv === '1'); return; }
        const gt = t.closest('[data-gotab]'); if (gt) { tabCtl.select(gt.dataset.gotab); return; }
        if (t.closest('[data-fcflip]')) { t.closest('[data-fcflip]').classList.toggle('flipped'); return; }
        const fn = t.closest('[data-fcn]'); if (fn) { fcI = (fcI + (+fn.dataset.fcn) + fcList.length) % fcList.length; renderCards(); return; }
        if (t.closest('[data-fcs]')) { renderCards(true); return; }
      });
      root.addEventListener('change', e => {
        const s = e.target.closest('[data-status]');
        if (s) { V.setStatus(s.dataset.status, s.value); U.toast('Durum güncellendi: ' + V.STATUS[s.value], 'good'); renderNotebook(); updateTabCounts(); }
      });
      const onKey = e => {
        if (e.target.matches('input, textarea, select')) return;
        const rvPanel = $('[data-rv]'); if (!rvPanel || rvPanel.closest('[role="tabpanel"]').hidden) {
          const fc = $('[data-fcflip]');
          if (fc && !fc.closest('[role="tabpanel"]').hidden && e.key === ' ' && document.activeElement === fc) { e.preventDefault(); fc.classList.toggle('flipped'); }
          return;
        }
        if (e.key === ' ' || e.key === 'Enter') { if (document.activeElement && document.activeElement.matches('[data-flip]')) { e.preventDefault(); flip(); } }
        if (e.key === '1' || e.key === '2') { const card = $('[data-rv] [data-flip]'); if (card && card.classList.contains('flipped')) answer(e.key === '2'); }
      };
      document.addEventListener('keydown', onKey);
      if (params.tab === 'review') renderReview(true);
      if (params.tab === 'notebook') renderNotebook();
      return () => document.removeEventListener('keydown', onKey);
    }
  };

  /* ───────────────────────── PHRASE LIBRARY ───────────────────────── */
  EWP.views.phrases = {
    title: 'Connector & Phrase Library',
    render(root) {
      const f = { q: '', cat: 'all', level: 'all' };
      root.innerHTML = '<div class="page-intro"><div><h1>Connector & Phrase Library</h1><p>' + D.phrasesRaw.length + ' ifade, 11 kategori. “Yazıya ekle” ile ifadeyi son çalıştığın taslağın imleç konumuna ekle.</p></div></div>' +
        '<div class="card"><div class="row" style="margin-bottom:12px"><div style="flex:1;min-width:200px"><label class="sr-only" for="ph-q">İfade ara</label><input class="input" id="ph-q" placeholder="İfade, Türkçe karşılık veya örnek ara…"></div><label class="sr-only" for="ph-l">Seviye</label><select class="select" id="ph-l" style="width:auto"><option value="all">Tüm seviyeler</option><option>B1</option><option>B2</option><option>C1</option></select></div>' +
        '<div class="seg" role="group" aria-label="Kategori" style="margin-bottom:12px" data-cats></div><div data-list></div></div>';
      const $ = s => root.querySelector(s);
      function cats() { $('[data-cats]').innerHTML = [['all', 'Tümü']].concat(Object.keys(D.phraseCategories).map(k => [k, D.phraseCategories[k]])).map(c => '<button data-cat="' + c[0] + '" aria-pressed="' + (f.cat === c[0]) + '">' + esc(c[1]) + '</button>').join(''); }
      function list() {
        const items = D.phrasesRaw.filter(p => (f.cat === 'all' || p[3] === f.cat) && (f.level === 'all' || p[2] === f.level) && (!f.q || (p[0] + ' ' + p[1] + ' ' + p[5]).toLowerCase().indexOf(f.q) >= 0));
        $('[data-list]').innerHTML = '<p class="small muted">' + items.length + ' ifade</p>' + (items.length ? items.map((p, i) => '<div class="vocab-row"><div><div class="row"><span class="w">' + esc(p[0]) + '</span><span class="pill lvl-' + p[2] + '">' + p[2] + '</span><span class="pill">' + esc(D.phraseCategories[p[3]]) + '</span></div><div>' + esc(p[1]) + ' — <span class="muted">' + esc(p[4]) + '</span></div><div class="ex">' + esc(p[5]) + '</div>' + (p[6] ? '<div class="small"><b>Alternatif:</b> ' + esc(p[6]) + '</div>' : '') + '</div>' +
          '<div class="row" style="align-items:flex-start"><button class="btn btn-sm btn-primary" data-ins="' + esc(p[0]) + '">' + icon('plus') + 'Yazıya ekle</button><button class="icon-btn" data-copy="' + esc(p[0]) + '" aria-label="' + esc(p[0]) + ' ifadesini kopyala" title="Kopyala">' + icon('copy') + '</button></div></div>').join('') : '<div class="empty"><h3>Sonuç yok</h3></div>');
      }
      cats(); list();
      $('#ph-q').addEventListener('input', U.debounce(e => { f.q = e.target.value.toLowerCase().trim(); list(); }, 200));
      $('#ph-l').addEventListener('change', e => { f.level = e.target.value; list(); });
      root.addEventListener('click', e => {
        const c = e.target.closest('[data-cat]'); if (c) { f.cat = c.dataset.cat; cats(); list(); return; }
        const i = e.target.closest('[data-ins]'); if (i) { insertIntoWriting(i.dataset.ins); return; }
        const cp = e.target.closest('[data-copy]'); if (cp) U.copyText(cp.dataset.copy).then(ok => U.toast(ok ? 'Kopyalandı.' : 'Kopyalanamadı.', ok ? 'good' : 'warn'));
      });
      return null;
    }
  };

  /* ───────────────────────── GRAMMAR & ERROR CENTER ───────────────────────── */
  function quizBlock(container, questions, opts) {
    // renders a sequential multiple-choice quiz; opts.onAnswer(q, correct), opts.onDone(correct,total)
    let i = 0, correct = 0;
    function draw() {
      if (i >= questions.length) {
        container.innerHTML = '<div class="empty" style="padding:16px">' + icon('trophy') + '<h3>' + correct + ' / ' + questions.length + ' doğru</h3><p>' + esc(correct === questions.length ? 'Mükemmel!' : correct >= questions.length * 2 / 3 ? 'Çok iyi! Kalan hatalarını açıklamalardan tekrar et.' : 'Açıklamaları tekrar okuyup yeniden dene.') + '</p><button class="btn" data-qr>' + icon('reset') + 'Tekrar dene</button></div>';
        container.querySelector('[data-qr]').addEventListener('click', () => { i = 0; correct = 0; if (opts.reshuffle) questions = opts.reshuffle(); draw(); });
        if (opts.onDone) opts.onDone(correct, questions.length);
        return;
      }
      const q = questions[i];
      container.innerHTML = '<p class="small muted">Soru ' + (i + 1) + ' / ' + questions.length + (q.title ? ' · ' + esc(q.title) : '') + '</p><div class="quiz-q">' + esc(q.q) + '</div>' +
        q.o.map((o, k) => '<button class="quiz-opt" data-k="' + k + '">' + String.fromCharCode(65 + k) + ') ' + esc(o) + '</button>').join('') + '<div data-fb aria-live="polite"></div>';
      container.querySelectorAll('[data-k]').forEach(b => b.addEventListener('click', () => {
        const k = +b.dataset.k, ok = k === q.a;
        if (ok) correct++;
        container.querySelectorAll('[data-k]').forEach(x => { x.disabled = true; if (+x.dataset.k === q.a) x.classList.add('correct'); });
        if (!ok) b.classList.add('wrong');
        container.querySelector('[data-fb]').innerHTML = '<div class="quiz-feedback ' + (ok ? 'notice good' : 'notice bad') + '"><div><b>' + (ok ? 'Doğru!' : 'Yanlış.') + '</b> ' + esc(q.e || q.tr || '') + '</div></div><button class="btn btn-primary" style="margin-top:10px" data-next>' + (i + 1 < questions.length ? 'Sonraki soru' : 'Sonucu gör') + '</button>';
        if (opts.onAnswer) opts.onAnswer(q, ok);
        const n = container.querySelector('[data-next]'); n.focus();
        n.addEventListener('click', () => { i++; draw(); });
      }));
    }
    draw();
  }

  EWP.views.grammar = {
    title: 'Grammar & Error Center',
    render(root, params) {
      const T = U.tabsHtml([['stats', 'Hata İstatistikleri'], ['notebook', 'Hata Defterim'], ['quiz', 'Hatalarımdan Mini Test'], ['catalog', 'Kural Kataloğu (' + EWP.grammar.RULES.length + ')']], params.tab || 'stats');
      root.innerHTML = '<div class="page-intro"><div><h1>Grammar & Error Center</h1><p>Analiz ettiğin her yazının hataları burada birikir. Tekrarlayan hatalarını gör, açıklamalarını oku ve kendi hatalarından üretilen testlerle pekiştir.</p></div></div><div class="card">' + T.bar +
        T.panel('stats', '<div data-st></div>') + T.panel('notebook', '<div data-nb></div>') + T.panel('quiz', '<div data-qz></div>') + T.panel('catalog', '<div data-cat></div>') + '</div>';
      const $ = s => root.querySelector(s);
      const es = L.errorStats();
      const rec = L.recurring(5);
      const CATS = EWP.grammar.CATS;
      // stats
      if (!es.docs) {
        $('[data-st]').innerHTML = '<div class="empty">' + icon('chart') + '<h3>Henüz analiz yok</h3><p>Essay, e-posta veya paragraf yazıp “Analiz Et” dediğinde hataların burada istatistiğe dönüşür.</p><a class="btn btn-primary" href="#/essay">Essay Studio’ya git</a></div>';
      } else {
        const catItems = Object.keys(es.byCat).map(k => ({ label: CATS[k] || k, value: es.byCat[k] })).sort((a, b) => b.value - a.value);
        $('[data-st]').innerHTML = '<div class="grid grid-4"><div class="stat"><div class="k">Analiz edilen yazı</div><div class="v">' + es.docs + '</div></div><div class="stat"><div class="k">Toplam tespit</div><div class="v">' + es.total + '</div><div class="s">hata + kontrol et</div></div><div class="stat"><div class="k">Farklı hata türü</div><div class="v">' + es.rules.length + '</div></div><div class="stat"><div class="k">Tekrarlayan hata</div><div class="v">' + rec.length + '</div><div class="s">son 5 yazıda ≥2 kez</div></div></div>' +
          (rec.length ? '<h3 style="margin-top:18px">Tekrarlayan hataların</h3>' + rec.map(r => '<div class="notice ' + (r.resolvedAt ? 'good' : 'warn') + '" style="margin-bottom:8px">' + icon(r.resolvedAt ? 'checkCircle' : 'alert') + '<div class="grow"><b>' + esc(r.title) + '</b> — ' + esc(r.message) + '<div class="small">' + esc(r.tr) + '</div></div></div>').join('') : '') +
          '<div class="grid grid-2" style="margin-top:18px"><div><h3>Kategoriye göre</h3>' + U.barList(catItems.slice(0, 10)) + '</div>' +
          '<div><h3>Hata yoğunluğu (100 kelimede kesin hata)</h3><div data-trend></div><p class="small muted">Son ' + es.trend.length + ' analiz. Düşen çizgi, gelişim demektir.</p><details><summary class="small" style="cursor:pointer">Tablo görünümü</summary><div class="table-wrap" style="margin-top:6px"><table class="table"><thead><tr><th>Tarih</th><th>Yazı</th><th>Hata/100</th></tr></thead><tbody>' + es.trend.map(t => '<tr><td>' + U.fmtDate(t.at) + '</td><td>' + esc(t.title) + '</td><td>' + t.per100 + '</td></tr>').join('') + '</tbody></table></div></details></div></div>' +
          '<h3 style="margin-top:18px">En sık hata türlerin</h3><div class="table-wrap"><table class="table"><thead><tr><th>Hata</th><th>Kategori</th><th>Toplam</th><th>Kaç yazıda</th><th>Son görülme</th></tr></thead><tbody>' +
          es.rules.slice(0, 12).map(r => { const inf = EWP.grammar.info(r.ruleId) || { title: r.ruleId }; return '<tr><td><b>' + esc(inf.title) + '</b></td><td>' + esc(CATS[r.cat] || r.cat) + '</td><td>' + r.count + '</td><td>' + r.docs + '</td><td>' + U.fmtDate(r.lastAt) + '</td></tr>'; }).join('') + '</tbody></table></div>';
        if (es.trend.length) U.lineChart($('[data-trend]'), { values: es.trend.map(t => t.per100), labels: es.trend.map(t => U.fmtShort(t.at)), titles: es.trend.map(t => t.title + ' (' + U.fmtShort(t.at) + ')'), name: 'Hata yoğunluğu', max: Math.max(4, ...es.trend.map(t => t.per100)), unit: ' hata/100' });
      }
      // notebook
      function renderNb() {
        const res = S.get('errors').resolved || {};
        $('[data-nb]').innerHTML = es.rules.length ? '<p class="small">Her satır senin yazılarından alınmış gerçek örnekleri gösterir. Bir hata türünü öğrendiğini düşünüyorsan “Öğrendim” olarak işaretle; yeniden tekrar ederse uyarı görmeye devam edersin.</p>' +
          es.rules.map(r => {
            const inf = EWP.grammar.info(r.ruleId) || { title: r.ruleId, tr: '', ex: [] };
            const rr = rec.find(x => x.ruleId === r.ruleId);
            return '<div class="crit-card" style="margin-bottom:10px"><h4><span>' + esc(inf.title) + ' <span class="muted tiny">· ' + esc(CATS[r.cat] || r.cat) + '</span></span><span class="row">' + (rr ? '<span class="pill warn">' + esc(rr.message) + '</span>' : '') + '<span class="pill">' + r.count + ' kez</span></span></h4>' +
              '<div class="small">' + esc(inf.tr) + '</div>' +
              '<div class="small" style="margin-top:6px"><b>Senin örneklerin:</b><ul class="bullets">' + r.examples.map(x => '<li><span class="wrong" style="text-decoration:line-through;text-decoration-color:var(--bad)">' + esc(x.text) + '</span> → <b style="color:var(--good)">' + esc(x.fix) + '</b> <span class="muted">(' + esc(x.title) + ', ' + U.fmtDate(x.at) + ')</span></li>').join('') + '</ul></div>' +
              (inf.ex && inf.ex.length >= 2 ? '<div class="ex-pair"><div class="ex-box wrong"><span class="lbl">Yanlış</span>' + esc(inf.ex[0]) + '</div><div class="ex-box right"><span class="lbl">Doğru</span>' + esc(inf.ex[1]) + '</div></div>' : '') +
              '<label class="switch small" style="margin-top:6px"><input type="checkbox" data-res="' + esc(r.ruleId) + '"' + (res[r.ruleId] ? ' checked' : '') + '> Öğrendim' + (res[r.ruleId] ? ' (' + U.fmtDate(res[r.ruleId]) + ')' : '') + '</label></div>';
          }).join('') : '<div class="empty"><h3>Hata defterin boş</h3><p>Yazılarını analiz ettikçe tespit edilen hatalar burada toplanır.</p></div>';
      }
      renderNb();
      $('[data-nb]').addEventListener('change', e => { const c = e.target.closest('[data-res]'); if (c) { L.setResolved(c.dataset.res, c.checked); U.toast(c.checked ? 'Öğrenildi olarak işaretlendi.' : 'İşaret kaldırıldı.', 'good'); renderNb(); } });
      // quiz
      const makeQuiz = () => L.errorQuiz(6);
      let qz = makeQuiz();
      $('[data-qz]').innerHTML = '<div class="notice info" style="margin-bottom:12px">' + icon('info') + '<div>' + (qz.personal ? 'Bu test, senin yazılarında tespit edilen hata türlerinden üretildi.' : 'Henüz yeterli hata verin yok; test, Türk öğrencilerin en sık yaptığı hatalardan üretildi.') + ' Günde bir kez tamamlamak +10 XP kazandırır.</div></div><div data-qbody></div>';
      quizBlock($('[data-qbody]'), qz.questions.map(q => Object.assign({}, q, { e: 'Doğrusu: “' + q.right + '”. ' + q.tr })), {
        reshuffle: () => makeQuiz().questions.map(q => Object.assign({}, q, { e: 'Doğrusu: “' + q.right + '”. ' + q.tr })),
        onAnswer: (q, ok) => L.recordQuiz(q.ruleId, ok),
        onDone: (c, t) => { L.markActivity('lessons'); if (c >= Math.ceil(t / 2)) { const x = L.award('errquiz:' + S.today(), 10, 'Hata testi', 'quiz'); if (x) U.toast('Günlük hata testi tamamlandı · +' + x + ' XP', 'good'); } }
      });
      // catalog
      let catF = 'all', catQ = '';
      function renderCat() {
        const rules = EWP.grammar.RULES.filter(r => (catF === 'all' || r.cat === catF) && (!catQ || (r.title + ' ' + r.tr + ' ' + (r.ex || []).join(' ')).toLowerCase().indexOf(catQ) >= 0));
        $('[data-catlist]').innerHTML = '<p class="small muted">' + rules.length + ' kural</p>' + rules.map(r => '<div class="crit-card" style="margin-bottom:8px"><h4><span>' + esc(r.title) + '</span><span class="pill ' + (r.sev === 'error' ? 'bad' : r.sev === 'check' ? 'warn' : 'info') + '">' + (r.sev === 'error' ? 'Hata' : r.sev === 'check' ? 'Kontrol et' : 'Üslup') + '</span></h4><div class="small">' + esc(r.tr) + '</div>' + (r.ex && r.ex.length >= 2 ? '<div class="ex-pair"><div class="ex-box wrong"><span class="lbl">Yanlış</span>' + esc(r.ex[0]) + '</div><div class="ex-box right"><span class="lbl">Doğru</span>' + esc(r.ex[1]) + '</div></div>' : '') + '</div>').join('');
      }
      $('[data-cat]').innerHTML = '<div class="row" style="margin-bottom:12px"><div style="flex:1;min-width:200px"><label class="sr-only" for="rc-q">Kural ara</label><input class="input" id="rc-q" placeholder="Kural ara (ör. depend, article, since)…"></div><label class="sr-only" for="rc-c">Kategori</label><select class="select" id="rc-c" style="width:auto"><option value="all">Tüm kategoriler</option>' + Object.keys(CATS).map(k => '<option value="' + k + '">' + esc(CATS[k]) + '</option>').join('') + '</select></div><div data-catlist></div>';
      $('#rc-q').addEventListener('input', U.debounce(e => { catQ = e.target.value.toLowerCase().trim(); renderCat(); }, 200));
      $('#rc-c').addEventListener('change', e => { catF = e.target.value; renderCat(); });
      renderCat();
      U.tabs(root.querySelector('.card'));
      return null;
    }
  };

  /* ───────────────────────── PERSONAL LEARNING CENTER ───────────────────────── */
  function skillCharts(box, hist) {
    if (!hist.length) { box.innerHTML = '<div class="empty">' + icon('chart') + '<h3>Henüz ilerleme verisi yok</h3><p>Analiz edilmiş bir yazıyı arşive kaydettiğinde 7 becerideki gelişimin burada çizilir.</p></div>'; return; }
    box.innerHTML = '<div class="grid grid-4" style="grid-template-columns:repeat(auto-fill,minmax(230px,1fr))">' + L.SKILLS.map(s => {
      const last = hist[hist.length - 1].skills[s[0]], first = hist[0].skills[s[0]];
      const d = last - first;
      return '<div class="crit-card"><div class="row between"><b class="small">' + s[1] + '</b><span class="small"><b>' + last + '</b>' + (hist.length > 1 ? ' <span class="' + (d >= 0 ? 'delta-up' : 'delta-down') + '">' + (d >= 0 ? '+' : '') + d + '</span>' : '') + '</span></div><div data-sk="' + s[0] + '"></div></div>';
    }).join('') + '</div><details style="margin-top:10px"><summary class="small" style="cursor:pointer">Tablo görünümü</summary><div class="table-wrap" style="margin-top:6px"><table class="table"><thead><tr><th>Tarih</th><th>Yazı</th>' + L.SKILLS.map(s => '<th>' + s[1] + '</th>').join('') + '</tr></thead><tbody>' +
      hist.map(h => '<tr><td>' + U.fmtDate(h.at) + '</td><td>' + esc(h.title) + '</td>' + L.SKILLS.map(s => '<td>' + h.skills[s[0]] + '</td>').join('') + '</tr>').join('') + '</tbody></table></div></details>';
    L.SKILLS.forEach(s => U.lineChart(box.querySelector('[data-sk="' + s[0] + '"]'), { values: hist.map(h => h.skills[s[0]]), labels: hist.map(h => U.fmtShort(h.at)), titles: hist.map(h => h.title + ' · ' + U.fmtShort(h.at)), name: s[1], max: 100, height: 96, ticks: [0, 50, 100] }));
  }
  function delta(a, b, unit) { if (b === null || b === undefined) return ''; const d = a - b; return '<span class="' + (d >= 0 ? 'delta-up' : 'delta-down') + '">' + (d >= 0 ? '▲ +' : '▼ ') + d + (unit || '') + '</span> <span class="muted">önceki haftaya göre</span>'; }
  function weeklyHtml(w) {
    return '<div class="grid grid-4"><div class="stat"><div class="k">Yazılan kelime</div><div class="v">' + w.words + '</div><div class="s">' + delta(w.words, w.wordsPrev) + '</div></div>' +
      '<div class="stat"><div class="k">Aktif yazma süresi</div><div class="v">' + w.minutes + ' dk</div><div class="s">' + delta(w.minutes, w.minutesPrev, ' dk') + '</div></div>' +
      '<div class="stat"><div class="k">Kaydedilen yazı</div><div class="v">' + w.writings + '</div><div class="s">' + delta(w.writings, w.writingsPrev) + '</div></div>' +
      '<div class="stat"><div class="k">Ortalama puan</div><div class="v">' + (w.avgScore === null ? '—' : w.avgScore) + '</div><div class="s">' + (w.avgScore !== null && w.avgScorePrev !== null ? delta(w.avgScore, w.avgScorePrev) : 'Bu hafta analizli kayıt ' + (w.avgScore === null ? 'yok' : 'var')) + '</div></div></div>';
  }
  EWP.views.progress = {
    title: 'Personal Learning Center',
    render(root) {
      const g = S.get('game'), lv = L.levelInfo(g.xp), sk = L.streak(), w = L.weeklyReport();
      const les = S.get('lessons');
      const done = D.lessons.filter(l => (les[l.id] || {}).status === 'completed').length;
      const events = Object.keys(g.events).map(k => Object.assign({ key: k }, g.events[k])).sort((a, b) => a.at < b.at ? 1 : -1).slice(0, 12);
      root.innerHTML = '<div class="page-intro"><div><h1>Personal Learning Center</h1><p>XP, rozetler, seri, haftalık rapor ve 7 becerideki gelişimin. Tüm sayılar kendi çalışmalarından hesaplanır.</p></div></div>' +
        '<div class="stats-grid"><div class="stat"><div class="k">' + icon('star') + 'Seviye</div><div class="v">Lv ' + lv.level + '</div><div class="s">' + lv.into + ' / ' + lv.need + ' XP</div>' + U.progressBar(lv.pct) + '</div>' +
        '<div class="stat"><div class="k">' + icon('star') + 'Toplam XP</div><div class="v">' + g.xp + '</div><div class="s">Bu hafta +' + w.xp + '</div></div>' +
        '<div class="stat"><div class="k">' + icon('flame') + 'Seri</div><div class="v">' + sk.current + ' gün</div><div class="s">En uzun: ' + sk.max + ' gün · ' + (sk.activeToday ? 'bugün aktifsin ✓' : 'bugün henüz çalışmadın') + '</div></div>' +
        '<div class="stat"><div class="k">' + icon('book') + 'Dersler</div><div class="v">' + done + ' / ' + D.lessons.length + '</div><div class="s">tamamlandı</div></div></div>' +
        '<div class="card" style="margin-top:16px"><div class="card-head"><h2>Haftalık rapor</h2><span class="small muted">Son 7 gün</span></div>' + weeklyHtml(w) +
        '<div class="grid grid-2" style="margin-top:14px"><div><h4>Günlük kelime</h4><div data-wk></div></div><div><h4>Bu haftanın öne çıkanları</h4><ul class="list small"><li>Aktif gün: <b>' + w.activeDays + ' / 7</b></li><li>Kelime tekrarı: <b>' + w.reviews + '</b></li><li>Ders / test: <b>' + w.lessons + '</b></li><li>En sık hata: ' + (w.topErrors.length ? w.topErrors.map(e => '<b>' + esc(e.title) + '</b> (' + e.count + ')').join(', ') : '<span class="muted">bu hafta analiz yok</span>') + '</li></ul></div></div></div>' +
        '<div class="card"><div class="card-head"><h2>7 becerideki gelişim</h2><span class="small muted">Kayıtlı ve analiz edilmiş son 12 yazı</span></div><div data-skills></div></div>' +
        '<div class="card"><div class="card-head"><h2>Rozetler</h2><span class="small muted">' + Object.keys(g.badges).length + ' / ' + L.BADGES.length + '</span></div><div class="badges">' + L.BADGES.map(b => '<div class="badge-card ' + (g.badges[b.id] ? 'earned' : '') + '"><div class="ic">' + icon(b.icon === 'mail' ? 'mail' : b.icon === 'pen' ? 'pen' : b.icon === 'book' ? 'book' : b.icon === 'cards' ? 'cards' : b.icon === 'flame' ? 'flame' : b.icon === 'stack' ? 'stack' : b.icon === 'target' ? 'target' : 'trophy') + '</div><div class="n">' + esc(b.name) + '</div><div class="d">' + esc(b.desc) + '</div>' + (g.badges[b.id] ? '<div class="tiny" style="margin-top:4px;color:var(--good)">✓ ' + U.fmtDate(g.badges[b.id]) + '</div>' : '<div class="tiny muted" style="margin-top:4px">Kilitli</div>') + '</div>').join('') + '</div></div>' +
        '<div class="grid grid-2" style="margin-top:16px"><div class="card"><div class="card-head"><h2>Çalışma takvimi</h2></div>' + U.heatmap(null, k => (g.days[k] || {}).words || 0, 18) + '<div class="legend-scale" style="margin-top:8px">Az <span style="background:var(--heat-0)"></span><span style="background:var(--heat-1)"></span><span style="background:var(--heat-2)"></span><span style="background:var(--heat-3)"></span><span style="background:var(--heat-4)"></span> Çok (kelime/gün)</div></div>' +
        '<div class="card"><div class="card-head"><h2>Son XP kazanımları</h2></div>' + (events.length ? '<ul class="list small">' + events.map(e => '<li class="row between"><span>' + esc(e.label || e.key) + '</span><span><b>+' + e.xp + ' XP</b> <span class="muted">' + U.fmtDate(e.at) + '</span></span></li>').join('') + '</ul>' : '<p class="muted small">Henüz XP kazanmadın. Bir yazı kaydet, kelime tekrar et veya bir ders tamamla.</p>') +
        '<details style="margin-top:8px"><summary class="small" style="cursor:pointer">XP nasıl kazanılır?</summary><ul class="bullets small"><li>İlk yazı: 20 · Essay kaydı: 30 · E-posta: 20 · Paragraf: 10 · Sınav: 25</li><li>80+ puan: 15 · Günün görevi: 15 · Günlük kelime hedefi: 10</li><li>Hata düzeltme: 5 (yazı başına hata türü başına bir kez, günlük en fazla 50)</li><li>Kelimeyi ilk kez hatırlama: 5 · Ders tamamlama: 10 · Günlük hata testi: 10</li><li>Aynı metni tekrar kaydetmek, çok kısa yazılar ve aynı eylemi tekrarlamak XP kazandırmaz; günlük yazma XP’si 150 ile sınırlıdır.</li></ul></details></div></div>';
      U.columnChart(root.querySelector('[data-wk]'), { values: w.days.map(d => d.words), labels: w.days.map(d => U.WEEKDAYS[EWP.store.parseDay(d.date).getDay()]), titles: w.days.map(d => U.fmtDate(d.date)), name: 'Günlük yazılan kelime', unit: ' kelime' });
      skillCharts(root.querySelector('[data-skills]'), L.skillHistory(12));
      return null;
    }
  };

  /* ───────────────────────── WRITING GUIDE ───────────────────────── */
  EWP.views.guide = {
    title: 'Writing Guide',
    render(root, params) {
      if (params.l) { const l = D.lessons.find(x => x.id === params.l); if (l) return lesson(root, l); }
      const les = S.get('lessons');
      const card = l => { const s = (les[l.id] || {}).status || 'new'; return '<a class="lesson-card" href="#/guide?l=' + l.id + '" style="text-decoration:none;color:inherit"><span class="row"><span class="pill lvl-' + l.level + '">' + l.level + '</span><span class="pill ' + (s === 'completed' ? 'good' : s === 'started' ? 'warn' : '') + '">' + (s === 'completed' ? '✓ Tamamlandı' : s === 'started' ? 'Devam ediyor' : 'Başlanmadı') + '</span></span><span class="t">' + esc(l.title) + '</span><span class="small muted">' + esc(l.intro.slice(0, 110)) + '…</span></a>'; };
      const g = D.lessons.filter(l => l.group === 'grammar'), a = D.lessons.filter(l => l.group === 'academic');
      const done = arr => arr.filter(l => (les[l.id] || {}).status === 'completed').length;
      root.innerHTML = '<div class="page-intro"><div><h1>Writing Guide</h1><p>15 gramer ve 10 akademik yazma dersi. Her derste Türkçe açıklama, örnekler, yanlış/doğru karşılaştırması ve açıklamalı mini test var.</p></div></div>' +
        '<div class="card"><div class="card-head"><h2>Gramer dersleri</h2><span class="small muted">' + done(g) + ' / ' + g.length + ' tamamlandı</span></div>' + U.progressBar(100 * done(g) / g.length, 'good') + '<div class="lesson-grid" style="margin-top:14px">' + g.map(card).join('') + '</div></div>' +
        '<div class="card"><div class="card-head"><h2>Akademik yazma dersleri</h2><span class="small muted">' + done(a) + ' / ' + a.length + ' tamamlandı</span></div>' + U.progressBar(100 * done(a) / a.length, 'good') + '<div class="lesson-grid" style="margin-top:14px">' + a.map(card).join('') + '</div></div>';
      return null;
    }
  };
  function lesson(root, l) {
    L.startLesson(l.id);
    const idx = D.lessons.indexOf(l), next = D.lessons[idx + 1], prev = D.lessons[idx - 1];
    const st = L.lessonState(l.id);
    root.innerHTML = '<div class="row" style="margin-bottom:12px"><a class="btn btn-sm btn-ghost" href="#/guide">' + icon('chevronLeft') + 'Tüm dersler</a></div>' +
      '<div class="page-intro"><div><div class="row"><span class="pill lvl-' + l.level + '">' + l.level + '</span><span class="pill">' + (l.group === 'grammar' ? 'Gramer' : 'Akademik yazma') + '</span><span class="pill ' + (st.status === 'completed' ? 'good' : 'warn') + '" data-status>' + (st.status === 'completed' ? '✓ Tamamlandı' : 'Devam ediyor') + '</span></div><h1 style="margin-top:8px">' + esc(l.title) + '</h1><p>' + esc(l.intro) + '</p></div></div>' +
      '<div class="grid grid-2"><div class="card"><h3>Kurallar</h3><ul class="bullets">' + l.rules.map(r => '<li>' + esc(r) + '</li>').join('') + '</ul></div>' +
      '<div class="card" style="margin-top:0"><h3>Örnek cümleler</h3><ul class="list">' + l.examples.map(e => '<li><div><b>' + esc(e[0]) + '</b></div><div class="small muted">' + esc(e[1]) + '</div></li>').join('') + '</ul></div></div>' +
      '<div class="card"><h3>Yanlış / Doğru</h3>' + l.wrong.map(w => '<div class="ex-pair"><div class="ex-box wrong"><span class="lbl">✗ Yanlış</span>' + esc(w[0]) + '</div><div class="ex-box right"><span class="lbl">✓ Doğru</span>' + esc(w[1]) + '</div></div><p class="small muted" style="margin:0 0 10px">' + esc(w[2]) + '</p>').join('') + '</div>' +
      '<div class="card"><div class="card-head"><h3>Mini test</h3><span class="small muted">En iyi sonuç: ' + (st.best || 0) + ' / ' + l.quiz.length + ' · Geçmek için ' + Math.ceil(l.quiz.length * 2 / 3) + ' doğru</span></div><div data-quiz></div></div>' +
      '<div class="row between" style="margin-top:16px">' + (prev ? '<a class="btn" href="#/guide?l=' + prev.id + '">' + icon('chevronLeft') + esc(prev.title) + '</a>' : '<span></span>') + (next ? '<a class="btn" href="#/guide?l=' + next.id + '">' + esc(next.title) + icon('chevron') + '</a>' : '') + '</div>';
    quizBlock(root.querySelector('[data-quiz]'), l.quiz.map(q => ({ q: q.q, o: q.o, a: q.a, e: q.e })), {
      onDone: (c, t) => {
        const r = L.finishQuiz(l.id, c, t);
        if (r.passed) { U.toast('Ders tamamlandı!' + (r.xp ? ' +' + r.xp + ' XP' : ''), 'good'); const s = root.querySelector('[data-status]'); s.className = 'pill good'; s.textContent = '✓ Tamamlandı'; }
        EWP.app.refreshChrome();
      }
    });
    return null;
  }
  EWP.centers = { quizBlock: quizBlock, skillCharts: skillCharts, weeklyHtml: weeklyHtml };
})();
