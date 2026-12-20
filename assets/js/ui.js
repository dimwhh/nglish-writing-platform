/* ==========================================================================
   ui.js — shared UI building blocks: icons, toasts, modals, charts,
   editor (custom undo/redo, counters, autosave hooks), timer, analysis view.
   No alert()/confirm()/prompt() anywhere: in-app modals and toasts only.
   ========================================================================== */
(function () {
  'use strict';
  const D = EWP.data;

  /* ───────────────────────── Basic helpers ───────────────────────── */
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.prototype.slice.call((root || document).querySelectorAll(sel));
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
  function debounce(fn, ms) { let t; const d = function () { const a = arguments, self = this; clearTimeout(t); t = setTimeout(() => fn.apply(self, a), ms); }; d.flush = () => { clearTimeout(t); fn(); }; d.cancel = () => clearTimeout(t); return d; }
  const MONTHS = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
  const WEEKDAYS = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];
  function fmtDate(iso, withTime) {
    if (!iso) return '—';
    const d = /^\d{4}-\d{2}-\d{2}$/.test(iso) ? EWP.store.parseDay(iso) : new Date(iso);
    if (isNaN(d)) return '—';
    let s = d.getDate() + ' ' + MONTHS[d.getMonth()] + ' ' + d.getFullYear();
    if (withTime) s += ', ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
    return s;
  }
  function fmtShort(iso) { const d = /^\d{4}-\d{2}-\d{2}$/.test(iso) ? EWP.store.parseDay(iso) : new Date(iso); return d.getDate() + ' ' + MONTHS[d.getMonth()]; }
  function relDay(key) {
    const n = EWP.store.daysBetween(EWP.store.today(), key);
    if (n === 0) return 'bugün'; if (n === 1) return 'yarın'; if (n === -1) return 'dün';
    return n > 0 ? n + ' gün sonra' : (-n) + ' gün önce';
  }
  function fmtTime(sec) { sec = Math.max(0, Math.round(sec)); return String(Math.floor(sec / 60)).padStart(2, '0') + ':' + String(sec % 60).padStart(2, '0'); }
  function countWords(t) { return (String(t || '').match(/[A-Za-z0-9]+(?:[-'’][A-Za-z0-9]+)*/g) || []).length; }
  function scoreClass(s) { return s >= 75 ? 'good' : s >= 50 ? 'warn' : 'bad'; }
  function scoreWord(s) { return s >= 85 ? 'Çok iyi' : s >= 75 ? 'İyi' : s >= 60 ? 'Orta' : s >= 45 ? 'Gelişmeli' : 'Zayıf'; }

  /* ───────────────────────── Icons (inline SVG, stroke) ───────────────────────── */
  const P = {
    dashboard: '<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
    pen: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    paragraph: '<path d="M4 6h16M4 10h16M4 14h10M4 18h13"/>',
    clock: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M9 2h6"/>',
    wand: '<path d="m15 4 5 5L9 20H4v-5Z"/><path d="M13 6l5 5"/>',
    cards: '<rect x="2" y="6" width="15" height="14" rx="2"/><path d="M7 2h13a2 2 0 0 1 2 2v12"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    checkCircle: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    archive: '<rect x="3" y="4" width="18" height="4" rx="1"/><path d="M5 8v11a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8M10 12h4"/>',
    book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2Z"/><path d="M4 19V5M8 7h7"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/>',
    flame: '<path d="M12 22c4 0 7-2.7 7-7 0-4-3-6-4-9-1.5 2-2 3.5-2 5-1.5-1-2.5-3-2.5-5C7 8 5 11 5 15c0 4.3 3 7 7 7Z"/>',
    star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9Z"/>',
    copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h8"/>',
    download: '<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>',
    upload: '<path d="M12 21V9M7 14l5-5 5 5M5 3h14"/>',
    expand: '<path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/>',
    shrink: '<path d="M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7"/>',
    undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>',
    redo: '<path d="m15 14 5-5-5-5"/><path d="M20 9H9a5 5 0 0 0 0 10h3"/>',
    save: '<path d="M5 3h11l5 5v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z"/><path d="M7 3v5h8M7 21v-7h10v7"/>',
    play: '<path d="M7 4v16l13-8Z"/>',
    pause: '<path d="M7 4h3v16H7zM14 4h3v16h-3z"/>',
    reset: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    trash: '<path d="M3 6h18M8 6V4h8v2M6 6l1 15h10l1-15"/>',
    edit: '<path d="M11 4H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-6"/><path d="M17.5 2.5a2.1 2.1 0 0 1 3 3L12 14l-4 1 1-4Z"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 16v-5M12 8h.01"/>',
    alert: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4M12 17h.01"/>',
    chevron: '<path d="m9 18 6-6-6-6"/>',
    chevronLeft: '<path d="m15 18-6-6 6-6"/>',
    trophy: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0Z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>',
    stack: '<path d="m12 2 9 5-9 5-9-5Z"/><path d="m3 12 9 5 9-5M3 17l9 5 9-5"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
    compare: '<rect x="3" y="4" width="7" height="16" rx="1"/><rect x="14" y="4" width="7" height="16" rx="1"/>',
    sparkle: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
    chart: '<path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 5-6"/>',
    lightbulb: '<path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V16h8v-1.3A7 7 0 0 0 12 2Z"/>',
    send: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
    table: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M3 15h18M9 4v16"/>',
    file: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9Z"/><path d="M14 3v6h6"/>',
    history: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/>'
  };
  function icon(name, cls) { return '<svg class="i ' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + (P[name] || P.info) + '</svg>'; }

  /* ───────────────────────── Toasts ───────────────────────── */
  function toast(msg, type, opts) {
    opts = opts || {};
    const settings = EWP.store.get('settings');
    if (settings.notify && settings.notify.toasts === false && !opts.force && type !== 'bad' && type !== 'warn') return;
    const box = $('#toasts');
    if (!box) return;
    const el = document.createElement('div');
    el.className = 'toast ' + (type || '');
    el.setAttribute('role', type === 'bad' ? 'alert' : 'status');
    el.innerHTML = '<div class="grow">' + (opts.html ? msg : esc(msg)) + '</div>' +
      (opts.action ? '<button class="btn btn-sm" data-act>' + esc(opts.action.label) + '</button>' : '') +
      '<button class="x" aria-label="Bildirimi kapat">×</button>';
    const close = () => { if (el.parentNode) el.parentNode.removeChild(el); };
    el.querySelector('.x').addEventListener('click', close);
    if (opts.action) el.querySelector('[data-act]').addEventListener('click', () => { close(); opts.action.fn(); });
    box.appendChild(el);
    while (box.children.length > 4) box.removeChild(box.firstChild);
    setTimeout(close, opts.timeout || (opts.action ? 8000 : 4200));
  }

  /* ───────────────────────── Modals ───────────────────────── */
  let modalStack = [];
  function modal(o) {
    return new Promise(resolve => {
      const prevFocus = document.activeElement;
      const back = document.createElement('div');
      back.className = 'modal-backdrop';
      const id = 'm' + Math.random().toString(36).slice(2, 7);
      back.innerHTML = '<div class="modal ' + (o.size || '') + '" role="dialog" aria-modal="true" aria-labelledby="' + id + '">' +
        '<div class="modal-head"><h2 id="' + id + '">' + esc(o.title) + '</h2><button class="icon-btn" data-close aria-label="Kapat">' + icon('x') + '</button></div>' +
        '<div class="modal-body">' + (o.body || '') + '</div>' +
        (o.actions && o.actions.length ? '<div class="modal-foot">' + (o.footExtra || '') + o.actions.map((a, i) => '<button class="btn ' + (a.cls || '') + '" data-i="' + i + '">' + esc(a.label) + '</button>').join('') + '</div>' : '') +
        '</div>';
      document.body.appendChild(back);
      const dlg = back.querySelector('.modal');
      let done = false;
      function close(val) {
        if (done) return; done = true;
        document.removeEventListener('keydown', onKey, true);
        back.remove();
        modalStack = modalStack.filter(m => m !== back);
        if (prevFocus && prevFocus.focus) try { prevFocus.focus(); } catch (e) { /* ignore */ }
        resolve(val);
      }
      function onKey(e) {
        if (modalStack[modalStack.length - 1] !== back) return;
        if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(o.escValue !== undefined ? o.escValue : null); }
        if (e.key === 'Tab') {
          const f = $$('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])', dlg).filter(x => !x.disabled && x.offsetParent !== null);
          if (!f.length) return;
          const first = f[0], last = f[f.length - 1];
          if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
          else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
        }
      }
      document.addEventListener('keydown', onKey, true);
      modalStack.push(back);
      back.addEventListener('mousedown', e => { if (e.target === back && !o.noBackdropClose) close(null); });
      back.querySelector('[data-close]').addEventListener('click', () => close(null));
      $$('.modal-foot [data-i]', back).forEach(b => b.addEventListener('click', () => {
        const a = o.actions[+b.dataset.i];
        if (a.onClick) { const r = a.onClick(dlg, close); if (r === false) return; }
        close(a.value !== undefined ? a.value : a.label);
      }));
      if (o.onOpen) o.onOpen(dlg, close);
      const auto = dlg.querySelector('[autofocus]') || dlg.querySelector('.modal-foot .btn-primary, .modal-foot .btn-danger-solid') || dlg.querySelector('[data-close]');
      setTimeout(() => auto && auto.focus(), 20);
    });
  }
  function confirmBox(o) {
    return modal({
      title: o.title || 'Emin misin?',
      body: '<p>' + (o.html || esc(o.message || '')) + '</p>',
      actions: [{ label: o.cancelLabel || 'Vazgeç', value: false }, { label: o.confirmLabel || 'Onayla', cls: o.danger ? 'btn-danger-solid' : 'btn-primary', value: true }],
      escValue: false
    }).then(v => v === true);
  }

  /* ───────────────────────── File helpers ───────────────────────── */
  function download(filename, content, mime) {
    try {
      const blob = new Blob([content], { type: (mime || 'text/plain') + ';charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = filename;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
      return true;
    } catch (e) { toast('Dosya indirilemedi: ' + e.message, 'bad'); return false; }
  }
  function slug(s) { return String(s || 'writing').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50) || 'writing'; }
  function copyText(text) {
    const fallback = () => {
      const ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      let ok = false; try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      ta.remove();
      return ok;
    };
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(() => true, () => fallback());
    }
    return Promise.resolve(fallback());
  }
  function readFile(file) {
    return new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = () => rej(r.error); r.readAsText(file); });
  }

  /* ───────────────────────── Charts (SVG) ─────────────────────────
     Following the dataviz method: single-series charts use one hue,
     2px lines, ≥8px markers, recessive grid, crosshair + tooltip on hover,
     and every chart has a table view for accessibility. */
  function attachTooltip(box) {
    let tip = box.querySelector('.tooltip');
    if (!tip) { tip = document.createElement('div'); tip.className = 'tooltip'; tip.hidden = true; box.appendChild(tip); }
    return tip;
  }
  function lineChart(box, o) {
    // o: { values:[num], labels:[str], titles:[str], max, height, name, unit }
    const W = 320, H = o.height || 120, pl = 28, pr = 10, pt = 10, pb = 20;
    const n = o.values.length;
    const max = o.max || Math.max(1, ...o.values);
    const x = i => n <= 1 ? pl + (W - pl - pr) / 2 : pl + i * (W - pl - pr) / (n - 1);
    const y = v => pt + (H - pt - pb) * (1 - v / max);
    const ticks = o.ticks || [0, max / 2, max];
    let svg = '<svg class="chart-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(o.name + ': ' + o.values.join(', ')) + '">';
    ticks.forEach(t => { svg += '<line class="grid-line" x1="' + pl + '" x2="' + (W - pr) + '" y1="' + y(t) + '" y2="' + y(t) + '"/><text class="axis-label" x="' + (pl - 6) + '" y="' + (y(t) + 4) + '" text-anchor="end">' + Math.round(t) + '</text>'; });
    if (n) {
      const pts = o.values.map((v, i) => x(i).toFixed(1) + ',' + y(v).toFixed(1));
      if (n > 1) svg += '<path class="series-area" d="M' + x(0) + ',' + y(0) + ' L' + pts.join(' L') + ' L' + x(n - 1) + ',' + y(0) + 'Z"/><polyline class="series-line" points="' + pts.join(' ') + '"/>';
      const last = n - 1;
      svg += '<circle class="dot" cx="' + x(last) + '" cy="' + y(o.values[last]) + '" r="4.5"/>';
      if (o.labels) {
        svg += '<text class="axis-label" x="' + x(0) + '" y="' + (H - 4) + '" text-anchor="' + (n > 1 ? 'start' : 'middle') + '">' + esc(o.labels[0]) + '</text>';
        if (n > 1) svg += '<text class="axis-label" x="' + x(last) + '" y="' + (H - 4) + '" text-anchor="end">' + esc(o.labels[last]) + '</text>';
      }
      svg += '<line class="crosshair" x1="0" x2="0" y1="' + pt + '" y2="' + (H - pb) + '" visibility="hidden"/><circle class="dot hover-dot" r="5" visibility="hidden"/>';
      svg += '<rect class="hit" x="' + pl + '" y="0" width="' + (W - pl - pr) + '" height="' + H + '"/>';
    }
    svg += '</svg>';
    box.classList.add('chart-box');
    box.innerHTML = svg;
    if (!n) return;
    const el = box.querySelector('svg'), tip = attachTooltip(box);
    const ch = el.querySelector('.crosshair'), hd = el.querySelector('.hover-dot');
    function show(clientX) {
      const r = el.getBoundingClientRect();
      const sx = (clientX - r.left) * W / r.width;
      let i = n <= 1 ? 0 : Math.round((sx - pl) / ((W - pl - pr) / (n - 1)));
      i = Math.max(0, Math.min(n - 1, i));
      ch.setAttribute('x1', x(i)); ch.setAttribute('x2', x(i)); ch.setAttribute('visibility', 'visible');
      hd.setAttribute('cx', x(i)); hd.setAttribute('cy', y(o.values[i])); hd.setAttribute('visibility', 'visible');
      tip.hidden = false;
      tip.innerHTML = '<b>' + esc(o.values[i]) + (o.unit || '') + '</b> · ' + esc((o.titles || o.labels || [])[i] || '');
      tip.style.left = (x(i) * r.width / W) + 'px';
      tip.style.top = (y(o.values[i]) * r.height / H) + 'px';
    }
    function hide() { ch.setAttribute('visibility', 'hidden'); hd.setAttribute('visibility', 'hidden'); tip.hidden = true; }
    el.addEventListener('mousemove', e => show(e.clientX));
    el.addEventListener('mouseleave', hide);
    el.addEventListener('touchstart', e => { show(e.touches[0].clientX); }, { passive: true });
    el.addEventListener('touchend', () => setTimeout(hide, 1500));
  }
  function columnChart(box, o) {
    // o: { values:[], labels:[], titles:[], name, unit, height, highlightLast }
    const W = 320, H = o.height || 150, pl = 30, pr = 6, pt = 14, pb = 22;
    const n = o.values.length;
    const max = Math.max(o.minMax || 1, ...o.values);
    const nice = niceMax(max);
    const bw = (W - pl - pr) / n;
    const y = v => pt + (H - pt - pb) * (1 - v / nice);
    let svg = '<svg class="chart-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(o.name) + '">';
    [0, nice / 2, nice].forEach(t => { svg += '<line class="grid-line" x1="' + pl + '" x2="' + (W - pr) + '" y1="' + y(t) + '" y2="' + y(t) + '"/><text class="axis-label" x="' + (pl - 5) + '" y="' + (y(t) + 4) + '" text-anchor="end">' + fmtCompact(t) + '</text>'; });
    o.values.forEach((v, i) => {
      const bx = pl + i * bw + Math.max(3, bw * 0.18), w = Math.max(4, bw - 2 * Math.max(3, bw * 0.18));
      const h = Math.max(v > 0 ? 2 : 0, (H - pt - pb) * v / nice);
      const by = H - pb - h;
      const r = Math.min(4, w / 2, h);
      svg += h > 0 ? '<path class="bar" d="M' + bx + ',' + (H - pb) + ' V' + (by + r) + ' Q' + bx + ',' + by + ' ' + (bx + r) + ',' + by + ' H' + (bx + w - r) + ' Q' + (bx + w) + ',' + by + ' ' + (bx + w) + ',' + (by + r) + ' V' + (H - pb) + 'Z"/>' : '';
      svg += '<text class="axis-label" x="' + (bx + w / 2) + '" y="' + (H - 6) + '" text-anchor="middle">' + esc(o.labels[i]) + '</text>';
      svg += '<rect class="hit" data-i="' + i + '" x="' + (pl + i * bw) + '" y="' + pt + '" width="' + bw + '" height="' + (H - pt - pb) + '"/>';
    });
    svg += '</svg>';
    box.classList.add('chart-box');
    box.innerHTML = svg;
    const el = box.querySelector('svg'), tip = attachTooltip(box);
    $$('.hit', el).forEach(h => {
      const i = +h.dataset.i;
      const showTip = () => {
        const r = el.getBoundingClientRect();
        tip.hidden = false;
        tip.innerHTML = '<b>' + esc(o.values[i]) + (o.unit || '') + '</b> · ' + esc((o.titles || o.labels)[i]);
        tip.style.left = ((pl + (i + 0.5) * bw) * r.width / W) + 'px';
        tip.style.top = (y(o.values[i]) * r.height / H) + 'px';
      };
      h.addEventListener('mouseenter', showTip);
      h.addEventListener('touchstart', showTip, { passive: true });
      h.addEventListener('mouseleave', () => { tip.hidden = true; });
    });
  }
  function niceMax(v) { if (v <= 5) return 5; const p = Math.pow(10, Math.floor(Math.log10(v))); const m = v / p; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * p; }
  function fmtCompact(v) { return v >= 1000 ? (v / 1000).toFixed(v % 1000 ? 1 : 0) + 'k' : String(Math.round(v)); }
  function barList(items, o) {
    // horizontal bars rendered in HTML (labels in text colour, bars in series colour)
    o = o || {};
    const max = o.max || Math.max(1, ...items.map(i => i.value));
    return '<div class="stack" role="list">' + items.map(i =>
      '<div class="crit-bar" role="listitem" title="' + esc(i.label + ': ' + i.value) + '"><span>' + esc(i.label) + '</span><div class="progress"><span style="width:' + Math.max(2, 100 * i.value / max) + '%;background:var(--series-1)"></span></div><b>' + esc(i.value) + (o.unit || '') + '</b></div>').join('') + '</div>';
  }
  function heatmap(days, valueOf, weeks) {
    // days: date keys, oldest first; aligned to start on Monday
    const t = EWP.store.today();
    weeks = weeks || 15;
    const todayD = EWP.store.parseDay(t);
    const dow = (todayD.getDay() + 6) % 7; // Monday = 0
    const start = EWP.store.addDays(t, -(weeks - 1) * 7 - dow);
    let html = '<div class="heatmap" role="img" aria-label="Son ' + weeks + ' haftalık çalışma takvimi">';
    for (let i = 0; i < weeks * 7; i++) {
      const k = EWP.store.addDays(start, i);
      if (k > t) { html += '<span style="visibility:hidden"></span>'; continue; }
      const v = valueOf(k);
      const l = v <= 0 ? 0 : v < 50 ? 1 : v < 150 ? 2 : v < 300 ? 3 : 4;
      html += '<span data-l="' + l + '" class="' + (k === t ? 'today' : '') + '" title="' + fmtDate(k) + ': ' + v + ' kelime"></span>';
    }
    return html + '</div>';
  }
  function scoreRing(score, label) {
    const r = 54, c = 2 * Math.PI * r;
    const col = score >= 75 ? 'var(--good)' : score >= 50 ? 'var(--warn)' : 'var(--bad)';
    return '<div class="score-ring" role="img" aria-label="Genel puan ' + score + ' / 100"><svg viewBox="0 0 132 132"><circle class="track" cx="66" cy="66" r="' + r + '" fill="none" stroke-width="11"/><circle class="val" cx="66" cy="66" r="' + r + '" fill="none" stroke="' + col + '" stroke-width="11" stroke-dasharray="' + c + '" stroke-dashoffset="' + (c * (1 - score / 100)) + '"/></svg><div class="num"><div><b>' + score + '</b><small>' + esc(label || '/ 100') + '</small></div></div></div>';
  }
  function progressBar(pct, cls) { return '<div class="progress ' + (cls || '') + '" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + Math.round(pct) + '"><span style="width:' + Math.max(0, Math.min(100, pct)) + '%"></span></div>'; }

  /* ───────────────────────── Tabs helper ───────────────────────── */
  function tabs(root, onChange) {
    const btns = $$('[role="tab"]', root);
    function select(btn, focus) {
      btns.forEach(b => { const on = b === btn; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; const p = document.getElementById(b.getAttribute('aria-controls')); if (p) p.hidden = !on; });
      if (focus) btn.focus();
      if (onChange) onChange(btn.dataset.tab);
    }
    btns.forEach((b, i) => {
      b.addEventListener('click', () => select(b));
      b.addEventListener('keydown', e => {
        if (e.key === 'ArrowRight') { e.preventDefault(); select(btns[(i + 1) % btns.length], true); }
        if (e.key === 'ArrowLeft') { e.preventDefault(); select(btns[(i - 1 + btns.length) % btns.length], true); }
      });
    });
    return { select: name => { const b = btns.find(x => x.dataset.tab === name); if (b) select(b); } };
  }
  let tabSeq = 0;
  function tabsHtml(items, active, extraCls) {
    const base = 't' + (++tabSeq);
    return {
      bar: '<div class="tabs ' + (extraCls || '') + '" role="tablist">' + items.map(i => '<button role="tab" data-tab="' + i[0] + '" id="' + base + i[0] + '-tab" aria-controls="' + base + i[0] + '" aria-selected="' + (i[0] === active) + '" tabindex="' + (i[0] === active ? 0 : -1) + '">' + i[1] + '</button>').join('') + '</div>',
      panel: (name, html) => '<div role="tabpanel" id="' + base + name + '" aria-labelledby="' + base + name + '-tab" ' + (name === active ? '' : 'hidden') + '>' + html + '</div>'
    };
  }

  /* ───────────────────────── Editor ───────────────────────── */
  let activeEditor = null;
  function editor(container, o) {
    o = o || {};
    const settings = EWP.store.get('settings');
    const ed = settings.editor || {};
    const wrap = document.createElement('div');
    wrap.className = 'editor' + (ed.serif ? ' serif' : '');
    wrap.style.setProperty('--editor-font', (ed.fontSize || 17) + 'px');
    const tid = 'ed-' + Math.random().toString(36).slice(2, 7);
    wrap.innerHTML =
      '<div class="editor-toolbar" role="toolbar" aria-label="Editör araçları">' +
      '<button class="icon-btn" data-a="undo" title="Geri al (Ctrl+Z)" aria-label="Geri al">' + icon('undo') + '</button>' +
      '<button class="icon-btn" data-a="redo" title="Yinele (Ctrl+Y)" aria-label="Yinele">' + icon('redo') + '</button>' +
      '<span class="sep"></span>' +
      '<button class="icon-btn" data-a="copy" title="Kopyala" aria-label="Metni kopyala">' + icon('copy') + '</button>' +
      '<button class="icon-btn" data-a="txt" title="TXT indir" aria-label="TXT olarak indir">' + icon('download') + '</button>' +
      '<button class="icon-btn" data-a="expand" title="Tam ekran" aria-label="Editörü genişlet" aria-pressed="false">' + icon('expand') + '</button>' +
      (o.toolbarExtra || '') +
      '<span class="grow"></span><span class="save-state" aria-live="polite"></span>' +
      '</div>' +
      '<label class="sr-only" for="' + tid + '">' + esc(o.label || 'Yazı alanı') + '</label>' +
      '<textarea id="' + tid + '" spellcheck="' + (ed.spellcheck ? 'true' : 'false') + '" placeholder="' + esc(o.placeholder || 'Yazmaya başla…') + '"></textarea>' +
      '<div class="editor-footer" aria-live="off"></div>';
    container.appendChild(wrap);
    const ta = wrap.querySelector('textarea');
    const foot = wrap.querySelector('.editor-footer');
    const saveState = wrap.querySelector('.save-state');
    ta.value = o.value || '';
    let target = o.target || null;
    const undo = [ta.value], redo = [];
    let lastSnap = ta.value;
    let lastWords = countWords(ta.value);
    let lastTypeAt = 0;
    const api = {};

    function snapshot() {
      if (ta.value === lastSnap) return;
      undo.push(ta.value); if (undo.length > 200) undo.shift();
      redo.length = 0; lastSnap = ta.value;
    }
    const snapLater = debounce(snapshot, 700);
    function apply(val, caret) {
      ta.value = val; lastSnap = val;
      if (caret !== undefined) { ta.selectionStart = ta.selectionEnd = caret; }
      changed(true);
    }
    function doUndo() { snapLater.cancel(); snapshot(); if (undo.length < 2) return; redo.push(undo.pop()); apply(undo[undo.length - 1]); }
    function doRedo() { snapLater.cancel(); if (!redo.length) return; const v = redo.pop(); undo.push(v); apply(v); }

    function counts() {
      const t = ta.value;
      const w = countWords(t);
      const sentences = t.trim() ? EWP.analyzer.splitSentences(t).length : 0;
      const paras = t.split(/\n\s*\n|\n/).filter(p => p.trim()).length;
      return { words: w, chars: t.length, charsNoSpace: t.replace(/\s/g, '').length, sentences: sentences, paragraphs: paras, reading: Math.max(w ? 1 : 0, Math.round(w / 200)) };
    }
    function renderFooter() {
      const c = counts();
      let tgt = '';
      if (target) {
        const pct = Math.min(100, 100 * c.words / target[1]);
        const state = c.words < target[0] ? '' : c.words <= target[1] ? 'ok' : 'over';
        const msg = c.words < target[0] ? (target[0] - c.words) + ' kelime daha' : c.words <= target[1] ? 'Hedef aralıkta ✓' : (c.words - target[1]) + ' kelime fazla';
        tgt = '<div class="target ' + state + '"><span>Hedef ' + target[0] + '–' + target[1] + '</span>' + progressBar(pct, state === 'ok' ? 'good' : state === 'over' ? 'warn' : '') + '<span>' + msg + '</span></div>';
      }
      foot.innerHTML = '<span><b>' + c.words + '</b> kelime</span><span><b>' + c.chars + '</b> karakter</span><span><b>' + c.charsNoSpace + '</b> boşluksuz</span><span><b>' + c.sentences + '</b> cümle</span><span><b>' + c.paragraphs + '</b> paragraf</span><span>~<b>' + c.reading + '</b> dk okuma</span>' + tgt;
      $('[data-a="undo"]', wrap).disabled = undo.length < 2 && ta.value === lastSnap;
      $('[data-a="redo"]', wrap).disabled = !redo.length;
    }
    function changed(programmatic) {
      renderFooter();
      const w = countWords(ta.value);
      if (!programmatic && w > lastWords) EWP.learn.addWords(w - lastWords);
      lastWords = w;
      if (o.onChange) o.onChange(ta.value, programmatic);
    }
    ta.addEventListener('input', () => { lastTypeAt = Date.now(); snapLater(); changed(false); });
    ta.addEventListener('keydown', e => {
      const mod = e.ctrlKey || e.metaKey;
      if (mod && !e.shiftKey && e.key.toLowerCase() === 'z') { e.preventDefault(); doUndo(); }
      else if (mod && (e.key.toLowerCase() === 'y' || (e.shiftKey && e.key.toLowerCase() === 'z'))) { e.preventDefault(); doRedo(); }
      else if (mod && e.key.toLowerCase() === 's') { e.preventDefault(); if (o.onSave) o.onSave(); }
      else if (e.key === 'Escape' && wrap.classList.contains('expanded')) { e.preventDefault(); toggleExpand(); }
    });
    ta.addEventListener('focus', () => { activeEditor = api; });
    ta.addEventListener('blur', () => { api.caret = ta.selectionStart; if (o.onBlur) o.onBlur(); });

    function toggleExpand() {
      const on = !wrap.classList.contains('expanded');
      wrap.classList.toggle('expanded', on);
      const b = $('[data-a="expand"]', wrap);
      b.setAttribute('aria-pressed', on); b.innerHTML = icon(on ? 'shrink' : 'expand');
      b.title = on ? 'Küçült (Esc)' : 'Tam ekran';
      document.body.style.overflow = on ? 'hidden' : '';
      ta.focus();
    }
    wrap.querySelector('.editor-toolbar').addEventListener('click', e => {
      const b = e.target.closest('[data-a]'); if (!b) return;
      const a = b.dataset.a;
      if (a === 'undo') doUndo();
      else if (a === 'redo') doRedo();
      else if (a === 'copy') {
        if (!ta.value.trim()) { toast('Kopyalanacak metin yok.', 'warn'); return; }
        copyText(o.getFullText ? o.getFullText() : ta.value).then(ok => toast(ok ? 'Metin panoya kopyalandı.' : 'Kopyalama başarısız. Metni seçip Ctrl+C ile kopyalayabilirsin.', ok ? 'good' : 'warn'));
      } else if (a === 'txt') {
        if (!ta.value.trim()) { toast('İndirilecek metin yok.', 'warn'); return; }
        download(slug(o.fileName ? o.fileName() : 'writing') + '.txt', o.getFullText ? o.getFullText() : ta.value);
      } else if (a === 'expand') toggleExpand();
    });

    // active writing time: count 15s ticks while the user typed in the last 60s
    const tick = setInterval(() => { if (!document.hidden && Date.now() - lastTypeAt < 60000) EWP.learn.addSeconds(15); }, 15000);

    Object.assign(api, {
      el: wrap, textarea: ta,
      get: () => ta.value,
      set: (v, keepHistory) => { if (keepHistory) { snapshot(); } ta.value = v; if (keepHistory) snapshot(); else { undo.length = 0; undo.push(v); redo.length = 0; lastSnap = v; } lastWords = countWords(v); changed(true); },
      replaceRange: (start, end, text) => { snapshot(); const v = ta.value.slice(0, start) + text + ta.value.slice(end); ta.value = v; snapshot(); ta.focus(); ta.selectionStart = start; ta.selectionEnd = start + text.length; changed(true); },
      insert: (text) => {
        snapshot();
        const s = ta === document.activeElement ? ta.selectionStart : (api.caret !== undefined ? api.caret : ta.value.length);
        const e = ta === document.activeElement ? ta.selectionEnd : s;
        const before = ta.value.slice(0, s), after = ta.value.slice(e);
        const pre = before && !/[\s(]$/.test(before) ? ' ' : '';
        const post = after && !/^[\s.,;:!?)]/.test(after) ? ' ' : '';
        const ins = pre + text + post;
        ta.value = before + ins + after;
        snapshot();
        ta.focus();
        ta.selectionStart = ta.selectionEnd = s + ins.length;
        api.caret = ta.selectionStart;
        changed(true);
      },
      select: (start, end) => { ta.focus(); ta.selectionStart = start; ta.selectionEnd = end; const lh = parseFloat(getComputedStyle(ta).lineHeight) || 26; const before = ta.value.slice(0, start).split('\n').length; ta.scrollTop = Math.max(0, (before - 3) * lh); },
      focus: () => ta.focus(),
      setTarget: t => { target = t; renderFooter(); },
      setSaveState: txt => { saveState.textContent = txt; },
      counts: counts,
      destroy: () => { clearInterval(tick); snapLater.cancel(); if (activeEditor === api) activeEditor = null; if (wrap.classList.contains('expanded')) document.body.style.overflow = ''; },
      readonly: on => { ta.readOnly = !!on; }
    });
    renderFooter();
    return api;
  }

  /* ───────────────────────── Timer ───────────────────────── */
  function timer(container, o) {
    o = o || {};
    let total = (o.minutes || 0) * 60, left = total, running = false, iv = null, warned = false;
    const el = document.createElement('div');
    el.className = 'timer';
    el.innerHTML = '<label class="sr-only" for="tm-sel">Süre</label><select id="tm-sel" aria-label="Zamanlayıcı süresi">' +
      [0, 5, 10, 15, 20, 30].map(m => '<option value="' + m + '"' + (m === (o.minutes || 0) ? ' selected' : '') + '>' + (m ? m + ' dk' : 'Süresiz') + '</option>').join('') + '</select>' +
      '<span class="time" aria-live="off" role="timer">--:--</span>' +
      '<button class="icon-btn" data-t="toggle" aria-label="Zamanlayıcıyı başlat" title="Başlat / Duraklat">' + icon('play') + '</button>' +
      '<button class="icon-btn" data-t="reset" aria-label="Zamanlayıcıyı sıfırla" title="Sıfırla">' + icon('reset') + '</button>';
    container.appendChild(el);
    const sel = el.querySelector('select'), tEl = el.querySelector('.time'), tg = el.querySelector('[data-t="toggle"]');
    let elapsed = 0;
    function render() {
      tEl.textContent = total ? fmtTime(left) : fmtTime(elapsed);
      tEl.classList.toggle('low', total > 0 && left <= 60);
      tg.innerHTML = icon(running ? 'pause' : 'play');
      tg.setAttribute('aria-label', running ? 'Zamanlayıcıyı duraklat' : 'Zamanlayıcıyı başlat');
    }
    function step() {
      elapsed++;
      if (total) {
        left--;
        if (!warned && left === Math.min(60, Math.floor(total / 4))) { warned = true; toast('Son ' + Math.round(left / 60 * 10) / 10 + ' dakika! Yazını toparlamaya başla.', 'warn'); }
        if (left <= 0) { left = 0; pause(); toast('Süre doldu!', 'warn', { force: true }); if (o.onEnd) o.onEnd(); }
      }
      render();
    }
    function start() { if (running || (total && left <= 0)) return; running = true; iv = setInterval(step, 1000); render(); if (o.onStart) o.onStart(); }
    function pause() { running = false; clearInterval(iv); render(); }
    function reset() { pause(); left = total; elapsed = 0; warned = false; render(); }
    tg.addEventListener('click', () => running ? pause() : start());
    el.querySelector('[data-t="reset"]').addEventListener('click', reset);
    sel.addEventListener('change', () => { total = +sel.value * 60; reset(); });
    render();
    return { start: start, pause: pause, reset: reset, elapsed: () => elapsed, left: () => left, running: () => running, destroy: () => clearInterval(iv), setMinutes: m => { sel.value = String(m); total = m * 60; reset(); } };
  }

  /* ───────────────────────── Analysis rendering ───────────────────────── */
  const SEV = { error: ['Hata', 'bad'], check: ['Kontrol et', 'warn'], style: ['Üslup önerisi', 'info'] };
  const SENT_NAMES = { simple: 'Simple', compound: 'Compound', complex: 'Complex', compoundComplex: 'Compound-complex' };
  const SENT_COLORS = { simple: '#257de0', compound: '#f47230', complex: '#00b894', compoundComplex: '#6a4ce2' };

  function highlightText(text, issues) {
    let out = '', pos = 0;
    const list = issues.filter(i => i.start >= 0 && i.end <= text.length).sort((a, b) => a.start - b.start);
    list.forEach((i, idx) => {
      if (i.start < pos) return;
      out += esc(text.slice(pos, i.start));
      out += '<mark class="' + i.sev + '" data-idx="' + issues.indexOf(i) + '" title="' + esc(i.title) + '" tabindex="0">' + esc(text.slice(i.start, i.end)) + '</mark>';
      pos = i.end;
    });
    return out + esc(text.slice(pos));
  }
  function issueCard(i, idx, canFix) {
    const s = SEV[i.sev];
    const fixIsText = i.fix && i.fix.length < 60 && !/[İıçğşöü]/.test(i.fix);
    return '<div class="issue ' + i.sev + '" data-idx="' + idx + '" tabindex="0" role="button" aria-label="' + esc(s[0] + ': ' + i.title) + '">' +
      '<div class="head"><span class="pill ' + s[1] + '">' + s[0] + '</span><b>' + esc(i.title) + '</b><span class="muted tiny">' + esc(EWP.grammar.CATS[i.cat] || i.cat) + '</span></div>' +
      '<div class="fixline"><span class="wrong">' + esc(i.text) + '</span> → <span class="right">' + esc(i.fix || '—') + '</span></div>' +
      '<div class="expl">' + esc(i.tr) + '</div>' +
      (canFix && fixIsText ? '<div class="row" style="margin-top:6px"><button class="btn btn-sm" data-fix="' + idx + '">' + icon('check') + 'Öneriyi uygula</button><button class="btn btn-sm btn-ghost" data-goto="' + idx + '">Metinde göster</button></div>' : canFix ? '<div class="row" style="margin-top:6px"><button class="btn btn-sm btn-ghost" data-goto="' + idx + '">Metinde göster</button></div>' : '') +
      '</div>';
  }

  /* container, analysis result, { text, editor, docId, kind, onFix } */
  function renderAnalysis(container, a, o) {
    o = o || {};
    const items = [['overview', 'Genel Bakış'], ['errors', 'Hatalar (' + (a.issueCounts.error + a.issueCounts.check) + ')'], ['vocab', 'Kelime'], ['cohesion', 'Bağlaçlar'], ['sentences', 'Cümleler']];
    if (a.email) items.push(['email', 'E-posta Kontrolü']);
    const T = tabsHtml(items, 'overview');
    const st = a.stats;
    const cefr = a.cefr;
    const overview =
      '<div class="analysis-head">' + scoreRing(a.overall) +
      '<div class="summary"><h3 style="margin-bottom:4px">' + scoreWord(a.overall) + ' · ' + a.overall + '/100</h3>' +
      '<p class="muted small" style="margin-bottom:8px">Seçili seviye: <b>' + a.level + '</b> · ' + st.words + ' kelime · ' + st.sentences + ' cümle · ' + st.paragraphs + ' paragraf · ort. cümle ' + st.avgSentence + ' kelime</p>' +
      '<div class="row"><span class="pill primary">Tahmini seviye: ' + esc(cefr.label) + '</span><span class="pill bad">' + a.issueCounts.error + ' hata</span><span class="pill warn">' + a.issueCounts.check + ' kontrol et</span><span class="pill info">' + a.issueCounts.style + ' üslup</span></div>' +
      '<p class="disclaimer">Puan, kural tabanlı ve heuristik bir değerlendirmedir; resmî bir sınav puanı değildir. Tahmini seviye bir göstergedir, resmî CEFR sertifikası değildir.</p></div></div>' +
      '<hr class="divider"><h3>Kriter puanları</h3>' +
      a.criteria.map(c => '<div class="crit-bar"><span>' + esc(c.name) + ' <span class="muted tiny">(%' + c.weight + ')</span></span>' + progressBar(c.score, scoreClass(c.score) === 'good' ? 'good' : scoreClass(c.score) === 'warn' ? 'warn' : '') + '<b>' + c.score + '</b></div>').join('') +
      '<div class="grid grid-2" style="margin-top:14px">' + a.criteria.map(c =>
        '<div class="crit-card"><h4>' + esc(c.name) + '<span class="pill ' + scoreClass(c.score) + '">' + c.score + '/100</span></h4><div class="desc">' + esc(c.desc) + '</div>' +
        (c.strengths.length ? '<b class="small">Güçlü yönler</b><ul class="plus">' + c.strengths.slice(0, 4).map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>' : '') +
        (c.improve.length ? '<b class="small">Geliştirilecekler</b><ul class="minus">' + c.improve.slice(0, 5).map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>' : '') +
        '</div>').join('') + '</div>' +
      '<hr class="divider"><h3>Tahmini seviye göstergeleri</h3><p class="small muted">' + esc(cefr.note) + '</p>' +
      (cefr.met && cefr.met.length ? '<ul class="list small">' + cefr.met.map(m => '<li>' + (m.ok ? '<span class="pill good">✓ Karşılandı</span> ' : '<span class="pill">Henüz değil</span> ') + esc(m.name) + '</li>').join('') + '</ul>' : '') +
      '<hr class="divider"><h3>7 beceri</h3>' + barList(EWP.learn.SKILLS.map(s => ({ label: s[1], value: a.skills[s[0]] })), { max: 100 });

    const errs = a.issues;
    const errorsHtml = errs.length ?
      '<div class="legend"><span><i style="background:var(--bad)"></i>Kesin hata (yüksek olasılık)</span><span><i style="background:var(--warn)"></i>Kontrol et (bağlama bağlı)</span><span><i style="background:var(--info)"></i>Üslup önerisi</span></div>' +
      '<div class="hl-text" data-hl>' + highlightText(o.text || '', errs) + '</div>' +
      '<p class="disclaimer">Bu kontroller kural tabanlıdır. Kırmızı işaretler yüksek olasılıklı hatalardır; turuncu “kontrol et” işaretleri bağlama göre doğru olabilir. Bir motor her hatayı yakalayamaz.</p>' +
      '<div style="margin-top:10px" data-issues>' + errs.map((i, idx) => issueCard(i, idx, !!o.editor)).join('') + '</div>'
      : '<div class="empty">' + icon('checkCircle') + '<h3>Tespit edilen hata yok</h3><p>Kural tabanlı motor bu metinde bilinen hata kalıplarından hiçbirini bulmadı. Bu, metnin kesinlikle hatasız olduğu anlamına gelmez.</p></div>';

    const v = a.vocab;
    const vocabHtml =
      '<div class="grid grid-3"><div class="stat"><div class="k">Kelime çeşitliliği (MATTR)</div><div class="v">' + v.mattr.toFixed(2) + '</div><div class="s">' + a.level + ' beklentisi ≈ ' + D.levels[a.level].expect.mattr + '</div></div>' +
      '<div class="stat"><div class="k">Gelişmiş kelime oranı</div><div class="v">%' + Math.round(v.advancedRatio * 100) + '</div><div class="s">' + a.level + ' beklentisi ≈ %' + Math.round(D.levels[a.level].expect.advRatio * 100) + '</div></div>' +
      '<div class="stat"><div class="k">Farklı kelime</div><div class="v">' + st.unique + '</div><div class="s">ort. kelime uzunluğu ' + st.avgWordLen + ' harf</div></div></div>' +
      (st.words < 80 ? '<div class="notice info" style="margin-top:12px">' + icon('info') + '<div>Metin kısa olduğu için kelime çeşitliliği ölçümleri daha az güvenilirdir.</div></div>' : '') +
      '<h4 style="margin-top:16px">Akademik kelimeler (AWL)</h4>' + (v.academic.length ? v.academic.map(w => '<span class="word-chip" style="cursor:default">' + esc(w) + '</span>').join('') : '<p class="muted small">Akademik kelime listesinden kelime bulunamadı.</p>') +
      '<h4 style="margin-top:16px">Gelişmiş kelimeler</h4>' + (v.advancedWords.length ? v.advancedWords.map(w => '<span class="word-chip" style="cursor:default">' + esc(w) + '</span>').join('') : '<p class="muted small">Gelişmiş kelime bulunamadı.</p>') +
      '<h4 style="margin-top:16px">Tekrarlanan kelimeler</h4>' + (v.repeated.length ? '<div class="table-wrap"><table class="table"><thead><tr><th>Kelime</th><th>Tekrar</th><th>Alternatifler</th></tr></thead><tbody>' + v.repeated.map(r => '<tr><td><b>' + esc(r.word) + '</b></td><td>' + r.count + '</td><td>' + (r.syn.length ? esc(r.syn.join(', ')) : '<span class="muted">Zamir (it/this/they) veya eş anlamlı bir ifade dene.</span>') + '</td></tr>').join('') + '</tbody></table></div>' : '<p class="muted small">Dikkat çekici bir tekrar yok.</p>');

    const c = a.cohesion;
    const cohHtml =
      '<p class="small">Toplam <b>' + c.total + '</b> bağlaç, <b>' + c.used.length + '/8</b> kategori. Cümle başına ' + c.density.toFixed(2) + ' bağlaç.' + (c.refs ? ' Gönderim ifadeleri (this problem, these changes…): ' + c.refs + '.' : '') + '</p>' +
      (c.density > 1.1 ? '<div class="notice warn">' + icon('alert') + '<div>Bağlaç yoğunluğu yüksek. Her cümleye bağlaç eklemek yapay görünebilir.</div></div>' : '') +
      '<div class="grid grid-2" style="margin-top:12px">' + Object.keys(D.connectors).map(cat => {
        const f = c.byCat[cat] || [];
        return '<div class="conn-cat ' + (f.length ? '' : 'missing') + '"><h4>' + esc(D.connectorNames[cat]) + '<span class="pill ' + (f.length ? 'good' : '') + '">' + (f.length ? f.reduce((s, x) => s + x.count, 0) : 'yok') + '</span></h4>' +
          '<div class="small">' + (f.length ? f.map(x => '<b>' + esc(x.c) + '</b>' + (x.count > 1 ? ' ×' + x.count : '')).join(', ') : 'Öneri: ' + D.connectors[cat].slice(0, 4).map(esc).join(', ')) + '</div></div>';
      }).join('') + '</div>';

    const s = a.sentences;
    const totalS = Math.max(1, s.list.length);
    const sentHtml =
      '<div class="mini-bars" role="img" aria-label="Cümle türü dağılımı">' + Object.keys(s.counts).filter(k => s.counts[k]).map(k => '<span style="width:' + (100 * s.counts[k] / totalS) + '%;background:' + SENT_COLORS[k] + '" title="' + SENT_NAMES[k] + ': ' + s.counts[k] + '"></span>').join('') + '</div>' +
      '<div class="legend">' + Object.keys(s.counts).map(k => '<span><i style="background:' + SENT_COLORS[k] + '"></i>' + SENT_NAMES[k] + ': ' + s.counts[k] + '</span>').join('') + '</div>' +
      '<div class="grid grid-4" style="margin:10px 0"><div class="stat"><div class="k">Relative clause</div><div class="v">' + s.relative + '</div></div><div class="stat"><div class="k">Conditional</div><div class="v">' + s.conditional + '</div></div><div class="stat"><div class="k">Passive</div><div class="v">' + s.passive + '</div></div><div class="stat"><div class="k">Contrast/Concession</div><div class="v">' + s.concessive + '</div></div></div>' +
      (a.sentenceSkill.improve.length ? '<ul class="bullets small">' + a.sentenceSkill.improve.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>' : '') +
      (a.sentenceSkill.strengths.length ? '<ul class="bullets small">' + a.sentenceSkill.strengths.map(x => '<li>✓ ' + esc(x) + '</li>').join('') + '</ul>' : '') +
      '<p class="disclaimer">Cümle türleri bağlaç ve yan cümle işaretlerine göre tahmin edilir; %100 doğru olmayabilir.</p>' +
      '<div style="margin-top:10px">' + s.list.map(x => '<div class="sent-row"><span class="sent-type" style="color:var(--text-2)"><i style="display:inline-block;width:9px;height:9px;border-radius:2px;margin-right:5px;background:' + SENT_COLORS[x.type] + '"></i>' + SENT_NAMES[x.type] + '<br><span class="muted">' + x.len + ' kelime</span></span><span>' + esc(x.text) + '</span></div>').join('') + '</div>';

    let emailHtml = '';
    if (a.email) {
      emailHtml = '<p class="small">Ton: <b>' + ({ formal: 'Resmî', semi: 'Yarı resmî', informal: 'Samimi' }[a.email.tone] || a.email.tone) + '</b> · E-posta kontrol puanı: <b>' + a.email.score + '/100</b></p><ul class="list">' +
        a.email.items.map(it => '<li class="row" style="align-items:flex-start;flex-wrap:nowrap"><span class="pill ' + (it.ok ? 'good' : 'warn') + '">' + (it.ok ? '✓' : '!') + '</span><div><b>' + esc(it.label) + '</b><div class="small">' + esc(it.msg) + '</div></div></li>').join('') + '</ul>';
    }

    container.innerHTML = '<div class="card analysis" tabindex="-1"><div class="card-head"><h2>' + icon('chart') + ' Yazı Analizi</h2><span class="pill">Kural tabanlı analiz</span></div>' + T.bar +
      T.panel('overview', overview) + T.panel('errors', errorsHtml) + T.panel('vocab', vocabHtml) + T.panel('cohesion', cohHtml) + T.panel('sentences', sentHtml) + (a.email ? T.panel('email', emailHtml) : '') + '</div>';
    const card = container.querySelector('.analysis');
    const t = tabs(card);
    // interactions
    const goto = idx => { const i = errs[idx]; if (o.editor && i) { o.editor.select(i.start, i.end); o.editor.el.scrollIntoView({ behavior: 'smooth', block: 'center' }); } };
    card.addEventListener('click', e => {
      const fx = e.target.closest('[data-fix]');
      if (fx) { e.stopPropagation(); if (o.onFix) o.onFix(errs[+fx.dataset.fix], fx); return; }
      const g = e.target.closest('[data-goto]');
      if (g) { e.stopPropagation(); goto(+g.dataset.goto); return; }
      const m = e.target.closest('mark[data-idx]');
      if (m) { const target = card.querySelector('.issue[data-idx="' + m.dataset.idx + '"]'); if (target) { target.scrollIntoView({ behavior: 'smooth', block: 'center' }); target.focus(); } }
    });
    card.addEventListener('keydown', e => {
      if (e.key !== 'Enter') return;
      const m = e.target.closest('mark[data-idx]');
      if (m) { const target = card.querySelector('.issue[data-idx="' + m.dataset.idx + '"]'); if (target) target.focus(); }
      const is = e.target.closest('.issue[data-idx]');
      if (is && e.target === is) goto(+is.dataset.idx);
    });
    return { tabs: t, card: card };
  }

  /* Tiny HTML for the paragraphs of a sample text */
  function paras(text) { return String(text || '').split(/\n\s*\n/).map(p => '<p>' + esc(p.trim()) + '</p>').join(''); }

  EWP.ui = {
    $: $, $$: $$, esc: esc, debounce: debounce, fmtDate: fmtDate, fmtShort: fmtShort, relDay: relDay, fmtTime: fmtTime, countWords: countWords,
    scoreClass: scoreClass, scoreWord: scoreWord, icon: icon, toast: toast, modal: modal, confirm: confirmBox, download: download, slug: slug,
    copyText: copyText, readFile: readFile, lineChart: lineChart, columnChart: columnChart, barList: barList, heatmap: heatmap,
    scoreRing: scoreRing, progressBar: progressBar, tabs: tabs, tabsHtml: tabsHtml, editor: editor, timer: timer,
    renderAnalysis: renderAnalysis, issueCard: issueCard, paras: paras, WEEKDAYS: WEEKDAYS,
    getActiveEditor: () => activeEditor
  };
})();
