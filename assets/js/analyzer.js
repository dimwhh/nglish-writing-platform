/* ==========================================================================
   analyzer.js — Heuristic writing analysis engine (no AI, no network).
   Independent sub-modules: text statistics, vocabulary, cohesion, sentence
   structure, organisation, task achievement, email checks, scoring, CEFR
   estimate and the rule-based "Before & After" improver.
   All scores are ESTIMATES produced by transparent rules.
   ========================================================================== */
(function () {
  'use strict';
  const EWP = window.EWP = window.EWP || {};
  const D = EWP.data;

  const STOP = new Set('a an the and or but so of to in on at for with by from as is are was were be been being am do does did have has had having i you he she it we they me him her us them my your his its our their this that these those there here what which who whom whose when where why how not no nor if then than too very can could will would shall should may might must also just only about into over after before because while although though such some any all each every both either neither more most less many much few one two other another same own up down out off again further once s t don now'.split(' '));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const round = v => Math.round(v);
  const uniq = arr => Array.from(new Set(arr));

  /* ───────────────────────── Text statistics ───────────────────────── */
  const ABBR_END = /\b(e\.g|i\.e|etc|vs|mr|mrs|ms|dr|prof|a\.m|p\.m|no|approx|fig|st|inc|ltd|co|jr|sr|[A-Z])\.$/i;
  function splitSentences(text) {
    const out = [];
    const re = /[^.!?\n]+(?:[.!?]+["”’)\]]*|$)/g;
    let m, buf = '', bufStart = -1;
    while ((m = re.exec(text))) {
      if (!m[0]) { re.lastIndex++; continue; }
      if (bufStart < 0) bufStart = m.index;
      buf = text.slice(bufStart, m.index + m[0].length);
      const after = text.slice(m.index + m[0].length, m.index + m[0].length + 3);
      const endsAbbr = ABBR_END.test(buf.trim());
      const decimal = /\d\.$/.test(buf) && /^\d/.test(after);
      const nl = text[m.index + m[0].length] === '\n' || m.index + m[0].length >= text.length;
      if (!nl && (endsAbbr || decimal || (/[.!?]$/.test(buf.trim()) && /^\s*[a-z]/.test(after) && endsAbbr))) continue;
      const trimmedStart = bufStart + (buf.length - buf.replace(/^\s+/, '').length);
      const t = buf.trim();
      if (t) out.push({ text: t, start: trimmedStart });
      buf = ''; bufStart = -1;
    }
    return out;
  }
  function words(text) { return (text.match(/[A-Za-z]+(?:[-'’][A-Za-z]+)*/g) || []); }
  function paragraphs(text) { return text.split(/\n+/).map(p => p.trim()).filter(p => p.length > 0); }

  function stats(text) {
    const w = words(text);
    const sents = splitSentences(text);
    const paras = paragraphs(text);
    const lower = w.map(x => x.toLowerCase());
    return {
      words: w.length, chars: text.length, charsNoSpace: text.replace(/\s/g, '').length,
      sentences: sents.length, paragraphs: paras.length, unique: new Set(lower).size,
      avgSentence: sents.length ? w.length / sents.length : 0,
      avgWordLen: w.length ? w.reduce((s, x) => s + x.length, 0) / w.length : 0,
      readingMin: Math.max(1, Math.round(w.length / 200)),
      _sentences: sents, _paragraphs: paras, _words: lower
    };
  }

  /* ───────────────────────── Vocabulary ───────────────────────── */
  let vocabIndex = null;
  function buildVocabIndex() {
    if (vocabIndex) return vocabIndex;
    const adv = new Set(), syn = {};
    (D.vocabRaw || []).forEach(v => {
      const word = v[0].toLowerCase();
      if (!/\s/.test(word) && (v[2] === 'B2' || v[2] === 'C1')) adv.add(word);
      syn[word] = v[6].split('|');
    });
    (D.upgrades || []).forEach(u => { const k = u[0].toLowerCase(); syn[k] = uniq((syn[k] || []).concat([u[1], u[2]])); });
    vocabIndex = { adv: adv, awl: new Set(D.awl || []), basic: new Set(D.basicWords || []), syn: syn };
    return vocabIndex;
  }
  function stemIn(set, w) {
    if (set.has(w)) return true;
    const cands = [w.replace(/(ies)$/, 'y'), w.replace(/(es|s)$/, ''), w.replace(/(ed|ing)$/, ''), w.replace(/(ed|ing)$/, 'e'), w.replace(/(ly)$/, ''), w.replace(/(ation|ations)$/, 'e'), w.replace(/(ment|ments)$/, ''), w.replace(/(ity|ities)$/, 'e'), w.replace(/(al|ally)$/, ''), w.replace(/(ive)$/, 'e'), w.replace(/(ised|ized|ising|izing|ises|izes)$/, 'ise')];
    return cands.some(c => c.length > 3 && set.has(c));
  }
  function mattr(list, win) {
    win = win || 50;
    if (list.length === 0) return 0;
    if (list.length <= win) return new Set(list).size / list.length;
    let total = 0, n = 0;
    for (let i = 0; i + win <= list.length; i++) { total += new Set(list.slice(i, i + win)).size / win; n++; }
    return total / n;
  }
  function vocabulary(st) {
    const idx = buildVocabIndex();
    const w = st._words;
    const content = w.filter(x => !STOP.has(x) && x.length > 2);
    const academic = [], advanced = [];
    let basic = 0;
    content.forEach(x => {
      const isAwl = stemIn(idx.awl, x), isAdv = stemIn(idx.adv, x);
      if (isAwl) academic.push(x);
      if (isAwl || isAdv || (x.length >= 10 && !idx.basic.has(x))) advanced.push(x);
      if (idx.basic.has(x)) basic++;
    });
    const freq = {};
    content.forEach(x => { const k = x.replace(/(ies)$/, 'y').replace(/([^s])s$/, '$1'); freq[k] = (freq[k] || 0) + 1; });
    const threshold = Math.max(3, Math.round(w.length * 0.018));
    const repeated = Object.keys(freq).filter(k => freq[k] >= threshold && k.length > 3)
      .sort((a, b) => freq[b] - freq[a]).slice(0, 6)
      .map(k => ({ word: k, count: freq[k], syn: (idx.syn[k] || []).slice(0, 4) }));
    return {
      mattr: mattr(w), ttr: w.length ? st.unique / w.length : 0, unique: st.unique,
      academic: uniq(academic), academicCount: academic.length,
      advancedRatio: content.length ? advanced.length / w.length : 0,
      advancedWords: uniq(advanced).slice(0, 25),
      basicRatio: content.length ? basic / content.length : 0,
      longWordRatio: w.length ? w.filter(x => x.length >= 7).length / w.length : 0,
      repeated: repeated, contentWords: content.length
    };
  }

  /* ───────────────────────── Cohesion ───────────────────────── */
  function cohesion(text, st) {
    const lower = ' ' + text.toLowerCase().replace(/[’]/g, "'") + ' ';
    const byCat = {}, used = [], all = [];
    Object.keys(D.connectors).forEach(cat => {
      const found = [];
      D.connectors[cat].slice().sort((a, b) => b.length - a.length).forEach(c => {
        const re = new RegExp('(^|[^a-z])' + c.replace(/ /g, '\\s+') + '(?=[^a-z])', 'g');
        const n = (lower.match(re) || []).length;
        if (n) found.push({ c: c, count: n });
      });
      // avoid double counting "because" inside "because of", "first" inside "first of all"
      const cleaned = found.filter(f => !found.some(g => g !== f && g.c.length > f.c.length && g.c.indexOf(f.c) >= 0 && g.count >= f.count));
      byCat[cat] = cleaned;
      if (cleaned.length) used.push(cat);
      cleaned.forEach(f => all.push(Object.assign({ cat: cat }, f)));
    });
    const total = all.reduce((s, x) => s + x.count, 0);
    let initial = 0;
    const conns = all.map(x => x.c);
    st._sentences.forEach(s => {
      const t = s.text.toLowerCase();
      if (conns.some(c => t.startsWith(c + ' ') || t.startsWith(c + ','))) initial++;
    });
    const refs = (text.match(/\b(this|these|those|such)\s+(problem|problems|issue|issues|change|changes|trend|development|developments|approach|measure|measures|situation|factor|factors|idea|ideas|policy|policies|method|methods|process|benefit|benefits|reason|reasons|view|argument|means|type|kind|way|result|results|increase|decline|effect|effects)\b/gi) || []).length;
    return {
      byCat: byCat, used: used, missing: Object.keys(D.connectors).filter(c => used.indexOf(c) < 0),
      total: total, list: all, density: st.sentences ? total / st.sentences : 0,
      initialRatio: st.sentences ? initial / st.sentences : 0, refs: refs
    };
  }

  /* ───────────────────────── Sentence structure ───────────────────────── */
  const SUBORD = /\b(because|although|though|even though|when|whenever|while|whereas|if|unless|since|after|before|until|once|as soon as|so that|in order that|provided that|as long as|which|who|whom|whose)\b/i;
  const THAT_CLAUSE = /\b(think|believe|argue|argued|say|said|show|shows|suggest|suggests|claim|claims|mean|means|clear|true|fact|so|such|know|feel|agree|realise|realize|ensure|evident|likely|possible|important|maintain|hope|expect|found|indicate|indicates)\s+that\b|\bthat\s+(i|you|he|she|it|we|they|the|this|these|there|people|many|most|some|a|an)\b/i;
  const COORD = /(,|;)\s*(and|but|so|or|yet)\s+(i|you|he|she|it|we|they|this|there|the|these|those|people|many|most|some|students|companies|workers|employees|governments|cities|children|parents|users)\b|;\s+\w/i;
  const PASSIVE = /\b(am|is|are|was|were|be|been|being)\s+(?:[a-z]+ly\s+)?([a-z]+ed|known|seen|made|given|taken|written|built|done|shown|found|held|kept|told|thought|brought|taught|grown|chosen|driven|spoken|paid|sold|lost|met|set|put|cut|understood|led|sent|spent|won|begun|born|caught|drawn|eaten|forgotten|hidden|hurt|laid|meant|proven|read|shut|stolen|struck|thrown|worn|run|left)\b/i;
  const NOT_PASSIVE = /^(interested|tired|bored|excited|worried|married|surprised|pleased|satisfied|scared|confused|disappointed|embarrassed|amazed|exhausted|ashamed|delighted|qualified|experienced|skilled|talented|crowded|complicated|detailed|advanced|limited|related|used|supposed|concerned|involved|determined|prepared|organised|organized|need|indeed|left)$/i;
  function sentenceStructure(st) {
    const counts = { simple: 0, compound: 0, complex: 0, compoundComplex: 0 };
    let relative = 0, conditional = 0, passive = 0, concessive = 0;
    const examples = {};
    const lens = [], openings = {};
    const list = st._sentences.map(s => {
      const t = s.text;
      const len = words(t).length;
      lens.push(len);
      const first = (t.match(/^[^A-Za-z]*([A-Za-z]+)/) || [, ''])[1].toLowerCase();
      if (first) openings[first] = (openings[first] || 0) + 1;
      const isComplex = SUBORD.test(t) || THAT_CLAUSE.test(t);
      const isCompound = COORD.test(t);
      const type = isComplex && isCompound ? 'compoundComplex' : isComplex ? 'complex' : isCompound ? 'compound' : 'simple';
      counts[type]++;
      if (/\b(which|who|whom|whose)\b/i.test(t) || /\b[a-z]+\s+where\s+(i|you|he|she|it|we|they|the|people|students|workers)\b/i.test(t)) { relative++; examples.relative = examples.relative || t; }
      if (/\b(if|unless|provided that|as long as|providing that)\b/i.test(t)) { conditional++; examples.conditional = examples.conditional || t; }
      const pm = t.match(PASSIVE);
      if (pm && !NOT_PASSIVE.test(pm[2])) { passive++; examples.passive = examples.passive || t; }
      if (/\b(although|even though|though|despite|in spite of|whereas|nevertheless|nonetheless|admittedly|even if|while it is true)\b/i.test(t)) { concessive++; examples.concessive = examples.concessive || t; }
      if (isComplex && !examples.complex) examples.complex = t;
      return { text: t, type: type, len: len };
    });
    const n = list.length || 1;
    const mean = lens.reduce((a, b) => a + b, 0) / n;
    const sd = Math.sqrt(lens.reduce((a, b) => a + (b - mean) * (b - mean), 0) / n);
    const topOpening = Object.keys(openings).sort((a, b) => openings[b] - openings[a])[0];
    return {
      list: list, counts: counts, relative: relative, conditional: conditional, passive: passive, concessive: concessive,
      complexRatio: (counts.complex + counts.compoundComplex) / n, simpleRatio: counts.simple / n,
      lengthSd: sd, examples: examples,
      topOpening: topOpening ? { word: topOpening, count: openings[topOpening], ratio: openings[topOpening] / n } : null,
      longest: list.slice().sort((a, b) => b.len - a.len)[0] || null
    };
  }

  /* ───────────────────────── Helpers for task & organisation ───────────────────────── */
  function keywords(str) {
    return uniq(words(str || '').map(w => w.toLowerCase()).filter(w => w.length >= 4 && !STOP.has(w) && !/^(think|people|give|your|opinion|reasons|discuss|views|agree|disagree|what|extent|explain|both|some|others|believe|should|example|examples|main|effects|causes|solutions|compare|contrast|advantages|disadvantages|problem|solved)$/.test(w)));
  }
  function hasStem(textLower, kw) { const st = kw.length > 6 ? kw.slice(0, kw.length - 2) : kw.replace(/s$/, ''); return textLower.indexOf(st) >= 0; }

  function organization(st, ctx) {
    const paras = st._paragraphs;
    const pCount = paras.length;
    const sig = { pCount: pCount };
    const firstP = (paras[0] || '').toLowerCase();
    const lastP = (paras[pCount - 1] || '').toLowerCase();
    sig.conclusionMarker = /\b(in conclusion|to sum up|to conclude|overall|all things considered|on balance|in summary|taking everything into account|all in all|to summarise|to summarize|ultimately)\b/.test(lastP);
    const type = (D.essayTypes || []).find(t => t.id === ctx.essayType);
    const markers = (type ? type.markers : []).concat(['in my opinion', 'i believe', 'this essay', 'i would argue', 'in my view', 'i think']);
    sig.thesis = markers.some(mk => firstP.indexOf(mk) >= 0);
    const lens = paras.map(p => words(p).length);
    sig.minPara = lens.length ? Math.min.apply(null, lens) : 0;
    sig.maxPara = lens.length ? Math.max.apply(null, lens) : 0;
    sig.balance = sig.maxPara ? sig.minPara / sig.maxPara : 0;
    sig.topicSentences = paras.slice(1, Math.max(1, pCount - 1)).filter(p => { const fs = splitSentences(p)[0]; const n = fs ? words(fs.text).length : 0; return n >= 6 && n <= 32; }).length;
    sig.bodyCount = Math.max(0, pCount - 2);
    sig.singleBlock = pCount === 1 && st.words > 120;
    return sig;
  }

  /* ───────────────────────── Email-specific checks ───────────────────────── */
  function emailChecks(ctx, body) {
    const f = ctx.emailFields || {};
    const tone = ctx.tone || 'formal';
    const greet = (f.greeting || '').trim();
    const close = (f.closing || '').trim();
    const subject = (f.subject || '').trim();
    const bodyL = body.toLowerCase();
    const r = { tone: tone, items: [] };
    const add = (key, ok, label, msg) => r.items.push({ key: key, ok: ok, label: label, msg: msg });
    add('subject', subject.length >= 4 && subject.split(/\s+/).length <= 12, 'Konu satırı',
      !subject ? 'Konu satırı boş. Kısa ve bilgilendirici bir konu yaz (ör. “Request for a Meeting – Project X”).' : subject.split(/\s+/).length > 12 ? 'Konu satırı uzun. 3–10 kelime idealdir.' : 'Konu satırı net ve uygun uzunlukta.');
    const greetFormal = /^(dear\s+(mr|mrs|ms|miss|dr|prof|professor|sir|madam|hiring|[a-z])|to whom it may concern)/i.test(greet);
    const greetInformal = /^(hi|hey|hello|hiya|yo)\b/i.test(greet);
    let gOk = !!greet, gMsg = 'Hitap uygun.';
    if (!greet) gMsg = 'Hitap (greeting) eksik.';
    else if (tone === 'formal' && greetInformal) { gOk = false; gMsg = '“' + greet + '” resmî bir e-posta için fazla samimi. “Dear Mr/Ms + soyadı” veya “Dear Sir or Madam” kullan.'; }
    else if (tone === 'formal' && !greetFormal) { gOk = false; gMsg = 'Resmî e-postada “Dear …,” ile başlamak önerilir.'; }
    else if (tone === 'informal' && /sir or madam|to whom it may concern/i.test(greet)) { gOk = false; gMsg = 'Samimi bir mesaj için hitap çok resmî. “Hi + isim” daha doğal olur.'; }
    if (gOk && !/,$/.test(greet)) gMsg += ' İngiliz/Amerikan e-posta geleneğinde hitaptan sonra genellikle virgül konur.';
    add('greeting', gOk, 'Hitap uygunluğu', gMsg);
    const firstSent = (splitSentences(body)[0] || { text: '' }).text.toLowerCase();
    const purposeRe = /\b(i am writing|i'm writing|i’m writing|i would like to|i'd like to|i want to|i wanted to|just to let you know|thank you for|thanks for|i hope this|i am contacting|i'm contacting|i am pleased to|i regret to|further to|with reference to|following|i am sorry|i'm sorry|i apologise|i apologize|we apologise|i have just heard|i've just heard|i've got|i have got|could you|would you)\b/;
    const purposeOk = purposeRe.test(firstSent) || purposeRe.test(splitSentences(body).slice(0, 2).map(s => s.text.toLowerCase()).join(' '));
    add('purpose', purposeOk, 'Amacın açıklığı', purposeOk ? 'Amacını ilk cümlelerde belirtmişsin.' : 'E-postanın amacını ilk bir-iki cümlede açıkça belirt (ör. “I am writing to…”).');
    const politeness = (bodyL.match(/\b(please|thank you|thanks|appreciate|grateful|would you|could you|kindly|sorry|apologise|apologize|i hope|would be|i would like|if possible|at your earliest convenience|do not hesitate)\b/g) || []).length;
    add('polite', politeness >= (tone === 'informal' ? 0 : 1), 'Nezaket ifadeleri', politeness ? politeness + ' nezaket ifadesi kullandın.' : 'Hiç nezaket ifadesi yok. “Could you please…, I would be grateful if…, Thank you for…” gibi ifadeler ekle.');
    const cta = /\b(could you|would you|can you|please|let me know|i look forward|i would be grateful|i would appreciate|would it be possible|i would like to request|confirm|reply|respond|get back to me|let's|let’s|see you|are you free|let us know|i would welcome)\b/.test(bodyL);
    add('cta', cta || /thanks|thank you|congratulat/.test(bodyL), 'Eylem çağrısı', cta ? 'Okurdan ne beklediğini belirtmişsin.' : 'Alıcıdan ne beklediğini net söyle (ör. “Could you please confirm by Friday?”).');
    const closeFormal = /^(yours sincerely|yours faithfully|kind regards|best regards|regards|sincerely|respectfully|with best wishes|best wishes)/i.test(close);
    const closeInformal = /^(cheers|see you|take care|love|bye|thanks|xx|talk soon|best)/i.test(close);
    let cOk = !!close, cMsg = 'Kapanış uygun.';
    if (!close) cMsg = 'Kapanış ifadesi (closing) eksik.';
    else if (tone === 'formal' && !closeFormal) { cOk = false; cMsg = 'Resmî e-posta için “Yours sincerely / Yours faithfully / Kind regards” gibi bir kapanış kullan.'; }
    else if (tone === 'informal' && /yours faithfully|yours sincerely/i.test(close)) { cOk = false; cMsg = 'Samimi bir mesaj için kapanış çok resmî.'; }
    if (cOk && /sir or madam/i.test(greet) && /yours sincerely/i.test(close)) cMsg = 'İngiliz İngilizcesinde “Dear Sir or Madam” ile başlayan bir e-posta genellikle “Yours faithfully” ile biter.';
    if (cOk && /^dear\s+(mr|mrs|ms|dr)/i.test(greet) && /yours faithfully/i.test(close)) cMsg = 'İsmi bilinen kişiye yazarken İngiliz İngilizcesinde “Yours sincerely” tercih edilir.';
    add('closing', cOk, 'Kapanış', cMsg);
    add('signature', !!(f.signature || '').trim(), 'İmza', (f.signature || '').trim() ? 'İmza eklenmiş.' : 'Adını (ve gerekirse unvanını) imza olarak ekle.');
    r.score = Math.round(100 * r.items.filter(i => i.ok).length / r.items.length);
    r.politeness = politeness;
    return r;
  }

  /* ───────────────────────── Scoring ───────────────────────── */
  const WEIGHTS = {
    essay: { task: 20, organization: 20, vocabulary: 20, grammar: 25, cohesion: 15 },
    email: { task: 30, organization: 15, vocabulary: 15, grammar: 25, cohesion: 15 },
    paragraph: { task: 20, organization: 10, vocabulary: 25, grammar: 30, cohesion: 15 }
  };
  const CRIT_NAMES = { task: 'Task Achievement', organization: 'Organization', vocabulary: 'Vocabulary', grammar: 'Grammar', cohesion: 'Cohesion & Coherence' };

  function analyze(text, ctx) {
    ctx = Object.assign({ type: 'essay', level: 'B1' }, ctx || {});
    text = (text || '').replace(/\r\n?/g, '\n');
    const level = D.levels[ctx.level] ? ctx.level : 'B1';
    const exp = D.levels[level].expect;
    const target = ctx.target || D.levels[level].words;
    const st = stats(text);
    const vocab = vocabulary(st);
    const coh = cohesion(text, st);
    const sent = sentenceStructure(st);
    const org = organization(st, ctx);
    const issues = EWP.grammar.check(text, { type: ctx.type, tone: ctx.tone, sentences: st._sentences });
    const ic = { error: 0, check: 0, style: 0 };
    issues.forEach(i => { ic[i.sev]++; });
    const per100 = st.words ? (ic.error + ic.check * 0.35 + ic.style * 0.1) * 100 / st.words : 0;
    const errorsPer100 = st.words ? ic.error * 100 / st.words : 0;
    const lowerText = text.toLowerCase();

    /* GRAMMAR */
    let grammar = clamp(100 - per100 * 11, 15, 100);
    if (st.words < 20) grammar = Math.min(grammar, 60);
    const gStr = [], gImp = [];
    if (ic.error === 0) gStr.push('Kesin gramer hatası tespit edilmedi. Harika!');
    else gImp.push(ic.error + ' olası gramer hatası bulundu. Her birinin açıklamasını “Hatalar” sekmesinde incele.');
    if (ic.check) gImp.push(ic.check + ' ifade “kontrol et” olarak işaretlendi. Bunlar kesin hata değildir; bağlama göre doğru olabilir.');
    const catCount = {};
    issues.filter(i => i.sev !== 'style').forEach(i => { catCount[i.cat] = (catCount[i.cat] || 0) + 1; });
    const topCat = Object.keys(catCount).sort((a, b) => catCount[b] - catCount[a])[0];
    if (topCat) gImp.push('En çok sorun görülen alan: ' + EWP.grammar.CATS[topCat] + ' (' + catCount[topCat] + ').');
    const firstErr = issues.find(i => i.sev === 'error');
    if (firstErr) gImp.push('Örnek: “' + firstErr.text + '” → “' + firstErr.fix + '”');

    /* VOCABULARY (relative to the selected level) */
    const divScore = clamp(vocab.mattr / exp.mattr, 0, 1);
    const advScore = clamp(vocab.advancedRatio / exp.advRatio, 0, 1);
    const repPen = clamp(vocab.repeated.filter(r => r.count >= 5).length * 0.12, 0, 0.4);
    const wlScore = clamp((st.avgWordLen - 3.8) / (exp.wordLen - 3.8), 0, 1);
    const lexErrors = issues.filter(i => i.sev !== 'style' && /^(countable|collocation|expression|spelling)$/.test(i.cat)).length;
    let vocabularyS = 100 * (0.3 * divScore + 0.35 * advScore + 0.2 * wlScore + 0.15 * (1 - repPen));
    vocabularyS *= clamp(0.6 + 0.4 * st.words / Math.max(1, target[0]), 0.6, 1);
    vocabularyS -= Math.min(25, lexErrors * 4);
    vocabularyS = clamp(vocabularyS, 15, 100);
    const vStr = [], vImp = [];
    if (vocab.academic.length) vStr.push('Akademik kelimeler: ' + vocab.academic.slice(0, 8).join(', ') + '.');
    if (lexErrors) vImp.push(lexErrors + ' kelime seçimi/kelime birlikteliği hatası var (ör. sayılamayan isimler, “make/do” kullanımı).');
    if (divScore >= 0.97) vStr.push('Kelime çeşitliliğin ' + level + ' hedefine uygun (MATTR ' + vocab.mattr.toFixed(2) + ').');
    else vImp.push('Kelime çeşitliliği ' + level + ' hedefinin altında (MATTR ' + vocab.mattr.toFixed(2) + ' / hedef ≈ ' + exp.mattr + '). Eş anlamlılar ve zamirler kullanarak tekrarı azalt.');
    vocab.repeated.slice(0, 3).forEach(r => vImp.push('“' + r.word + '” ' + r.count + ' kez kullanıldı.' + (r.syn.length ? ' Alternatifler: ' + r.syn.join(', ') + ' (bağlama uygunluğunu kontrol et).' : '')));
    if (advScore < 0.8) vImp.push('Daha fazla ' + (level === 'B1' ? 'B1–B2' : level === 'B2' ? 'B2–C1' : 'C1') + ' seviyesinde kelime kullanmayı dene (Vocabulary Center → Level Upgrades).');

    /* COHESION */
    const catScore = clamp(coh.used.length / exp.connectorCats, 0, 1.1);
    let densScore = 1;
    if (coh.density < 0.2) densScore = 0.45; else if (coh.density < 0.35) densScore = 0.75; else if (coh.density > 1.3) densScore = 0.7;
    const overInitial = coh.initialRatio > 0.65 ? 0.15 : 0;
    const cohesionS = clamp(100 * (0.55 * catScore + 0.35 * densScore + 0.1 * clamp(coh.refs / 2, 0, 1)) - overInitial * 100, 15, 100);
    /* COHERENCE */
    const topicKw = keywords(((ctx.topic && (ctx.topic.q || '')) || '') + ' ' + ((ctx.topic && ctx.topic.title) || '') + ' ' + (ctx.taskPrompt || ''));
    const kwFound = topicKw.filter(k => hasStem(lowerText, k));
    const relevance = topicKw.length ? kwFound.length / topicKw.length : 0.7;
    const parasWithKw = st._paragraphs.filter(p => topicKw.some(k => hasStem(p.toLowerCase(), k))).length;
    const continuity = st._paragraphs.length ? parasWithKw / st._paragraphs.length : 0;
    const coherenceS = clamp(100 * (0.4 * clamp(relevance / 0.5, 0, 1) + 0.25 * (topicKw.length ? continuity : 0.7) + 0.2 * clamp(coh.refs / 2 + (coh.byCat.sequence.length ? 0.4 : 0) + (coh.byCat.conclusion.length ? 0.4 : 0), 0, 1) + 0.15 * (org.pCount > 1 || ctx.type !== 'essay' ? 1 : 0.3)), 15, 100);
    const cStr = [], cImp = [];
    if (coh.used.length) cStr.push('Kullanılan bağlaç kategorileri: ' + coh.used.map(c => D.connectorNames[c].split(' (')[0]).join(', ') + '.');
    if (coh.list.length) cStr.push('Örnek bağlaçlar: ' + coh.list.slice(0, 6).map(x => '“' + x.c + '”').join(', ') + '.');
    if (coh.used.length < exp.connectorCats) cImp.push('Eksik kategoriler: ' + coh.missing.slice(0, 4).map(c => D.connectorNames[c].split(' (')[0]).join(', ') + '. (Daha fazla bağlaç her zaman daha iyi yazı demek değildir; mantıksal ilişki olduğunda kullan.)');
    if (coh.initialRatio > 0.65) cImp.push('Cümlelerin %' + round(coh.initialRatio * 100) + '’i bağlaçla başlıyor. Bu, metni yapay gösterebilir.');
    if (coh.density < 0.2 && st.sentences > 3) cImp.push('Cümleler arasında çok az bağlantı var. Fikirleri bağlamak için “However, As a result, For example” gibi ifadeler kullan.');
    if (topicKw.length && relevance < 0.35) cImp.push('Metin konunun anahtar kavramlarına az değiniyor (' + kwFound.length + '/' + topicKw.length + '). Soruya doğrudan cevap verdiğinden emin ol.');
    else if (topicKw.length) cStr.push('Konuyla bağlantı güçlü: ' + kwFound.slice(0, 5).join(', ') + '.');

    /* ORGANIZATION */
    let organizationS;
    const oStr = [], oImp = [];
    if (ctx.type === 'essay') {
      const minP = level === 'B1' ? 3 : 4;
      organizationS = 100 * (0.3 * clamp(org.pCount / minP, 0, 1) + 0.2 * (org.thesis ? 1 : 0.35) + 0.2 * (org.conclusionMarker ? 1 : 0.4) + 0.15 * clamp(org.balance / 0.35, 0, 1) + 0.15 * (org.bodyCount ? clamp(org.topicSentences / org.bodyCount, 0, 1) : 0));
      if (org.pCount >= minP) oStr.push(org.pCount + ' paragraf kullandın; giriş-gelişme-sonuç yapısı görülüyor.'); else oImp.push('Sadece ' + org.pCount + ' paragraf var. Bir essay en az giriş, iki gelişme ve sonuç paragrafından oluşmalı. Paragrafları boş satırla ayır.');
      if (org.thesis) oStr.push('Giriş paragrafında görüş/tez ifadesi var.'); else oImp.push('Giriş paragrafında net bir tez cümlesi bulunamadı (ör. “In my opinion, …”, “This essay argues that…”).');
      if (org.conclusionMarker) oStr.push('Sonuç paragrafı açıkça işaretlenmiş.'); else oImp.push('Son paragrafı “In conclusion / To sum up / Overall” gibi bir ifadeyle başlatmayı düşün.');
      if (org.singleBlock) oImp.push('Metin tek bir blok hâlinde. Her ana fikir için yeni paragraf aç.');
      if (org.pCount > 2 && org.balance < 0.25) oImp.push('Paragraf uzunlukları dengesiz (en kısa ' + org.minPara + ', en uzun ' + org.maxPara + ' kelime).');
    } else if (ctx.type === 'email') {
      const ideal = st.words <= 70 ? 1 : 2;
      organizationS = 100 * (0.5 * clamp(org.pCount / ideal, 0, 1) + 0.5 * (st.avgSentence <= 26 ? 1 : 0.6));
      if (org.pCount >= ideal) oStr.push('Mesaj gövdesi paragraflara ayrılmış; okunması kolay.'); else oImp.push('E-posta gövdesini kısa paragraflara ayır (amaç → detaylar → istek/kapanış).');
      if (st.avgSentence > 26) oImp.push('Cümleler uzun (ortalama ' + st.avgSentence.toFixed(1) + ' kelime). E-postalarda kısa ve net cümleler tercih edilir.');
    } else {
      const fs = st._sentences[0];
      const tsLen = fs ? words(fs.text).length : 0;
      const tsOk = tsLen >= 6 && tsLen <= 30;
      const ending = st._sentences.length > 2 && /\b(therefore|thus|as a result|this means|in short|overall|that is why|for this reason|consequently|clearly|it follows|so)\b/i.test(st._sentences[st._sentences.length - 1].text);
      organizationS = 100 * (0.45 * (tsOk ? 1 : 0.45) + 0.25 * (org.pCount === 1 ? 1 : 0.6) + 0.3 * (ending ? 1 : 0.6));
      if (tsOk) oStr.push('Paragraf net bir konu cümlesiyle başlıyor: “' + fs.text.slice(0, 80) + (fs.text.length > 80 ? '…' : '') + '”'); else oImp.push('Paragrafı ana fikri veren net bir konu cümlesiyle başlat.');
      if (!ending) oImp.push('Paragrafı ana fikre geri bağlayan bir son cümleyle bitirmeyi dene (Therefore, …).');
      if (org.pCount > 1) oImp.push('Paragraph Lab tek bir paragraf üzerinde çalışır; metnin ' + org.pCount + ' paragrafa bölünmüş.');
    }
    organizationS = clamp(organizationS, 10, 100);

    /* SENTENCE STRUCTURE */
    const typesUsed = ['simple', 'compound', 'complex', 'compoundComplex'].filter(t => sent.counts[t] > 0).length;
    const featureCount = ['relative', 'conditional', 'passive', 'concessive'].filter(k => sent[k] > 0).length;
    const openPen = sent.topOpening && st.sentences >= 4 && sent.topOpening.ratio > 0.4 && !/^(the|a|an)$/.test(sent.topOpening.word) ? 0.15 : 0;
    const sentenceS = clamp(100 * (0.3 * clamp(typesUsed / 3, 0, 1) + 0.3 * clamp(sent.complexRatio / exp.complexRatio, 0, 1) + 0.25 * clamp(featureCount / (level === 'B1' ? 2 : level === 'B2' ? 3 : 4), 0, 1) + 0.15 * clamp(sent.lengthSd / 5, 0, 1)) - openPen * 100, 10, 100);
    const sStr = [], sImp = [];
    if (sent.examples.complex) sStr.push('Karmaşık cümle örneği: “' + sent.examples.complex.slice(0, 110) + (sent.examples.complex.length > 110 ? '…' : '') + '”');
    if (sent.passive) sStr.push(sent.passive + ' edilgen yapı (passive) kullandın.');
    if (sent.complexRatio < exp.complexRatio) sImp.push('Karmaşık cümle oranı %' + round(sent.complexRatio * 100) + ' (' + level + ' hedefi ≈ %' + round(exp.complexRatio * 100) + '). “because, although, which, when, if” ile yan cümleler kur.');
    if (openPen) sImp.push('Cümlelerin %' + round(sent.topOpening.ratio * 100) + '’i “' + sent.topOpening.word + '” ile başlıyor. Cümle başlangıçlarını çeşitlendir.');
    if (!sent.relative && level !== 'B1') sImp.push('İlgi cümlesi (who/which/that) kullanılmamış.');
    if (!sent.concessive && level === 'C1') sImp.push('Karşıtlık yan cümlesi (although, whereas, despite) C1 düzeyinde beklenir.');

    /* FLUENCY */
    const lenRatio = target ? st.words / target[0] : 1;
    const lengthScore = clamp(lenRatio, 0, 1);
    const asl = st.avgSentence;
    const aslScore = asl < 6 ? 0.4 : asl < 9 ? 0.75 : asl > 32 ? 0.6 : 1;
    const runOns = issues.filter(i => i.ruleId === 'run-on' || i.ruleId === 'fragment').length;
    let fluencyS = 100 * (0.55 * lengthScore + 0.3 * aslScore + 0.15 * clamp(1 - runOns * 0.3, 0, 1));
    if (ctx.minutes && ctx.minutes > 0.5) {
      const wpm = st.words / ctx.minutes;
      const goal = level === 'B1' ? 7 : level === 'B2' ? 9 : 11;
      fluencyS = 0.7 * fluencyS + 30 * clamp(wpm / goal, 0, 1);
    }
    fluencyS = clamp(fluencyS, 5, 100);

    /* TASK ACHIEVEMENT */
    const tStr = [], tImp = [];
    let taskS;
    let emailRes = null;
    const inRange = st.words >= target[0] && st.words <= target[1] * 1.15;
    if (st.words < target[0]) tImp.push('Hedef ' + target[0] + '–' + target[1] + ' kelime; sen ' + st.words + ' kelime yazdın. Fikirlerini daha fazla açıklama ve örnekle geliştir.');
    else if (st.words > target[1] * 1.25) tImp.push('Hedef aralığı aşıldı (' + st.words + ' kelime). Gereksiz tekrarları çıkar; netlik uzunluktan daha değerlidir.');
    else tStr.push('Kelime sayısı hedef aralıkta (' + st.words + ').');
    const lengthFit = st.words < target[0] ? clamp(st.words / target[0], 0, 1) : st.words > target[1] * 1.25 ? 0.85 : 1;
    if (ctx.type === 'email') {
      emailRes = emailChecks(ctx, text);
      const tooLong = st.words > target[1] * 1.5;
      taskS = 100 * (0.6 * emailRes.score / 100 + 0.25 * lengthFit + 0.15 * (relevance >= 0.25 || !topicKw.length ? 1 : 0.5));
      if (tooLong) tImp.push('E-posta gereğinden uzun. İş yazışmalarında kısa ve öz olmak profesyonellik göstergesidir.');
      emailRes.items.forEach(it => (it.ok ? tStr : tImp).push(it.label + ': ' + it.msg));
      const informalHits = issues.filter(i => i.cat === 'register' && i.sev !== 'style').length;
      if (informalHits) tImp.push('Seçtiğin tonla uyumsuz ' + informalHits + ' ifade bulundu (Hatalar sekmesinde turuncu).');
    } else if (ctx.type === 'essay') {
      const type = (D.essayTypes || []).find(t => t.id === ctx.essayType);
      const typeMarkers = type ? type.markers.filter(mk => lowerText.indexOf(mk) >= 0) : [];
      const typeOk = type ? typeMarkers.length >= (type.id === 'expository' ? 2 : 1) : true;
      taskS = 100 * (0.35 * lengthFit + 0.35 * clamp(relevance / 0.45, 0, 1) + 0.2 * (typeOk ? 1 : 0.4) + 0.1 * (org.pCount >= 3 ? 1 : 0.5));
      if (type && typeOk) tStr.push(type.name + ' türüne uygun ifadeler var: ' + typeMarkers.slice(0, 4).map(m => '“' + m + '”').join(', ') + '.');
      else if (type) tImp.push(type.name + ' türünün gerektirdiği ifadeler zayıf. İpucu: ' + type.plan.join(' → '));
    } else {
      taskS = 100 * (0.45 * lengthFit + 0.4 * clamp(relevance / 0.4, 0, 1) + 0.15 * (org.pCount === 1 ? 1 : 0.6));
      if (topicKw.length && relevance >= 0.4) tStr.push('Paragraf göreve odaklı.');
    }
    taskS = clamp(taskS, 5, 100);

    /* COMBINE */
    const weights = WEIGHTS[ctx.type] || WEIGHTS.essay;
    const cc = (cohesionS + coherenceS) / 2;
    const critScores = { task: taskS, organization: organizationS, vocabulary: vocabularyS, grammar: grammar, cohesion: cc };
    const wsum = Object.keys(weights).reduce((s, k) => s + weights[k], 0);
    let overall = Object.keys(weights).reduce((s, k) => s + critScores[k] * weights[k], 0) / wsum;
    if (st.words < 15) overall = Math.min(overall, 25);
    const criteria = Object.keys(weights).map(k => ({
      key: k, name: CRIT_NAMES[k], weight: weights[k], score: round(critScores[k]),
      desc: CRIT_DESC[ctx.type === 'email' ? 'email' : 'other'][k],
      strengths: k === 'task' ? tStr : k === 'organization' ? oStr : k === 'vocabulary' ? vStr : k === 'grammar' ? gStr : cStr.concat(sStr.slice(0, 1)),
      improve: k === 'task' ? tImp : k === 'organization' ? oImp : k === 'vocabulary' ? vImp : k === 'grammar' ? gImp : cImp
    }));
    const skills = {
      grammar: round(grammar), vocabulary: round(vocabularyS), coherence: round(coherenceS), cohesion: round(cohesionS),
      organization: round(organizationS), sentenceStructure: round(sentenceS), fluency: round(fluencyS)
    };
    const cefr = estimateCefr(st, vocab, sent, coh, errorsPer100, overall);
    return {
      v: 1, type: ctx.type, level: level, target: target,
      stats: { words: st.words, chars: st.chars, charsNoSpace: st.charsNoSpace, sentences: st.sentences, paragraphs: st.paragraphs, unique: st.unique, avgSentence: +st.avgSentence.toFixed(1), avgWordLen: +st.avgWordLen.toFixed(2), readingMin: st.readingMin },
      issues: issues, issueCounts: ic, errorsPer100: +errorsPer100.toFixed(2),
      vocab: vocab, cohesion: coh, sentences: sent, organization: org, email: emailRes,
      criteria: criteria, skills: skills, overall: round(overall), cefr: cefr,
      sentenceSkill: { score: round(sentenceS), strengths: sStr, improve: sImp },
      topicKeywords: { all: topicKw, found: kwFound }
    };
  }

  const CRIT_DESC = {
    other: {
      task: 'Soruya/göreve ne kadar doğrudan cevap verdiğin, kelime hedefi ve yazı türünün gereklerini karşılama.',
      organization: 'Paragraf yapısı, giriş-gelişme-sonuç düzeni, tez ve konu cümleleri.',
      vocabulary: 'Kelime çeşitliliği, akademik/gelişmiş kelimeler, tekrar oranı (seçili seviyeye göre).',
      grammar: 'Gramer, noktalama ve yazım doğruluğu (100 kelimedeki hata yoğunluğu).',
      cohesion: 'Bağlaç kullanımı (cohesion) ve fikirlerin mantıksal akışı/konuyla bağlantısı (coherence).'
    },
    email: {
      task: 'Amacın açıklığı, hitap/kapanış uygunluğu, nezaket, eylem çağrısı ve uygun uzunluk.',
      organization: 'Mesajın paragraflara bölünmesi ve cümle uzunlukları.',
      vocabulary: 'Kelime çeşitliliği ve seviyeye uygun profesyonel kelimeler.',
      grammar: 'Gramer, noktalama ve yazım doğruluğu.',
      cohesion: 'Cümleler arası bağlantı ve fikir akışı.'
    }
  };

  /* ───────────────────────── CEFR estimate (heuristic) ───────────────────────── */
  function estimateCefr(st, vocab, sent, coh, errorsPer100, overall) {
    if (st.words < 60) return { level: null, label: 'Belirlenemedi', note: 'Seviye tahmini için en az 60 kelimelik bir metin gerekir.', met: [] };
    const b2 = [
      ['Kelime çeşitliliği (MATTR ≥ 0.80)', vocab.mattr >= 0.8],
      ['Ortalama cümle uzunluğu ≥ 13.5 kelime', st.avgSentence >= 13.5],
      ['Gelişmiş kelime oranı ≥ %9', vocab.advancedRatio >= 0.09],
      ['Ortalama kelime uzunluğu ≥ 4.95 harf', st.avgWordLen >= 4.95],
      ['100 kelimede ≤ 2.5 hata', errorsPer100 <= 2.5],
      ['En az 4 bağlaç kategorisi', coh.used.length >= 4]
    ];
    const c1 = [
      ['Kelime çeşitliliği (MATTR ≥ 0.85)', vocab.mattr >= 0.85],
      ['Ortalama cümle uzunluğu ≥ 16.5 kelime', st.avgSentence >= 16.5],
      ['Gelişmiş kelime oranı ≥ %15', vocab.advancedRatio >= 0.15],
      ['Ortalama kelime uzunluğu ≥ 5.4 harf', st.avgWordLen >= 5.4],
      ['100 kelimede ≤ 1 hata', errorsPer100 <= 1],
      ['Edilgen veya karşıtlık yapıları (≥ 2)', sent.passive + sent.concessive >= 2]
    ];
    const b2met = b2.filter(x => x[1]).length, c1met = c1.filter(x => x[1]).length;
    const b2core = [b2[1][1], b2[2][1], b2[3][1]].filter(Boolean).length;
    const c1core = [c1[1][1], c1[2][1], c1[3][1]].filter(Boolean).length;
    let level = 'B1', label = 'B1';
    if (errorsPer100 > 6 || (vocab.mattr < 0.6 && st.avgSentence < 9)) { level = 'A2'; label = 'A2–B1'; }
    else if (b2met >= 5 && b2core >= 2 && c1met >= 5 && c1core === 3) { level = 'C1'; label = 'C1'; }
    else if (b2met >= 5 && b2core >= 2 && c1met >= 3) { level = 'B2'; label = 'B2+'; }
    else if (b2met >= 4 && b2core >= 2) { level = 'B2'; label = 'B2'; }
    else if (b2met >= 3) { level = 'B1'; label = 'B1+'; }
    const met = (level === 'C1' || label === 'B2+' ? c1 : b2).map(x => ({ name: x[0], ok: x[1] }));
    return { level: level, label: label, b2met: b2met, c1met: c1met, met: met,
      note: 'Bu tahmin kelime çeşitliliği, cümle karmaşıklığı, hata yoğunluğu ve bağlaç kullanımına dayanan kural tabanlı bir göstergedir. Resmî bir CEFR sertifikası veya IELTS puanı değildir. Anlam ve argüman kalitesi bu tahmine tam olarak yansımaz.' };
  }

  /* ───────────────────────── Before & After improver ───────────────────────── */
  const M1 = '\u0001', M2 = '\u0002';
  const SAFE_FIX = new Set(['more-short-adj', 'third-base', 'plural-subject-verb-s', 'there-is-some-plural', 'irregular-plural', 'am-agree', 'according-to-me', 'depend-of', 'married-with', 'listen-to', 'go-to-home', 'do-mistake', 'uncountable-plural', 'have-years', 'very-like', 'discuss-about', 'despite-of', 'double-comparative', 'one-of-plural', 'third-dont', 'third-have', 'third-base', 'aux-past', 'people-is', 'there-is-plural', 'a-an-vowel', 'an-consonant', 'most-of-people', 'say-me', 'enter-to', 'interested-in', 'responsible-for', 'since-duration', 'modal-to', 'modal-inflected', 'gerund-after', 'infinitive-after', 'look-forward', 'lets', 'could-of', 'alot', 'in-nowadays', 'make-sport', 'open-light', 'make-photo', 'much-plural', 'other-hand', 'news-is', 'everyone-are', 'can-able', 'succeed-to', 'because-of-clause', 'for-to', 'people-who-has', 'the-both', 'in-the-morning-time', 'cap-sentence', 'cap-i', 'cap-proper', 'punct-space-before', 'repeat-word', 'make-homework', 'more-good']);
  const notMarked = (s, idx) => { const before = s.slice(0, idx); return (before.split(M1).length - 1) === (before.split(M2).length - 1); };
  const T = (re, b2, c1, tr, purpose, alts, opts) => Object.assign({ re: re, b2: b2, c1: c1, tr: tr, purpose: purpose, alts: alts }, opts || {});
  const pluralish = w => (/s$/i.test(w) && !/(ss|us|is)$/i.test(w)) || /^(people|children|men|women|police|staff|teeth|feet)$/i.test(w);
  const TRANSFORMS = [
    T(/^I think that\b/i, 'I believe that', 'I would argue that', '“I think” B1 düzeyinde çok sık kullanılır. “I believe” daha güçlü, “I would argue that” akademik bir görüş bildirir.', 'Görüş bildirmeyi güçlendirmek', ['In my view,', 'I am convinced that', 'It seems to me that']),
    T(/^I think\b/i, 'I believe', 'I would argue that', '“I think” yerine daha güçlü bir görüş fiili.', 'Görüş bildirmeyi güçlendirmek', ['In my view,', 'I am convinced that']),
    T(/^In my opinion,/i, 'In my view,', 'From my perspective,', 'Aynı anlamı taşıyan, daha çeşitli ve akademik giriş ifadeleri.', 'Kalıp çeşitliliği', ['As far as I am concerned,', 'I would argue that']),
    T(/^Some people think that\b/i, 'Some people believe that', 'It is often argued that', 'C1 düzeyinde kişisel olmayan (impersonal) yapı akademik tonu güçlendirir.', 'Akademik ve nesnel ton', ['Many would argue that', 'It is widely believed that']),
    T(/^Some people think\b/i, 'Some people believe', 'It is often argued', 'Daha akademik bir aktarım fiili.', 'Akademik ton', ['Some argue', 'It is widely believed']),
    T(/^But\b,?\s*/i, 'However, ', 'Nevertheless, ', 'Resmî yazıda cümleye “But” ile başlamak yerine “However,” tercih edilir.', 'Resmî bağlaç kullanımı', ['On the other hand,', 'Nonetheless,']),
    T(/^So,?\s+/i, 'Therefore, ', 'Consequently, ', '“So” konuşma diline yakındır; cümle başında “Therefore” daha resmîdir.', 'Sonuç bağlacını resmîleştirmek', ['As a result,', 'Thus,']),
    T(/^Also,?\s+/i, 'In addition, ', 'Furthermore, ', 'Cümle başında “Also” yerine daha resmî ekleme bağlaçları.', 'Ekleme bağlacını çeşitlendirmek', ['Moreover,', 'What is more,']),
    T(/^And\s+/i, 'In addition, ', 'Furthermore, ', 'Resmî yazıda cümle “And” ile başlamaz.', 'Resmî bağlaç kullanımı', ['Moreover,', 'Besides,']),
    T(/^For example,/i, 'For instance,', 'To illustrate,', 'Örnek verme kalıplarını çeşitlendirmek.', 'Kalıp çeşitliliği', ['A good example of this is', 'A case in point is']),
    T(/^Firstly,|^First,/i, 'To begin with,', 'First and foremost,', 'Sıralama bağlacını çeşitlendirmek.', 'Kalıp çeşitliliği', ['First of all,', 'Initially,']),
    T(/^In conclusion,/i, 'To conclude,', 'All things considered,', 'Sonuç kalıbını çeşitlendirmek; “All things considered” dengeli bir değerlendirme izlenimi verir.', 'Kalıp çeşitliliği', ['To sum up,', 'On balance,']),
    T(/^Nowadays,?\s+/i, 'These days, ', 'In contemporary society, ', '“Nowadays” essay girişlerinde aşırı kullanılır. Alternatif başlangıçlar.', 'Giriş cümlesini çeşitlendirmek', ['Today,', 'In recent years,']),
    T(/\bbecause of this\b/i, 'for this reason', 'consequently', 'Neden-sonuç ilişkisini daha resmî ifade etmek.', 'Neden-sonuç bağlacını resmîleştirmek', ['as a result', 'therefore']),
    T(/\bvery important\b/i, 'essential', 'crucial', '“very + sıfat” yerine tek ve güçlü bir sıfat seçmek akademik yazının temel ilkesidir.', 'Daha güçlü ve kesin sıfat', ['vital', 'significant', 'of great importance']),
    T(/\bvery good\b/i, 'excellent', 'highly beneficial', '“very good” çok geneldir. Bağlama göre “excellent” (nitelik) veya “highly beneficial” (fayda) kullan.', 'Daha kesin sıfat', ['valuable', 'extremely useful', 'outstanding']),
    T(/\bvery bad\b/i, 'harmful', 'detrimental', '“very bad” yerine etkiyi anlatan daha kesin sıfatlar. “detrimental to” akademik bir kalıptır.', 'Daha kesin sıfat', ['damaging', 'seriously harmful']),
    T(/\bvery big\b/i, 'huge', 'substantial', 'Miktar ve etki için “considerable / substantial” daha akademiktir. Fiziksel büyüklük anlatıyorsan “huge” uygundur.', 'Daha kesin sıfat', ['enormous', 'considerable']),
    T(/\bvery difficult\b/i, 'challenging', 'demanding', '“very difficult” yerine tek güçlü sıfat.', 'Daha kesin sıfat', ['extremely hard', 'complex']),
    T(/\bvery easy\b/i, 'straightforward', 'effortless', '“very easy” yerine tek güçlü sıfat.', 'Daha kesin sıfat', ['simple', 'uncomplicated']),
    T(/\bvery useful\b/i, 'valuable', 'invaluable', '“invaluable” = paha biçilmez, çok değerli (dikkat: “değersiz” anlamına gelmez).', 'Daha kesin sıfat', ['extremely useful', 'highly practical']),
    T(/\bvery interesting\b/i, 'fascinating', 'compelling', 'Daha etkileyici ve kesin sıfatlar.', 'Daha kesin sıfat', ['intriguing', 'thought-provoking']),
    T(/\bvery expensive\b/i, 'costly', 'prohibitively expensive', '“prohibitively expensive” = karşılanamayacak kadar pahalı.', 'Daha kesin sıfat', ['overpriced', 'extremely expensive']),
    T(/\bvery happy\b/i, 'delighted', 'delighted', '“delighted” resmî yazışmalarda da sık kullanılır.', 'Daha kesin sıfat', ['pleased', 'thrilled']),
    T(/\ba lot of (\w+)/i, m => (pluralish(m[1]) ? 'a large number of ' : 'a great deal of ') + m[1], m => (pluralish(m[1]) ? 'numerous ' : 'a considerable amount of ') + m[1], '“a lot of” konuşma diline yakındır. Sayılabilen isimlerde “a large number of / numerous”, sayılamayanlarda “a great deal of / a considerable amount of” kullan.', 'Miktar ifadesini resmîleştirmek', ['many / much', 'a significant number of']),
    T(/\blots of (\w+)/i, m => (pluralish(m[1]) ? 'a large number of ' : 'a great deal of ') + m[1], m => (pluralish(m[1]) ? 'numerous ' : 'a considerable amount of ') + m[1], '“lots of” gayri resmîdir.', 'Miktar ifadesini resmîleştirmek', ['many / much', 'plenty of']),
    T(/\bmore and more (\w+)/i, m => 'an increasing number of ' + m[1], m => 'a growing number of ' + m[1], '“more and more” konuşma diline yakındır. Sayılabilen isimlerle “an increasing / a growing number of” kullan.', 'Trend ifadesini akademikleştirmek', ['increasingly many', 'ever more'], { cond: m => pluralish(m[1]) }),
    T(/\bgood for\b/i, 'beneficial for', 'advantageous for', '“good for” yerine fayda bildiren daha kesin bir sıfat.', 'Daha kesin sıfat', ['beneficial to', 'of benefit to']),
    T(/\bbad for\b/i, 'harmful to', 'detrimental to', '“bad for” yerine etkiyi anlatan sıfat; edat değişimine dikkat (harmful to).', 'Daha kesin sıfat', ['damaging to', 'bad for']),
    T(/\bbig problem\b/i, 'serious problem', 'significant challenge', '“big problem” yerine ciddiyeti daha kesin anlatan ifadeler.', 'Kelime seviyesini yükseltmek', ['major issue', 'pressing concern']),
    T(/\b(show|shows|showed)\b/i, m => ({ show: 'demonstrate', shows: 'demonstrates', showed: 'demonstrated' })[m[1].toLowerCase()], m => ({ show: 'illustrate', shows: 'illustrates', showed: 'illustrated' })[m[1].toLowerCase()], 'Kanıt ve veri bir şeyi gösterdiğinde “demonstrate”, örnekle açıklarken “illustrate” kullanılır. (TV programı gibi “show” anlamında değiştirme.)', 'Akademik fiil', ['indicate', 'reveal'], { cond: (m, s) => /\b(this|these|data|results?|studies|study|research|figures|statistics|evidence|it|example|survey|surveys)\s+$/i.test(s.slice(0, m.index)) }),
    T(/\b(help|helps|helped)\s+(people|students|employees|workers|us|them|companies|users|patients|children)\b/i, m => ({ help: 'support', helps: 'supports', helped: 'supported' })[m[1].toLowerCase()] + ' ' + m[2], m => ({ help: 'assist', helps: 'assists', helped: 'assisted' })[m[1].toLowerCase()] + ' ' + m[2], '“help” yerine resmî eş anlamlılar. Dikkat: “facilitate” kişilerle değil süreçlerle kullanılır.', 'Resmî fiil', ['benefit', 'enable … to']),
    T(/\b(get|gets|got)\s+(information|a job|money|results)\b/i, m => ({ get: 'obtain', gets: 'obtains', got: 'obtained' })[m[1].toLowerCase()] + ' ' + m[2].replace(/^a job$/i, 'employment'), m => ({ get: 'acquire', gets: 'acquires', got: 'acquired' })[m[1].toLowerCase()] + ' ' + m[2].replace(/^a job$/i, 'employment').replace(/^money$/i, 'income'), '“get” çok genel bir fiildir. Bilgi ve sonuç için “obtain/acquire”, iş için “secure employment” kullanılabilir.', 'Kesin ve resmî fiil', ['secure', 'gain']),
    T(/\b(make|makes|made)\s+([a-z']+(?:\s+[a-z']+)?)\s+better\b/i, m => ({ make: 'improve', makes: 'improves', made: 'improved' })[m[1].toLowerCase()] + ' ' + m[2], m => ({ make: 'enhance', makes: 'enhances', made: 'enhanced' })[m[1].toLowerCase()] + ' ' + m[2], '“make … better” yerine tek fiil: improve (iyileştirmek), enhance (geliştirmek, güçlendirmek).', 'Tek kelimelik güçlü fiil', ['strengthen', 'upgrade']),
    T(/\b(think|thinks)\s+about\s+(the|their|our|your|his|her|its|this|these)\b/i, m => ({ think: 'consider', thinks: 'considers' })[m[1].toLowerCase()] + ' ' + m[2], m => ({ think: 'take into account', thinks: 'takes into account' })[m[1].toLowerCase()] + ' ' + m[2], '“think about” yerine resmî “consider” veya “take into account”.', 'Resmî fiil', ['reflect on', 'weigh up']),
    T(/\b(talk|talks|talked)\s+about\b/i, m => ({ talk: 'discuss', talks: 'discusses', talked: 'discussed' })[m[1].toLowerCase()], m => ({ talk: 'address', talks: 'addresses', talked: 'addressed' })[m[1].toLowerCase()], '“talk about” konuşma diline yakındır. Yazıda “discuss” (about almaz!) veya bir konuyu ele almak anlamında “address”.', 'Resmî fiil', ['examine', 'deal with']),
    T(/\b(solve|solves|solved)\s+(this|the|these)\s+(problem|problems)\b/i, m => ({ solve: 'tackle', solves: 'tackles', solved: 'tackled' })[m[1].toLowerCase()] + ' ' + m[2] + ' ' + m[3], m => ({ solve: 'address', solves: 'addresses', solved: 'addressed' })[m[1].toLowerCase()] + ' ' + m[2] + ' ' + (/s$/.test(m[3]) ? 'issues' : 'issue'), 'Problem çözümü için daha çeşitli fiiller: tackle (üstesinden gelmeye çalışmak), address (ele almak).', 'Kelime çeşitliliği', ['deal with', 'resolve']),
    T(/\ba lot\b(?!\s+of)/i, 'considerably', 'substantially', 'Zarf olarak “a lot” (improved a lot) yerine “considerably / substantially”.', 'Derece zarfını resmîleştirmek', ['significantly', 'greatly']),
    T(/\bkids\b/i, 'children', 'children', '“kids” gayri resmîdir; yazıda “children” kullanılır.', 'Üslup', ['young people', 'minors']),
    T(/\bget better\b/i, 'improve', 'improve markedly', '“get better” yerine “improve”.', 'Tek kelimelik fiil', ['make progress']),
    T(/\bmany (\w+)/i, m => 'many ' + m[1], m => 'numerous ' + m[1], '“numerous” yazı dilinde “many” yerine kullanılabilir.', 'Kelime seviyesini yükseltmek', ['a wide range of', 'several'], { c1only: true, cond: (m, s) => pluralish(m[1]) && !/\b(how|so|too|as)\s+$/i.test(s.slice(0, m.index)) && !/^(of|people)$/i.test(m[1]) }),
    T(/\bimportant\b/i, 'significant', 'crucial', '“important” çok sık kullanılır. “significant” (kayda değer), “crucial” (kritik) daha güçlüdür; her bağlamda birebir eşdeğer değildir.', 'Kelime seviyesini yükseltmek', ['essential', 'key'], { cond: (m, s) => /\s+(role|factor|part|step|reason|issue|aspect|decision|change|impact|effect|contribution)\b/i.test(s.slice(m.index + m[0].length, m.index + m[0].length + 16)) })
  ];

  function fixArticles(s) {
    return s.replace(/\b(a|an|A|An)(\s+)([\u0001]?)([A-Za-z][A-Za-z-]*)/g, (all, art, sp, mk, w) => {
      const vowelSound = /^[aeiou]/i.test(w) && !/^(uni|use|usu|uti|eu|one|once)/i.test(w) || /^(hour|honest|honou?r)/i.test(w);
      const want = vowelSound ? 'an' : 'a';
      const out = art[0] === art[0].toUpperCase() ? want[0].toUpperCase() + want.slice(1) : want;
      return out + sp + mk + w;
    });
  }

  function improve(text, targetLevel) {
    const lvl = targetLevel === 'C1' ? 'C1' : 'B2';
    text = (text || '').replace(/\r\n?/g, '\n');
    const paras = text.split(/\n+/).filter(p => p.trim());
    const result = [];
    paras.forEach((p, pi) => {
      splitSentences(p).forEach(sObj => {
        const orig = sObj.text;
        let s = orig;
        const changes = [];
        // 1) safe grammar corrections
        const iss = EWP.grammar.check(s, { sentences: [] }).filter(i => i.sev === 'error' && SAFE_FIX.has(i.ruleId) && i.fix && !/[…/(“]/.test(i.fix)).sort((a, b) => b.start - a.start);
        iss.forEach(i => {
          if (s.slice(i.start, i.end) !== i.text) return;
          if (i.ruleId === 'according-to-me' && /\bin my (opinion|view)\b/i.test(s.slice(0, i.start) + s.slice(i.end))) {
            // "In my opinion, according to me, …" → remove the redundant phrase instead of duplicating it
            const before = s.slice(0, i.start), after = s.slice(i.end);
            s = /,\s*$/.test(before) && /^,\s*/.test(after) ? before + after.replace(/^,\s*/, '') : before.replace(/\s+$/, ' ') + after.replace(/^,?\s*/, '');
            changes.unshift({ from: i.text, to: '(çıkarıldı)', tr: 'Cümlede zaten “in my opinion/view” var. “According to me” hem yanlış hem de tekrar olduğu için çıkarıldı.', purpose: 'Gereksiz tekrarı ve hatalı ifadeyi kaldırmak', alts: [], kind: 'grammar' });
            return;
          }
          s = s.slice(0, i.start) + M1 + i.fix + M2 + s.slice(i.end);
          const inf = EWP.grammar.info(i.ruleId) || {};
          changes.unshift({ from: i.text, to: i.fix, tr: inf.tr || i.tr, purpose: 'Dil bilgisi düzeltmesi (' + (EWP.grammar.CATS[i.cat] || '') + ')', alts: [], kind: 'grammar' });
        });
        // 2) phrase bank transformations
        TRANSFORMS.forEach(t => {
          if (t.c1only && lvl !== 'C1') return;
          const plain = s;
          const re = new RegExp(t.re.source, t.re.flags.replace('g', ''));
          const m = re.exec(plain);
          if (!m || !notMarked(plain, m.index)) return;
          if (m[0].indexOf(M1) >= 0 || m[0].indexOf(M2) >= 0) return;
          if (t.cond && !t.cond(m, plain)) return;
          const repl = lvl === 'C1' ? t.c1 : t.b2;
          let to = typeof repl === 'function' ? repl(m) : repl;
          if (!to || to.toLowerCase() === m[0].toLowerCase()) return;
          if (/^[A-Z]/.test(m[0]) && m.index === 0) to = to[0].toUpperCase() + to.slice(1);
          s = plain.slice(0, m.index) + M1 + to + M2 + plain.slice(m.index + m[0].length);
          changes.push({ from: m[0].trim(), to: to.trim(), tr: t.tr, purpose: t.purpose, alts: t.alts, kind: 'style' });
        });
        s = fixArticles(s);
        result.push({ para: pi, orig: orig, out: s, plain: s.replace(/[\u0001\u0002]/g, ''), changes: changes });
      });
    });
    const totalChanges = result.reduce((a, r) => a + r.changes.length, 0);
    return { level: lvl, sentences: result, totalChanges: totalChanges, text: paras.map((_, pi) => result.filter(r => r.para === pi).map(r => r.plain).join(' ')).join('\n\n') };
  }

  EWP.analyzer = { analyze: analyze, stats: stats, splitSentences: splitSentences, words: words, paragraphs: paragraphs, improve: improve, keywords: keywords, MARK_OPEN: M1, MARK_CLOSE: M2, WEIGHTS: WEIGHTS };
})();
