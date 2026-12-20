/* ==========================================================================
   grammar.js — Rule-based grammar, punctuation and register checker.
   This is NOT an AI. Every rule is a hand-written pattern with context
   conditions. Severity levels:
     error  → very likely a mistake (shown in red)
     check  → possibly a mistake, the user should check it (orange)
     style  → stylistic suggestion, not a grammar error (blue)
   ========================================================================== */
(function () {
  'use strict';
  window.EWP = window.EWP || {};

  const CATS = {
    verb: 'Fiil Yapıları', agreement: 'Özne-Yüklem Uyumu', preposition: 'Edatlar', article: 'Article (a/an/the)',
    countable: 'Sayılabilen / Sayılamayan', tense: 'Zaman Tutarlılığı', wordorder: 'Kelime Sırası',
    comparative: 'Karşılaştırma Yapıları', gerund: 'Gerund & Infinitive', modal: 'Modal Fiiller',
    collocation: 'Kelime Birliktelikleri', expression: 'Türkçe Etkili İfadeler', sentence: 'Cümle Yapısı',
    punctuation: 'Noktalama', capitalization: 'Büyük Harf & Yazım', register: 'Üslup & Ton', spelling: 'Yazım'
  };

  const AUX_BEFORE_SUBJECT = new Set(['does', 'did', "doesn't", "didn't", 'doesnt', 'didnt', 'can', 'could', 'will', 'would', 'should', 'might', 'may', 'must', 'to', 'let', 'lets', 'make', 'makes', 'made', 'making', 'help', 'helps', 'helped', 'not', 'shall', 'saw', 'see', 'sees', 'watch', 'watched', 'heard', 'hear', 'have', 'had', 'has', 'having', "can't", "won't", "wouldn't", "couldn't", "shouldn't", 'cannot', 'that', 'whether', 'lest', 'do', 'why', 'how', 'where', 'when', 'what']);
  const NUM_WORDS = 'two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy';
  const PAST_TO_BASE = { went: 'go', saw: 'see', came: 'come', took: 'take', made: 'make', gave: 'give', wrote: 'write', ate: 'eat', bought: 'buy', thought: 'think', told: 'tell', found: 'find', knew: 'know', got: 'get', felt: 'feel', left: 'leave', had: 'have', did: 'do', said: 'say', understood: 'understand', began: 'begin', brought: 'bring', chose: 'choose', spoke: 'speak', taught: 'teach', goes: 'go', wants: 'want', likes: 'like', works: 'work', has: 'have', does: 'do', makes: 'make', gets: 'get', knows: 'know', needs: 'need', takes: 'take', helps: 'help', studies: 'study', tries: 'try', says: 'say', wanted: 'want', needed: 'need', helped: 'help', studied: 'study', tried: 'try', going: 'go', doing: 'do', making: 'make', having: 'have' };

  /* helpers */
  function prevWord(text, idx) {
    const m = text.slice(Math.max(0, idx - 40), idx).match(/([A-Za-z'’]+)\s*$/);
    return m ? m[1].toLowerCase().replace('’', "'") : '';
  }
  function nextWord(text, idx) {
    const m = text.slice(idx, idx + 40).match(/^\s*([A-Za-z'’]+)/);
    return m ? m[1].toLowerCase() : '';
  }
  function keepCase(src, repl) {
    if (!src || !repl) return repl;
    if (src[0] === src[0].toUpperCase() && src[0] !== src[0].toLowerCase()) return repl[0].toUpperCase() + repl.slice(1);
    return repl;
  }
  function thirdPerson(v) {
    if (v === 'have') return 'has';
    if (v === 'go') return 'goes';
    if (v === 'do') return 'does';
    if (/(s|sh|ch|x|z|o)$/.test(v)) return v + 'es';
    if (/[^aeiou]y$/.test(v)) return v.slice(0, -1) + 'ies';
    return v + 's';
  }
  function toIng(v) {
    if (v === 'see') return 'seeing';
    if (/ie$/.test(v)) return v.slice(0, -2) + 'ying';
    if (/[^e]e$/.test(v)) return v.slice(0, -1) + 'ing';
    if (/^(get|put|run|stop|plan|sit|swim|begin|shop)$/.test(v)) return v + v.slice(-1) + 'ing';
    return v + 'ing';
  }
  function inflectedBase(w) {
    if (PAST_TO_BASE[w] && w !== 'had') return PAST_TO_BASE[w];
    if (/ies$/.test(w) && COMMON_VERBS.has(w.slice(0, -3) + 'y')) return w.slice(0, -3) + 'y';
    if (/es$/.test(w) && COMMON_VERBS.has(w.slice(0, -2))) return w.slice(0, -2);
    if (/s$/.test(w) && COMMON_VERBS.has(w.slice(0, -1))) return w.slice(0, -1);
    if (/ed$/.test(w) && COMMON_VERBS.has(w.slice(0, -2))) return w.slice(0, -2);
    if (/ed$/.test(w) && COMMON_VERBS.has(w.slice(0, -1))) return w.slice(0, -1);
    return null;
  }
  const COMMON_VERBS = new Set('go do make speak work study read write learn buy use take get see meet play travel live visit help start finish talk speak change find come try open close eat drive walk watch wait answer ask improve reduce invest spend save leave stay move join apply give send call cook clean swim run sleep pay think be have become create build develop practise practice discuss explain share check prepare plan stop'.split(' '));
  const DETERMINERS = new Set('the a an my your his her our their this that these those me him us them you it its work school home yourself himself herself themselves ourselves myself'.split(' '));

  /* ───────────── RULES ─────────────
     id, cat, sev, re (global, case-insensitive), fix(m, text, idx) → suggestion,
     cond(m, text, idx) → boolean (optional), title, tr (Turkish explanation),
     ex: [wrong sentence, correct sentence, another wrong option] (for mini tests) */
  const RULES = [
    { id: 'am-agree', cat: 'verb', sev: 'error', title: 'am/is/are + agree',
      re: /\b(I am|I'm|I’m|we are|we're|they are|they're|you are|you're|he is|he's|she is|she's|people are|everyone is)\s+(agree|disagree)\b/gi,
      fix: m => { const s = m[1].split(/\s|'|’/)[0]; const v = m[2].toLowerCase(); const third = /^(he|she|everyone)$/i.test(s); return s + ' ' + (third ? v + 's' : v); },
      tr: '“agree” bir fiildir, sıfat değildir. Türkçedeki “katılıyorum” yapısını “I am agree” şeklinde çevirmek yaygın bir hatadır. Doğrusu: I agree / I disagree.',
      ex: ['I am agree with this idea.', 'I agree with this idea.', 'I agreeing with this idea.'] },
    { id: 'according-to-me', cat: 'expression', sev: 'error', title: 'According to me',
      re: /\baccording to (me|my (?:opinion|view|idea|thoughts))\b/gi, fix: () => 'in my opinion',
      tr: '“According to” başkasının görüşünü veya bir kaynağı aktarırken kullanılır (according to the report). Kendi görüşün için “In my opinion / In my view” kullan.',
      ex: ['According to me, exams are stressful.', 'In my opinion, exams are stressful.', 'According to my, exams are stressful.'] },
    { id: 'depend-of', cat: 'preposition', sev: 'error', title: 'depend of / from',
      re: /\b(depend|depends|depended|depending|dependent)\s+(of|from)\b/gi, fix: m => m[1] + ' on',
      tr: '“depend” fiili her zaman “on” edatıyla kullanılır: It depends on the weather. (“-e bağlı” yapısı “of/from” ile çevrilmez.)',
      ex: ['It depends of the price.', 'It depends on the price.', 'It depends at the price.'] },
    { id: 'married-with', cat: 'preposition', sev: 'error', title: 'married with',
      re: /\bmarried with\b/gi, fix: () => 'married to',
      tr: 'Biriyle evli olmak “married to someone” şeklinde ifade edilir. (“married with children” = çocuklu evli; bu özel kullanım dışında “to” kullan.)',
      ex: ['She is married with an engineer.', 'She is married to an engineer.', 'She is married at an engineer.'] },
    { id: 'listen-to', cat: 'preposition', sev: 'error', title: 'listen + nesne',
      re: /\b(listen|listens|listened|listening)\s+(music|the|a|an|my|your|his|her|our|their|this|that|these|those|me|him|us|them|people|podcasts|songs|radio)\b/gi,
      fix: m => m[1] + ' to ' + m[2],
      tr: '“listen” fiili nesne aldığında “to” gerekir: listen to music, listen to the teacher.',
      ex: ['I listen music every evening.', 'I listen to music every evening.', 'I listen at music every evening.'] },
    { id: 'go-to-home', cat: 'preposition', sev: 'error', title: 'go to home',
      re: /\b(go|goes|went|going|gone|come|comes|came|coming|get|gets|got|getting|arrive|arrives|arrived|return|returns|returned|walk|walked|drive|drove)\s+to\s+home\b/gi,
      fix: m => m[1] + ' home',
      tr: '“home” bu fiillerle zarf gibi kullanılır ve “to” almaz: go home, come home, get home.',
      ex: ['After work, I go to home.', 'After work, I go home.', 'After work, I go at home.'] },
    { id: 'do-mistake', cat: 'collocation', sev: 'error', title: 'do a mistake',
      re: /\b(do|does|did|doing|done)\s+((?:a|the|many|some|several|few|any|no|more|fewer|lots of|a lot of|these|those|this|that|same)\s+)?(mistakes?)\b/gi,
      fix: m => ({ do: 'make', does: 'makes', did: 'made', doing: 'making', done: 'made' }[m[1].toLowerCase()]) + ' ' + (m[2] || '') + m[3],
      tr: 'İngilizcede hata “yapılmaz”, “make” edilir: make a mistake. Bu bir collocation (kelime birlikteliği) kuralıdır.',
      ex: ['Everyone does mistakes.', 'Everyone makes mistakes.', 'Everyone takes mistakes.'] },
    { id: 'uncountable-plural', cat: 'countable', sev: 'error', title: 'Sayılamayan isim + -s',
      re: /\b(informations|advices|equipments|furnitures|knowledges|homeworks|feedbacks|luggages|softwares|baggages|traffics|researchs)\b/gi,
      fix: m => m[1].replace(/s$/i, '').replace(/researc$/i, 'research'),
      tr: 'Bu isimler İngilizcede sayılamaz (uncountable) ve çoğul -s almaz. Miktar belirtmek için “some, a lot of, a piece of” kullan: some information, a piece of advice.',
      ex: ['She gave me some useful advices.', 'She gave me some useful advice.', 'She gave me an useful advice.'] },
    { id: 'peoples', cat: 'countable', sev: 'check', title: 'peoples',
      re: /\bpeoples\b/gi, fix: () => 'people',
      tr: '“people” zaten çoğuldur (person → people). “peoples” yalnızca “uluslar/halklar” anlamında kullanılır. “İnsanlar” demek istiyorsan “people” yaz.',
      ex: ['Many peoples use social media.', 'Many people use social media.', 'Many peoples uses social media.'] },
    { id: 'have-years', cat: 'expression', sev: 'error', title: 'I have … years',
      re: new RegExp('\\b(I|you|he|she|we|they)\\s+(have|has|had)\\s+(\\d{1,2}|' + NUM_WORDS + ')(?:[- ](?:one|two|three|four|five|six|seven|eight|nine))?\\s+years?\\b(?!\\s+(?:of|experience|left|to|in|at|ago|now|since|before))', 'gi'),
      fix: m => { const subj = m[1]; const be = /^i$/i.test(subj) ? 'am' : /^(he|she)$/i.test(subj) ? 'is' : 'are'; return subj + ' ' + be + ' ' + m[3] + ' years old'; },
      tr: 'Yaş İngilizcede “be” fiiliyle söylenir: I am 22 (years old). “I have 22 years” Türkçe/İspanyolca etkili bir hatadır.',
      ex: ['I have 22 years.', 'I am 22 years old.', 'I am 22 years.'] },
    { id: 'very-like', cat: 'wordorder', sev: 'error', title: 'I very like',
      re: /\b(I|we|they|you|he|she)\s+very\s+(like|likes|love|loves|enjoy|enjoys|want|wants|liked|loved|enjoyed)\b/gi,
      fix: m => m[1] + ' really ' + m[2],
      tr: '“very” fiili nitelemez. “I really like…” veya “I like … very much” kullan.',
      ex: ['I very like this city.', 'I really like this city.', 'I like very this city.'] },
    { id: 'discuss-about', cat: 'preposition', sev: 'error', title: 'discuss about',
      re: /\b(discuss|discusses|discussed|discussing)\s+about\b/gi, fix: m => m[1],
      tr: '“discuss” geçişli bir fiildir ve “about” almaz: discuss the problem. (İsim hâli “a discussion about” ise doğrudur.)',
      ex: ['We discussed about the budget.', 'We discussed the budget.', 'We discussed on the budget.'] },
    { id: 'explain-me', cat: 'preposition', sev: 'error', title: 'explain me',
      re: /\b(explain|explains|explained|explaining)\s+(me|us|him)\b/gi, fix: m => m[1] + ' (something) to ' + m[2],
      tr: '“explain” fiilinde kişi doğrudan nesne olamaz: explain something to someone. “Explain me” yerine “Explain to me / Explain it to me” kullan.',
      ex: ['Can you explain me the rules?', 'Can you explain the rules to me?', 'Can you explain for me the rules?'] },
    { id: 'despite-of', cat: 'preposition', sev: 'error', title: 'despite of',
      re: /\bdespite of\b/gi, fix: () => 'despite',
      tr: '“despite” kendisi edattır, “of” almaz. “Despite the rain” veya “In spite of the rain” kullan.',
      ex: ['Despite of the rain, we went out.', 'Despite the rain, we went out.', 'Despite of rain we went out.'] },
    { id: 'although-but', cat: 'sentence', sev: 'error', title: 'Although … but',
      re: /\b(although|even though)\b[^.!?;]*?,\s*but\b/gi, fix: () => '“but” kelimesini çıkar',
      tr: 'Türkçedeki “-e rağmen … ama” yapısı İngilizcede iki bağlaçla kurulmaz. Ya “Although …, …” ya da “…, but …” kullan; ikisini birlikte değil.',
      ex: ['Although it was late, but we continued.', 'Although it was late, we continued.', 'Although it was late, however we continued.'] },
    { id: 'double-comparative', cat: 'comparative', sev: 'error', title: 'more better',
      re: /\b(more|most)\s+(better|worse|bigger|smaller|easier|harder|faster|cheaper|higher|lower|larger|stronger|older|younger|longer|shorter|richer|poorer|happier|healthier|safer|greater|quicker|slower|simpler|busier|best|worst|biggest|easiest|cheapest)\b/gi,
      fix: m => m[2],
      tr: '“better, bigger, easier” zaten karşılaştırma hâlidir. Önlerine “more/most” eklenmez.',
      ex: ['This method is more better.', 'This method is better.', 'This method is more good.'] },
    { id: 'one-of-plural', cat: 'agreement', sev: 'error', title: 'one of the + tekil isim',
      re: /\bone of (the|my|our|his|her|their|your|its)\s+((?:most|least)\s+[a-z]+|best|worst|biggest|largest|greatest|main|top|[a-z]+est)\s+([a-z]+)\b/gi,
      cond: (m, t, i) => { const n = m[3].toLowerCase(); if (/(s|ed|ing|ly|own)$/.test(n)) return false; const rest = t.slice(i + m[0].length, i + m[0].length + 40).split(/[.,;:!?]/)[0].trim().split(/\s+/).slice(0, 2); if (rest.some(w => /[a-z]{3,}s$/i.test(w) && !/(ss|ous)$/i.test(w))) return false; return !/^(people|children|men|women|staff|police|data|media|criteria|phenomena|and|or|in|of|to|that|which|who|for|with|ever|i|we|you|they|he|she|it|is|are|was|were)$/.test(n); },
      fix: m => 'one of ' + m[1] + ' ' + m[2] + ' ' + (/(ch|sh|x)$/.test(m[3]) ? m[3] + 'es' : /[^aeiou]y$/.test(m[3]) ? m[3].slice(0, -1) + 'ies' : m[3] + 's'),
      tr: '“one of the …” yapısından sonra isim her zaman çoğul olur, çünkü birçok şeyin içinden birini seçersin: one of the best students.',
      ex: ['She is one of the best student in our class.', 'She is one of the best students in our class.', 'She is one of best student in our class.'] },
    { id: 'third-dont', cat: 'agreement', sev: 'error', title: 'he/she don’t',
      re: /\b(he|she|it|this|everyone|everybody|someone|somebody|nobody|no one|my (?:brother|sister|father|mother|friend|boss|manager|teacher))\s+(don't|don’t|do not|dont)\b/gi,
      cond: (m, t, i) => !/^(why|where|what|how|when|do|did|let)$/.test(prevWord(t, i)),
      fix: m => m[1] + ' ' + (/not/i.test(m[2]) ? 'does not' : "doesn't"),
      tr: '3. tekil şahıs (he, she, it, everyone) ile olumsuz cümlede “does not / doesn’t” kullanılır.',
      ex: ["She don't like coffee.", "She doesn't like coffee.", "She doesn't likes coffee."] },
    { id: 'third-have', cat: 'agreement', sev: 'error', title: 'he/she/it have',
      re: /\b(he|she|it)\s+(have)\b/gi,
      cond: (m, t, i) => !AUX_BEFORE_SUBJECT.has(prevWord(t, i)) && !/^(to|been|got)$/.test(nextWord(t, i + m[0].length)),
      fix: m => m[1] + ' has',
      tr: 'Geniş zamanda he/she/it ile “have” fiili “has” olur: He has a car.',
      ex: ['He have a lot of experience.', 'He has a lot of experience.', 'He haves a lot of experience.'] },
    { id: 'third-base', cat: 'agreement', sev: 'error', title: 'he/she/it + yalın fiil',
      re: /\b(he|she|it|everyone|everybody|everything|nobody|someone|somebody|technology)\s+(go|want|need|like|know|think|work|live|make|say|come|take|get|study|play|believe|feel|seem|look|use|try|help|mean|become|show|cause|allow|provide|create|offer|require|depend|agree|prefer|enjoy|hope|speak|teach|write|read|run|give|change|include|contain|cost|lead)\b/gi,
      cond: (m, t, i) => { const p = prevWord(t, i); if (AUX_BEFORE_SUBJECT.has(p)) return false; if (/^(if|unless|whether|lest)$/.test(p)) return true; return true; },
      fix: m => m[1] + ' ' + thirdPerson(m[2].toLowerCase()),
      tr: 'Geniş zamanda (present simple) he/she/it öznesiyle fiil -s/-es alır: She works, it costs, he studies.',
      ex: ['She work in a bank.', 'She works in a bank.', 'She working in a bank.'] },
    { id: 'aux-past', cat: 'verb', sev: 'error', title: 'didn’t + geçmiş/çekimli fiil',
      re: /\b(didn't|didn’t|did not|didnt|doesn't|doesn’t|does not|don't|don’t|do not|can't|can’t|cannot|won't|won’t|will not|couldn't|could not|shouldn't|should not|wouldn't|would not|mustn't|must not)\s+(went|saw|came|took|made|gave|wrote|ate|bought|thought|told|found|knew|got|felt|left|did|said|goes|wants|likes|works|has|does|makes|gets|knows|needs|understood|began|brought|chose|spoke|taught|takes|helps|studies|tries|says)\b/gi,
      cond: (m) => !(/^(could|would|should|must|might)/i.test(m[1]) && /^(had)$/i.test(m[2])),
      fix: m => m[1] + ' ' + (PAST_TO_BASE[m[2].toLowerCase()] || m[2]),
      tr: 'Yardımcı fiillerden (did, does, do, can, will…) sonra ana fiil her zaman yalın hâldedir: I didn’t go, she doesn’t know, he can’t come.',
      ex: ["I didn't went to school yesterday.", "I didn't go to school yesterday.", "I didn't goes to school yesterday."] },
    { id: 'people-is', cat: 'agreement', sev: 'error', title: 'people is',
      re: /\bpeople\s+(is|was|has|does|doesn't|doesn’t|wasn't|isn't)\b/gi,
      fix: m => 'people ' + ({ is: 'are', was: 'were', has: 'have', does: 'do', "doesn't": "don't", 'doesn’t': 'don’t', "wasn't": "weren't", "isn't": "aren't" }[m[1].toLowerCase()] || m[1]),
      tr: '“people” çoğul bir isimdir; fiil de çoğul olmalıdır: People are, people have.',
      ex: ['Many people is worried about the future.', 'Many people are worried about the future.', 'Many people be worried about the future.'] },
    { id: 'there-is-plural', cat: 'agreement', sev: 'error', title: 'there is + çoğul',
      re: new RegExp("\\bthere\\s+(is|was|'s|’s)\\s+(many|several|few|" + NUM_WORDS + '|hundreds|thousands|millions)\\b', 'gi'),
      fix: m => 'there ' + (/was/i.test(m[1]) ? 'were' : 'are') + ' ' + m[2],
      tr: 'Çoğul isimlerle “there are / there were” kullanılır: There are many reasons.',
      ex: ['There is many problems in big cities.', 'There are many problems in big cities.', 'There have many problems in big cities.'] },
    { id: 'a-an-vowel', cat: 'article', sev: 'error', title: 'a + ünlü ses',
      re: /\ba\s+([aeiouAEIOU][a-zA-Z]*)\b/g,
      cond: (m) => { const w = m[1]; if (w.length > 1 && w === w.toUpperCase()) return false; return !/^(uni|use|usu|uti|ure|uro|eu|ewe|one|once|ufo|ubiq|ura|uk$|us$|ut)/i.test(w); },
      fix: m => 'an ' + m[1],
      tr: 'Ünlü SES ile başlayan kelimelerden önce “an” kullanılır: an engineer, an idea, an hour. (Kural yazılışa değil sese bakar: a university, an hour.)',
      ex: ['He is a engineer.', 'He is an engineer.', 'He is engineer.'] },
    { id: 'an-consonant', cat: 'article', sev: 'error', title: 'an + ünsüz ses',
      re: /\ban\s+([b-df-hj-np-tv-wyzB-DF-HJ-NP-TV-WYZ][a-zA-Z]*)\b/g,
      cond: (m) => { const w = m[1]; if (w.length > 1 && w === w.toUpperCase()) return false; return !/^(hour|honest|honou?r|heir|herb)/i.test(w); },
      fix: m => 'a ' + m[1],
      tr: 'Ünsüz SES ile başlayan kelimelerden önce “a” kullanılır: a company, a problem. İstisna: sessiz “h” (an hour, an honest man).',
      ex: ['It was an big problem.', 'It was a big problem.', 'It was the big problem.'] },
    { id: 'most-of-people', cat: 'article', sev: 'error', title: 'most of people',
      re: /\bmost of (people|students|children|companies|workers|employees|teenagers|countries|cities|families|parents|teachers|users|young people)\b/gi,
      fix: m => 'most ' + m[1],
      tr: 'Genel anlamda “most people” denir. “most of” kullanılacaksa ardından belirleyici gelmelidir: most of the people (in this room), most of my friends.',
      ex: ['Most of people use smartphones.', 'Most people use smartphones.', 'The most of people use smartphones.'] },
    { id: 'make-homework', cat: 'collocation', sev: 'error', title: 'make homework / make a research',
      re: /\b(make|makes|made|making)\s+((?:my|your|his|her|our|their|the)\s+)?homework\b|\b(make|makes|made|making|do|does|did|doing)\s+a\s+research\b/gi,
      fix: m => /research/i.test(m[0]) ? 'do research / conduct a study' : ({ make: 'do', makes: 'does', made: 'did', making: 'doing' }[(m[1] || 'make').toLowerCase()]) + ' ' + (m[2] || '') + 'homework',
      tr: 'Ödev “do” ile kullanılır: do homework. “research” sayılamaz: do research / conduct research (a research ✗).',
      ex: ['I make my homework every evening.', 'I do my homework every evening.', 'I take my homework every evening.'] },
    { id: 'say-me', cat: 'verb', sev: 'error', title: 'say me',
      re: /\b(say|says|said|saying)\s+(me|him|us)\b(?!\s*,)/gi,
      fix: m => ({ say: 'tell', says: 'tells', said: 'told', saying: 'telling' }[m[1].toLowerCase()]) + ' ' + m[2],
      tr: '“say” doğrudan kişi nesnesi almaz. Kişiye söylemek için “tell someone” veya “say to someone” kullan.',
      ex: ['He said me that he was busy.', 'He told me that he was busy.', 'He told to me that he was busy.'] },
    { id: 'reach-to', cat: 'preposition', sev: 'check', title: 'reach to',
      re: /\breach(es|ed|ing)?\s+to\s+(the|a|an|our|my|their|his|her|its|this|that)\s+(goal|target|aim|city|destination|level|conclusion|agreement|decision|top|people|customers)\b/gi,
      fix: m => 'reach' + (m[1] || '') + ' ' + m[2] + ' ' + m[3],
      tr: '“reach” (ulaşmak) genellikle edat almaz: reach a goal, reach the city. (Elini uzatmak anlamında “reach for” kullanılır.)',
      ex: ['We reached to our goal.', 'We reached our goal.', 'We reached at our goal.'] },
    { id: 'enter-to', cat: 'preposition', sev: 'error', title: 'enter to',
      re: /\b(enter|enters|entered|entering)\s+to\b/gi, fix: m => m[1],
      tr: '“enter” (bir yere girmek) edat almaz: enter the room, enter the building.',
      ex: ['She entered to the room quietly.', 'She entered the room quietly.', 'She entered at the room quietly.'] },
    { id: 'contact-with', cat: 'preposition', sev: 'check', title: 'contact with (fiil)',
      re: /\b(contact|contacts|contacted|contacting)\s+with\b/gi,
      cond: (m, t, i) => !/^(in|into|close|direct|regular|any|no|of|have|has|had|eye|physical|keep|stay|made|make|frequent|personal|constant|daily)$/.test(prevWord(t, i)),
      fix: m => m[1],
      tr: '“contact” fiil olarak edat almaz: contact the manager. İsim olarak “be in contact with” doğrudur.',
      ex: ['Please contact with our office.', 'Please contact our office.', 'Please contact to our office.'] },
    { id: 'interested-in', cat: 'preposition', sev: 'error', title: 'interested about/on',
      re: /\binterested\s+(about|on|with|for|at|of)\b/gi, fix: () => 'interested in',
      tr: '“interested” her zaman “in” ile kullanılır: I am interested in engineering.',
      ex: ['I am interested about robotics.', 'I am interested in robotics.', 'I am interesting in robotics.'] },
    { id: 'good-at', cat: 'preposition', sev: 'check', title: 'good in (beceri)',
      re: /\b(good|bad|better|best|great|excellent|terrible)\s+in\s+(english|math|maths|mathematics|sports?|football|languages|writing|speaking|drawing|cooking|programming|coding|physics|chemistry)\b/gi,
      fix: m => m[1] + ' at ' + m[2],
      tr: 'Bir beceride iyi olmak “good at” ile ifade edilir: She is good at maths. (“good in” bazı bağlamlarda kullanılsa da “at” standarttır.)',
      ex: ['He is very good in maths.', 'He is very good at maths.', 'He is very good on maths.'] },
    { id: 'arrive-to', cat: 'preposition', sev: 'error', title: 'arrive to',
      re: /\b(arrive|arrives|arrived|arriving)\s+to\b/gi, fix: m => m[1] + ' at / in',
      tr: '“arrive” fiili “to” almaz: arrive at (bina, nokta: at the airport) / arrive in (şehir, ülke: in London).',
      ex: ['We arrived to the airport at six.', 'We arrived at the airport at six.', 'We arrived the airport at six.'] },
    { id: 'responsible-for', cat: 'preposition', sev: 'error', title: 'responsible from / afraid from',
      re: /\bresponsible\s+(from|of)\b|\bafraid\s+from\b/gi,
      fix: m => /afraid/i.test(m[0]) ? 'afraid of' : 'responsible for',
      tr: 'Doğru kalıplar: responsible for (-den sorumlu), afraid of (-den korkmak). Türkçedeki “-den” eki doğrudan “from” ile çevrilmez.',
      ex: ['She is responsible from quality control.', 'She is responsible for quality control.', 'She is responsible to quality control.'] },
    { id: 'since-duration', cat: 'tense', sev: 'error', title: 'since + süre',
      re: new RegExp('\\bsince\\s+((?:\\d+|' + NUM_WORDS + '|many|several|a few)\\s+(?:years|months|weeks|days|hours|minutes)|a long time)\\b', 'gi'),
      fix: m => 'for ' + m[1],
      tr: '“since” bir başlangıç noktası (since 2020, since Monday), “for” bir süre (for three years) ile kullanılır.',
      ex: ['I have lived here since five years.', 'I have lived here for five years.', 'I have lived here during five years.'] },
    { id: 'continuous-since', cat: 'tense', sev: 'check', title: 'am/is … -ing … since',
      re: /\b(I am|I'm|I’m|we are|we're|he is|she is|they are|they're)\s+([a-z]+ing)\b[^.!?]{0,40}?\b(since|for \d+|for (?:two|three|four|five|ten|many|several) (?:years|months))\b/gi,
      fix: m => 'present perfect (have/has been ' + m[2] + ')',
      tr: 'Geçmişte başlayıp hâlâ devam eden durumlar için İngilizcede present perfect (continuous) kullanılır: I have been working here since 2022.',
      ex: ['I am working here since 2022.', 'I have been working here since 2022.', 'I work here since 2022.'] },
    { id: 'past-time-present', cat: 'tense', sev: 'check', title: 'Geçmiş zaman ifadesi + şimdiki zaman fiili',
      re: /\b(yesterday|last (?:week|month|year|night|summer|winter|weekend)|\d+ (?:years|days|months|weeks) ago|in (?:19|20)\d\d)\b[^.!?]*?\b(I|we|they|he|she)\s+(go|come|see|have|am|is|are|do|make|take|get|buy|meet|visit|work|study|live|want|start|decide|feel)\b/gi,
      cond: m => !/\b(now|today|currently|these days|since|still|every|usually|always|have|has)\b/i.test(m[0]) && !/^in (19|20)/i.test(m[1]),
      fix: m => m[2] + ' + geçmiş zaman (past simple)',
      tr: 'Cümlede geçmişe ait bir zaman ifadesi (yesterday, last year, ago) varsa fiil de genellikle geçmiş zamanda olmalıdır: Yesterday I went…',
      ex: ['Yesterday I go to the library.', 'Yesterday I went to the library.', 'Yesterday I have gone to the library.'] },
    { id: 'if-will', cat: 'tense', sev: 'check', title: 'if + will',
      re: /\bif\s+(I|you|we|they|he|she|it|people|companies|governments|students|the [a-z]+)\s+will\b/gi,
      fix: m => 'if ' + m[1] + ' + present simple',
      tr: 'Koşul cümlelerinde “if” yan cümlesinde gelecek anlamı için “will” değil present simple kullanılır: If it rains, we will stay home. (İstisna: kibar rica “if you will…”.)',
      ex: ['If it will rain, we will stay at home.', 'If it rains, we will stay at home.', 'If it rained, we will stay at home.'] },
    { id: 'if-would-have', cat: 'tense', sev: 'error', title: 'if … would have',
      re: /\bif\s+([a-z]+)\s+would have\b/gi, fix: m => 'if ' + m[1] + ' had + V3',
      tr: 'Third conditional: If + had + V3, would have + V3. “if” tarafında “would have” kullanılmaz.',
      ex: ['If I would have known, I would have helped.', 'If I had known, I would have helped.', 'If I knew, I would have helped.'] },
    { id: 'modal-to', cat: 'modal', sev: 'error', title: 'modal + to',
      re: /\b(can|could|must|should|might|may|will|would|cannot|can't|can’t|shouldn't|mustn't|wouldn't|couldn't|won't)\s+to\s+([a-z]+)/gi,
      cond: (m, t, i) => !/^(the|a|free|his|her|their|my|our|your|strong|political|good|own|in)$/.test(prevWord(t, i)) && !/^(the|a|an|my|your|his|her|our|their|this|that|me|him|us|them)$/i.test(m[2]),
      fix: m => m[1] + ' ' + m[2],
      tr: 'Modal fiillerden (can, must, should, will…) sonra “to” gelmez; fiil yalın kullanılır: You must finish (must to finish ✗). (İstisna: ought to, have to.)',
      ex: ['Students must to wear a uniform.', 'Students must wear a uniform.', 'Students must wearing a uniform.'] },
    { id: 'modal-inflected', cat: 'modal', sev: 'error', title: 'modal + çekimli fiil',
      re: /\b(can|could|must|should|might|may|will|would|cannot|can't|can’t|shouldn't|mustn't|wouldn't|couldn't|won't)\s+(not\s+)?([a-z]+)\b/gi,
      cond: (m, t, i) => { if (/^(the|free|his|her|a|strong|political|good|in|own|their|my|our)$/.test(prevWord(t, i))) return false; const w = m[3].toLowerCase(); return !!inflectedBase(w); },
      fix: m => m[1] + ' ' + (m[2] || '') + inflectedBase(m[3].toLowerCase()),
      tr: 'Modal fiillerden sonra ana fiil yalın hâlde olmalıdır; -s, -ed veya -ing almaz: She can speak, they will go.',
      ex: ['He can speaks three languages.', 'He can speak three languages.', 'He can to speak three languages.'] },
    { id: 'gerund-after', cat: 'gerund', sev: 'error', title: 'enjoy/avoid + to',
      re: /\b(enjoy|enjoys|enjoyed|enjoying|avoid|avoids|avoided|avoiding|finish|finishes|finished|consider|considers|considering|considered|suggest|suggests|suggested|mind|minds|practise|practises|practice|practices|deny|denied|imagine|imagined|miss|missed|keep|keeps|kept)\s+to\s+([a-z]+)\b/gi,
      cond: m => { const n = m[2].toLowerCase(); if (!COMMON_VERBS.has(n)) return false; if (/^consider/i.test(m[1]) && n === 'be') return false; return !DETERMINERS.has(n); },
      fix: m => m[1] + ' ' + toIng(m[2].toLowerCase()),
      tr: 'Bazı fiillerden sonra -ing (gerund) gelir: enjoy, avoid, finish, consider, suggest, mind, keep, practise. Örnek: I enjoy reading.',
      ex: ['I enjoy to read in English.', 'I enjoy reading in English.', 'I enjoy read in English.'] },
    { id: 'infinitive-after', cat: 'gerund', sev: 'error', title: 'decide/want + -ing',
      re: /\b(decide|decides|decided|deciding|refuse|refuses|refused|promise|promised|promises|hope|hopes|hoped|want|wants|wanted|plan|plans|planned|agree|agrees|agreed|afford|manage|managed|would like|expect|expects|expected|wish|wished|seem|seems|seemed|intend|intends|intended)\s+(going|doing|making|working|studying|learning|getting|taking|buying|living|travelling|traveling|writing|visiting|finding|starting|becoming|helping|reading|playing|moving|leaving|meeting|seeing|spending|changing|improving|reducing|using)\b/gi,
      fix: m => m[1] + ' to ' + (PAST_TO_BASE[m[2].toLowerCase()] || m[2].toLowerCase().replace(/ing$/, '').replace(/(travell|travel)$/, 'travel').replace(/^(writ|becom|mov|leav|chang|improv|reduc|us|tak|mak|liv)$/, '$1e').replace(/^(gett|runn|stopp)$/, s => s.slice(0, -1)).replace(/^(see)$/, 'see')),
      tr: 'Bazı fiillerden sonra “to + yalın fiil” (infinitive) gelir: decide, want, plan, hope, agree, refuse, promise, afford, manage. Örnek: We decided to leave.',
      ex: ['We decided going by train.', 'We decided to go by train.', 'We decided go by train.'] },
    { id: 'look-forward', cat: 'gerund', sev: 'error', title: 'look forward to + yalın fiil',
      re: /\b(look|looks|looked|looking)\s+forward\s+to\s+(meet|hear|see|work|receive|start|discuss|talk|join|visit|speak|get|welcome|attend|cooperate|collaborate)\b/gi,
      fix: m => m[1] + ' forward to ' + toIng(m[2].toLowerCase()),
      tr: '“look forward to” kalıbındaki “to” bir edattır; ardından -ing gelir: I look forward to hearing from you.',
      ex: ['I look forward to hear from you.', 'I look forward to hearing from you.', 'I look forward hearing from you.'] },
    { id: 'lets', cat: 'spelling', sev: 'error', title: 'lets → let’s',
      re: /\blets\s+(go|start|begin|discuss|talk|see|meet|try|look|move|have|get|make|do|celebrate)\b/gi,
      cond: (m, t, i) => !/^(it|this|that|which|he|she|who|app|system|software)$/.test(prevWord(t, i)),
      fix: m => "let's " + m[1],
      tr: 'Öneri bildiren “hadi … yapalım” kalıbı “let’s” (let us) şeklinde kesme işaretiyle yazılır.',
      ex: ['Lets start the meeting.', "Let's start the meeting.", 'Let start the meeting.'] },
    { id: 'its-its', cat: 'spelling', sev: 'error', title: 'its / it’s',
      re: /\bits\s+(a|an|the|not|been|going|getting|becoming|really|quite|so|too|clear that|obvious that|important to|necessary to|possible to|difficult to|easy to|hard to)\b/gi,
      fix: m => "it's " + m[1],
      tr: '“its” sahiplik bildirir (its colour = onun rengi). “it is / it has” kısaltması kesme işaretiyle yazılır: it’s. Resmî yazıda “it is” tercih edilir.',
      ex: ['Its a very good idea.', "It's a very good idea.", "Its' a very good idea."] },
    { id: 'your-their', cat: 'spelling', sev: 'error', title: 'your welcome / their is',
      re: /\byour welcome\b|\btheir\s+(is|are|was|were)\b/gi,
      fix: m => /welcome/i.test(m[0]) ? "you're welcome" : 'there ' + m[1],
      tr: '“your” = senin, “you’re” = you are. “their” = onların, “there” = orada / “there is/are” yapısı.',
      ex: ['Their are many reasons for this.', 'There are many reasons for this.', "They're are many reasons for this."] },
    { id: 'could-of', cat: 'spelling', sev: 'error', title: 'could of',
      re: /\b(could|should|would|must|might)\s+of\b/gi, fix: m => m[1] + ' have',
      tr: '“could’ve” telaffuzu “could of” gibi duyulsa da doğru yazım “could have / should have”dir.',
      ex: ['We should of left earlier.', 'We should have left earlier.', 'We should had left earlier.'] },
    { id: 'alot', cat: 'spelling', sev: 'error', title: 'alot',
      re: /\balot\b/gi, fix: () => 'a lot',
      tr: '“a lot” iki ayrı kelimedir.',
      ex: ['I learned alot this year.', 'I learned a lot this year.', 'I learned allot this year.'] },
    { id: 'everyday', cat: 'spelling', sev: 'check', title: 'everyday / every day',
      re: /\beveryday\b(?=\s*(?:[.,!?;]|$)|\s+(?:and|but|so|because|in|at|for|to|with|before|after|from|until|when|if|or)\b)/gi,
      fix: () => 'every day',
      tr: '“everyday” sıfattır (everyday life = günlük hayat). “Her gün” anlamındaki zarf iki kelimedir: I study every day.',
      ex: ['I practise English everyday.', 'I practise English every day.', 'I practise English every days.'] },
    { id: 'in-nowadays', cat: 'expression', sev: 'error', title: 'in nowadays',
      re: /\bin nowadays\b/gi, fix: () => 'nowadays',
      tr: '“nowadays” tek başına zarftır, “in” almaz. Akademik yazıda “today / in recent years” daha uygundur.',
      ex: ['In nowadays, people work online.', 'Nowadays, people work online.', 'At nowadays, people work online.'] },
    { id: 'make-sport', cat: 'collocation', sev: 'error', title: 'make sport',
      re: /\b(make|makes|made|making)\s+(sport|sports)(?=\s*(?:[.,!?;]|$|\s(?:every|regularly|together|in|at|on|and|with|three|twice|often|after|before)\b))/gi,
      fix: m => ({ make: 'do', makes: 'does', made: 'did', making: 'doing' }[m[1].toLowerCase()]) + ' ' + m[2],
      tr: 'Spor “do” veya “play” ile kullanılır: do sport, do exercise, play football.',
      ex: ['I make sport three times a week.', 'I do sport three times a week.', 'I play sport three times a week to.'] },
    { id: 'open-light', cat: 'expression', sev: 'error', title: 'open/close the light',
      re: /\b(open|opens|opened|opening|close|closes|closed|closing)\s+the\s+(light|lights|tv|television|radio)\b/gi,
      fix: m => (/^o/i.test(m[1]) ? 'turn on' : 'turn off') + ' the ' + m[2],
      tr: 'Türkçedeki “ışığı/televizyonu açmak” İngilizcede “turn on / switch on”, kapatmak “turn off / switch off” ile söylenir.',
      ex: ['Can you open the light, please?', 'Can you turn on the light, please?', 'Can you make on the light, please?'] },
    { id: 'make-photo', cat: 'collocation', sev: 'error', title: 'make a photo',
      re: /\b(make|makes|made|making)\s+(a lot of\s+|lots of\s+|a\s+|some\s+|many\s+)?(photo|photos|photograph|photographs)\b/gi,
      fix: m => ({ make: 'take', makes: 'takes', made: 'took', making: 'taking' }[m[1].toLowerCase()]) + ' ' + (m[2] || '') + m[3],
      tr: 'Fotoğraf çekmek “take a photo” ile ifade edilir.',
      ex: ['We made a lot of photos on holiday.', 'We took a lot of photos on holiday.', 'We did a lot of photos on holiday.'] },
    { id: 'bored-boring', cat: 'expression', sev: 'check', title: 'I am boring / bored',
      re: /\b(I am|I'm|I’m|I was|I feel|I felt|we are|we're|we were|we feel|we felt)\s+((?:very|so|really|quite|a bit|extremely)\s+)?(boring|interesting|exciting|tiring|confusing|disappointing|embarrassing|frightening|annoying|surprising|worrying|satisfying)\b/gi,
      fix: m => m[1] + ' ' + (m[2] || '') + m[3].replace(/ing$/, 'ed').replace(/tired$/, 'tired').replace(/satisfyed$/, 'satisfied').replace(/worryed$/, 'worried'),
      tr: '-ed sıfatları kişinin hissini (I am bored = sıkıldım), -ing sıfatları bir şeyin etkisini (the film is boring = film sıkıcı) anlatır. Kendini sıkıcı olarak tanımlamıyorsan -ed kullan.',
      ex: ['I am very boring in this lesson.', 'I am very bored in this lesson.', 'I am very bore in this lesson.'] },
    { id: 'every-plural', cat: 'agreement', sev: 'check', title: 'every/each + çoğul',
      re: /\b(every|each)\s+([a-z]{3,}s)\b/gi,
      cond: m => { const w = m[2].toLowerCase(); return !/(ss|us|is|ics|ous|news|series|species|means|lens|ves)$/.test(w) && !/^(has|was|does|goes|seems|makes|takes|gives|needs|wants|says|knows|works|uses|plays|helps|comes|becomes|includes|contains|requires|offers|provides|brings|leads|means|times|days|bus|gas|plus|thus)$/.test(w); },
      fix: m => m[1] + ' ' + m[2].replace(/ies$/, 'y').replace(/s$/, ''),
      tr: '“every” ve “each” sonrasında tekil isim gelir: every student, each day.',
      ex: ['Every students has a laptop.', 'Every student has a laptop.', 'Every student have a laptop.'] },
    { id: 'much-plural', cat: 'countable', sev: 'error', title: 'much + çoğul isim',
      re: /\b(much)\s+(people|students|cars|problems|things|books|friends|jobs|countries|opportunities|benefits|advantages|disadvantages|ideas|questions|mistakes|reasons|ways|times|children|workers|employees|companies|factories|products|hours|days|years|cities)\b/gi,
      cond: (m, t, i) => !/^(how|so|too|very|as)$/.test(prevWord(t, i)) || true,
      fix: m => 'many ' + m[2],
      tr: '“much” sayılamayan isimlerle (much time, much money), “many” sayılabilen çoğul isimlerle (many people, many problems) kullanılır.',
      ex: ['There are much problems in this city.', 'There are many problems in this city.', 'There are a much problems in this city.'] },
    { id: 'many-uncount', cat: 'countable', sev: 'error', title: 'many + sayılamayan isim',
      re: /\bmany\s+(information|advice|money|homework|research|equipment|furniture|knowledge|traffic|pollution|progress|evidence|luggage|feedback|software|stress)\b/gi,
      fix: m => 'much / a lot of ' + m[1],
      tr: 'Sayılamayan isimlerle “many” değil “much” veya “a lot of” kullanılır: a lot of information, much money.',
      ex: ['We need many information.', 'We need a lot of information.', 'We need many informations.'] },
    { id: 'a-uncount', cat: 'countable', sev: 'error', title: 'a/an + sayılamayan isim',
      re: /\b(a|an)\s+(information|advice|equipment|furniture|knowledge|homework|research|evidence|luggage|feedback|software|progress|news|accommodation)\b/gi,
      cond: (m, t, i) => { const after = t.slice(i + m[0].length, i + m[0].length + 20); if (/^\s*([.,;:!?]|$)/.test(after)) return true; const n = nextWord(t, i + m[0].length); if (/knowledge/i.test(m[2]) && n === 'of') return false; return /^(about|on|for|from|to|in|that|which|and|but|is|was|are|were|will|can|could|has|had|with|at|by|or)$/.test(n); },
      fix: m => (/advice|information|news|evidence|feedback|equipment|furniture|luggage/i.test(m[2]) ? 'a piece of ' : 'some ') + m[2],
      tr: 'Sayılamayan isimler “a/an” almaz. “some information, a piece of advice, some research” şeklinde kullan.',
      ex: ['Can you give me an advice?', 'Can you give me some advice?', 'Can you give me advices?'] },
    { id: 'more-good', cat: 'comparative', sev: 'check', title: 'more good / most good',
      re: /\b(more|most)\s+(good|bad)\b/gi,
      cond: (m, t, i) => !/^\s*than\s+harm/i.test(t.slice(i + m[0].length, i + m[0].length + 12)),
      fix: m => ({ 'more good': 'better', 'more bad': 'worse', 'most good': 'best', 'most bad': 'worst' }[(m[1] + ' ' + m[2]).toLowerCase()]),
      tr: '“good” ve “bad” düzensiz sıfatlardır: good → better → best, bad → worse → worst. (İstisna: “do more good than harm” kalıbı.)',
      ex: ['This plan is more good than the old one.', 'This plan is better than the old one.', 'This plan is more better than the old one.'] },
    { id: 'as-than', cat: 'comparative', sev: 'error', title: 'as … than',
      re: /\bas\s+([a-z]+)\s+than\b/gi,
      cond: m => !/^(more|less|fewer|much|many|other|better|worse|higher|lower|larger|smaller|greater|longer|older|younger|earlier|later|faster|rather|bigger|easier|harder|cheaper|stronger|well)$/i.test(m[1]) && !/er$/i.test(m[1]),
      fix: m => 'as ' + m[1] + ' as',
      tr: 'Eşitlik karşılaştırması “as … as” ile kurulur: as cheap as. Üstünlük için “-er than / more … than” kullanılır.',
      ex: ['It is as expensive than a new car.', 'It is as expensive as a new car.', 'It is so expensive than a new car.'] },
    { id: 'like-very-much', cat: 'wordorder', sev: 'error', title: 'like very much + nesne',
      re: /\b(like|likes|love|loves|enjoy|enjoys|liked|loved|enjoyed)\s+very much\s+([a-z]+)/gi,
      cond: m => !/^(and|but|because|so|when|if|that|to|the|indeed|in|for)$/i.test(m[2]) || /^the$/i.test(m[2]),
      fix: m => m[1] + ' ' + m[2] + ' … very much',
      tr: 'İngilizcede nesne fiilden hemen sonra gelir; “very much” en sona konur: I like football very much.',
      ex: ['I like very much football.', 'I like football very much.', 'I very much football like.'] },
    { id: 'adverb-order', cat: 'wordorder', sev: 'check', title: 'Sıklık zarfı sırası',
      re: /\b(I|we|they|you)\s+(go|come|work|study|eat|play|read|write|watch|drink|use|visit|get up|wake up)\s+(always|usually|often|never|sometimes|rarely|seldom)\b/gi,
      fix: m => m[1] + ' ' + m[3] + ' ' + m[2],
      tr: 'Sıklık zarfları (always, usually, often, never) genellikle ana fiilden önce gelir: I usually work from home.',
      ex: ['I go always to the gym on Mondays.', 'I always go to the gym on Mondays.', 'Always I go to the gym on Mondays.'] },
    { id: 'embedded-question', cat: 'wordorder', sev: 'check', title: 'Dolaylı soru sırası',
      re: /\b(know|knows|knew|wonder|wondered|wondering|tell me|asked|ask|understand|explain|remember|sure)\s+(where|what|when|why|how)\s+(is|are|was|were|do|does|did|can|will)\s+(the|my|your|his|her|our|their|this|that|it|he|she|they|we|you|I)\b/gi,
      fix: m => m[1] + ' ' + m[2] + ' ' + m[4] + ' … ' + m[3],
      tr: 'Dolaylı sorularda (I don’t know…, Can you tell me…) soru düzeni kullanılmaz; özne fiilden önce gelir: Can you tell me where the office is?',
      ex: ["I don't know where is the office.", "I don't know where the office is.", "I don't know where does the office is."] },
    { id: 'double-negative', cat: 'sentence', sev: 'error', title: 'Çift olumsuz',
      re: /\b(don't|don’t|doesn't|didn't|can't|can’t|won't|isn't|aren't|wasn't|weren't|never|do not|does not|did not|cannot|will not)\s+([a-z]+\s+)?(nothing|nobody|nowhere|no one)\b/gi,
      fix: m => m[1] + ' ' + (m[2] || '') + ({ nothing: 'anything', nobody: 'anybody', nowhere: 'anywhere', 'no one': 'anyone' }[m[3].toLowerCase()]),
      tr: 'Standart İngilizcede bir cümlede tek olumsuzluk kullanılır: I don’t know anything / I know nothing. (Türkçedeki “hiçbir şey bilmiyorum” yapısı çift olumsuz olarak çevrilmez.)',
      ex: ["I don't know nothing about it.", "I don't know anything about it.", "I not know anything about it."] },
    { id: 'make-to', cat: 'gerund', sev: 'error', title: 'make/let someone to do',
      re: /\b(make|makes|made|let|lets)\s+(me|you|him|her|us|them|people|students|employees|workers|children|customers)\s+to\s+([a-z]+)/gi,
      cond: m => COMMON_VERBS.has(m[3].toLowerCase()) || /^(feel|think|believe|understand|wait|stay|cry|laugh|lose|want|realise|realize|wonder)$/i.test(m[3]),
      fix: m => m[1] + ' ' + m[2] + ' ' + m[3],
      tr: '“make” ve “let” fiillerinden sonra nesne + yalın fiil gelir (to yok): It makes me feel happy. Let me know.',
      ex: ['This music makes me to feel relaxed.', 'This music makes me feel relaxed.', 'This music makes me feeling relaxed.'] },
    { id: 'suggest-to', cat: 'gerund', sev: 'error', title: 'suggest someone to',
      re: /\b(suggest|suggests|suggested|suggesting)\s+(me|him|her|us|them|you)\s+to\s+[a-z]+/gi,
      fix: m => m[1] + ' that ' + m[2].replace(/^me$/i, 'I').replace(/^him$/i, 'he').replace(/^her$/i, 'she').replace(/^us$/i, 'we').replace(/^them$/i, 'they') + ' (should) …',
      tr: '“suggest” fiili “suggest someone to do” kalıbıyla kullanılmaz. Doğru yapılar: suggest that someone (should) do / suggest doing.',
      ex: ['The teacher suggested me to read more.', 'The teacher suggested that I read more.', 'The teacher suggested me reading more.'] },
    { id: 'other-hand', cat: 'expression', sev: 'error', title: 'in the other hand',
      re: /\b(in|at|from) the other hand\b/gi, fix: () => 'on the other hand',
      tr: 'Doğru kalıp “on the other hand”dir (öte yandan).',
      ex: ['In the other hand, cities are expensive.', 'On the other hand, cities are expensive.', 'At the other hand, cities are expensive.'] },
    { id: 'news-is', cat: 'agreement', sev: 'error', title: 'news are',
      re: /\b(the\s+)?news\s+(are|were|have)\b/gi, fix: m => (m[1] || '') + 'news ' + ({ are: 'is', were: 'was', have: 'has' }[m[2].toLowerCase()]),
      tr: '“news” -s ile bitse de tekil ve sayılamaz bir isimdir: The news is good.',
      ex: ['The news are very surprising.', 'The news is very surprising.', 'The new is very surprising.'] },
    { id: 'everyone-are', cat: 'agreement', sev: 'error', title: 'everyone are',
      re: /\b(everyone|everybody|someone|somebody|nobody|no one|anyone|anybody)\s+(are|were|have|want|need|know|think|like)\b/gi,
      cond: (m, t, i) => !AUX_BEFORE_SUBJECT.has(prevWord(t, i)) && !/^(if|whether)$/.test(prevWord(t, i)),
      fix: m => m[1] + ' ' + ({ are: 'is', were: 'was', have: 'has' }[m[2].toLowerCase()] || thirdPerson(m[2].toLowerCase())),
      tr: '“everyone, somebody, nobody” gibi zamirler anlam olarak çok kişiyi kapsasa da dil bilgisi açısından tekildir: Everyone is, nobody knows.',
      ex: ['Everyone are welcome.', 'Everyone is welcome.', 'Everyone be welcome.'] },
    { id: 'opinion-redundancy', cat: 'register', sev: 'style', title: 'In my opinion, I think',
      re: /\bin my (opinion|view),?\s+I\s+(think|believe)\b/gi, fix: m => 'In my ' + m[1] + ', … / I ' + m[2] + ' …',
      tr: '“In my opinion” ve “I think” aynı anlamı taşır; ikisini birlikte kullanmak gereksiz tekrardır. Birini seç.',
      ex: ['In my opinion, I think it is useful.', 'In my opinion, it is useful.', 'According to me, I think it is useful.'] },
    { id: 'can-able', cat: 'modal', sev: 'error', title: 'can able to',
      re: /\b(can|could|will)\s+able\s+to\b/gi, fix: m => (/will/i.test(m[1]) ? 'will be able to' : m[1]),
      tr: '“can” zaten “yapabilmek” anlamındadır. Ya “can + fiil” ya da “be able to + fiil” kullan: I can swim / I will be able to swim.',
      ex: ['I can able to finish it today.', 'I can finish it today.', 'I can to finish it today.'] },
    { id: 'succeed-to', cat: 'gerund', sev: 'error', title: 'succeed to',
      re: /\b(succeed|succeeds|succeeded)\s+to\s+([a-z]+)/gi, cond: m => !/^(the|a|his|her|their)$/i.test(m[2]),
      fix: m => m[1] + ' in ' + toIng(m[2].toLowerCase()),
      tr: '“succeed” fiili “in + -ing” ile kullanılır: She succeeded in passing the exam. (Alternatif: manage to pass.)',
      ex: ['He succeeded to finish the project.', 'He succeeded in finishing the project.', 'He succeeded finish the project.'] },
    { id: 'return-back', cat: 'register', sev: 'style', title: 'return back / repeat again',
      re: /\b(return|returns|returned|returning)\s+back\b|\b(repeat|repeats|repeated)\s+again\b/gi,
      fix: m => (m[1] || m[2]),
      tr: '“return” zaten “geri dönmek”, “repeat” zaten “tekrarlamak” demektir. “back/again” eklemek gereksiz tekrardır (redundancy).',
      ex: ['He returned back to Turkey.', 'He returned to Turkey.', 'He returned again back to Turkey.'] },
    { id: 'because-of-clause', cat: 'sentence', sev: 'error', title: 'because of + cümle',
      re: /\bbecause of\s+(I|he|she|we|they|it is|it was|there is|there are|there was|people are|it has)\b/gi,
      fix: () => 'because',
      tr: '“because of” ardından isim/isim öbeği gelir (because of the rain). Özne + fiil (cümle) gelecekse “because” kullan.',
      ex: ['We stayed home because of it was raining.', 'We stayed home because it was raining.', 'We stayed home due it was raining.'] },
    { id: 'despite-clause', cat: 'sentence', sev: 'error', title: 'despite + cümle',
      re: /\b(despite|in spite of)\s+(I|he|she|we|they|there|it|this|people|the [a-z]+)\s+(am|is|are|was|were|have|has|had|can|could|will|do|does|did)\b/gi,
      fix: m => 'although ' + m[2] + ' ' + m[3] + ' / despite + isim',
      tr: '“despite / in spite of” ardından isim veya -ing gelir (despite the cost). Tam bir cümle (özne + fiil) gelecekse “although / even though” kullan.',
      ex: ['Despite it was expensive, we bought it.', 'Although it was expensive, we bought it.', 'Despite of it was expensive, we bought it.'] },
    { id: 'spend-for', cat: 'preposition', sev: 'error', title: 'spend money/time for',
      re: /\b(spend|spends|spent|spending)\s+((?:a lot of|so much|too much|much|more|less|their|his|her|my|our|your|the|a|some|enough|most of their|most of my)\s+)?(money|time)\s+for\b/gi,
      fix: m => m[1] + ' ' + (m[2] || '') + m[3] + (/money/i.test(m[3]) ? ' on' : ' on / + -ing'),
      tr: 'Para veya zaman harcamak “spend … on something” ya da “spend time doing something” ile ifade edilir.',
      ex: ['People spend a lot of money for clothes.', 'People spend a lot of money on clothes.', 'People spend a lot of money to clothes.'] },
    { id: 'for-to', cat: 'gerund', sev: 'error', title: 'for to + fiil',
      re: /\bfor to\s+([a-z]+)/gi, fix: m => 'to ' + m[1],
      tr: 'Amaç bildirirken “for to” kullanılmaz; yalnızca “to + fiil” yeterlidir: I came here to study.',
      ex: ['I went to London for to learn English.', 'I went to London to learn English.', 'I went to London for learn English.'] },
    { id: 'people-who-has', cat: 'agreement', sev: 'error', title: 'people who has',
      re: /\bpeople\s+who\s+(has|is|was|does|doesn't|wants|needs|lives|works)\b/gi,
      fix: m => 'people who ' + ({ has: 'have', is: 'are', was: 'were', does: 'do', "doesn't": "don't" }[m[1].toLowerCase()] || m[1].replace(/s$/, '')),
      tr: '“who” öncesindeki isim çoğulsa (people) ilgi cümlesindeki fiil de çoğul olmalıdır: people who have.',
      ex: ['People who has a job are lucky.', 'People who have a job are lucky.', 'People which have a job are lucky.'] },
    { id: 'plural-subject-verb-s', cat: 'agreement', sev: 'error', title: 'çoğul özne + fiil-s',
      re: /\b(people|children|men|women|they|we|students|parents|workers|employees|many people|most people|some people)\s+(also\s+|often\s+|usually\s+|always\s+|sometimes\s+|never\s+)?([a-z]+s)\b/gi,
      cond: (m, t, i) => {
        const w = m[3].toLowerCase();
        if (/ss$|us$|is$/.test(w)) return false;
        const base = /ies$/.test(w) && COMMON_VERBS.has(w.slice(0, -3) + 'y') ? w.slice(0, -3) + 'y' : /es$/.test(w) && COMMON_VERBS.has(w.slice(0, -2)) ? w.slice(0, -2) : COMMON_VERBS.has(w.slice(0, -1)) ? w.slice(0, -1) : null;
        if (!base && !/^(has|does|is|was)$/.test(w)) return false;
        const back = t.slice(Math.max(0, i - 40), i).toLowerCase();
        const quant = /(a lot of|lots of|most of|many of|some of|all of|a number of|plenty of|majority of|millions of|thousands of)\s+(the\s+)?$/.test(back);
        if (!quant && /\b(of|for|to|with|about|among|between|than|like|from|by|on|at|in)\s+(\w+\s+){0,2}$/.test(back)) return false;
        return !/['’]$/.test(t.slice(i, i + m[1].length + 1));
      },
      fix: m => { const w = m[3].toLowerCase(); const base = { has: 'have', does: 'do', is: 'are', was: 'were' }[w] || (/ies$/.test(w) && COMMON_VERBS.has(w.slice(0, -3) + 'y') ? w.slice(0, -3) + 'y' : /es$/.test(w) && COMMON_VERBS.has(w.slice(0, -2)) ? w.slice(0, -2) : w.slice(0, -1)); return m[1] + ' ' + (m[2] || '') + base; },
      tr: 'Çoğul öznelerle (people, children, they, students…) geniş zamanda fiil -s almaz: People use, children play, they work.',
      ex: ['A lot of people uses smartphones every day.', 'A lot of people use smartphones every day.', 'A lot of people using smartphones every day.'] },
    { id: 'there-is-some-plural', cat: 'agreement', sev: 'error', title: 'there is some/a lot of + çoğul',
      re: /\bthere\s+(is|was|'s|’s)\s+(some|a lot of|lots of|plenty of|so many|too many|a few|various|different)\s+([a-z]+)\b/gi,
      cond: (m) => { const w = m[3].toLowerCase(); return (/s$/.test(w) && !/(ss|us|is|news|physics|economics|mathematics)$/.test(w)) || /^(people|children|men|women)$/.test(w); },
      fix: m => 'there ' + (/was/i.test(m[1]) ? 'were' : 'are') + ' ' + m[2] + ' ' + m[3],
      tr: 'Çoğul isimlerle “there are / there were” kullanılır: There are some problems. (Sayılamayan isimlerle “there is some water” doğrudur.)',
      ex: ['There is some problems in our city.', 'There are some problems in our city.', 'There be some problems in our city.'] },
    { id: 'more-short-adj', cat: 'comparative', sev: 'error', title: 'more + kısa sıfat',
      re: /\b(more|most)\s+(easy|happy|big|cheap|fast|small|large|old|young|long|short|hard|high|low|strong|weak|busy|early|late|rich|poor|safe|clean|hot|cold|nice|quick|slow|tall|heavy|close|great|new|easier|bigger|cheaper|faster|better|worse|happier|smaller|larger)\b/gi,
      cond: (m, t, i) => { const after = t.slice(i + m[0].length, i + m[0].length + 14); return /^\s*(than\b|[.,;:!?]|and\b|for\b|to\b|because\b|when\b|if\b|now\b|today\b|nowadays\b|$)/i.test(after) || /^(easier|bigger|cheaper|faster|better|worse|happier|smaller|larger)$/i.test(m[2]); },
      fix: m => { const a = m[2].toLowerCase(), most = /most/i.test(m[1]); if (/(er)$/.test(a) && /^(easier|bigger|cheaper|faster|better|worse|happier|smaller|larger)$/.test(a)) return most ? 'the most ' + a.replace(/er$/, '') : a; const irr = { easy: ['easier', 'easiest'], happy: ['happier', 'happiest'], busy: ['busier', 'busiest'], early: ['earlier', 'earliest'], heavy: ['heavier', 'heaviest'], big: ['bigger', 'biggest'], hot: ['hotter', 'hottest'], large: ['larger', 'largest'], safe: ['safer', 'safest'], nice: ['nicer', 'nicest'], late: ['later', 'latest'], close: ['closer', 'closest'] }; const f = irr[a] || [a + 'er', a + 'est']; return most ? 'the ' + f[1] : f[0]; },
      tr: 'Tek heceli ve -y ile biten iki heceli sıfatlar “more/most” ile değil, -er/-est ile karşılaştırılır: easier (more easy değil), cheaper, the biggest. “more easier” gibi çift karşılaştırma da yanlıştır.',
      ex: ['Technology makes life more easy.', 'Technology makes life easier.', 'Technology makes life more easier.'] },
    { id: 'irregular-plural', cat: 'spelling', sev: 'error', title: 'Düzensiz çoğul',
      re: /\b(lifes|childs|childrens|womans|mens|wifes|knifes|leafs|tooths|foots|mouses|peoples)\b/gi,
      cond: (m, t, i) => !/^peoples$/i.test(m[1]) && !/['’]/.test(t.charAt(i + m[0].length)),
      fix: m => ({ lifes: 'lives', childs: 'children', childrens: 'children', womans: 'women', mens: 'men', wifes: 'wives', knifes: 'knives', leafs: 'leaves', tooths: 'teeth', foots: 'feet', mouses: 'mice' }[m[1].toLowerCase()]),
      tr: 'Bazı isimlerin çoğulu düzensizdir: life → lives, child → children, woman → women, man → men, wife → wives, knife → knives.',
      ex: ['Technology is important in our lifes.', 'Technology is important in our lives.', 'Technology is important in our lifes’.'] },
    { id: 'the-both', cat: 'article', sev: 'error', title: 'the both',
      re: /\bthe both\b/gi, fix: () => 'both',
      tr: '“both” önüne “the” gelmez: Both options are good / both of the options.',
      ex: ['The both options are expensive.', 'Both options are expensive.', 'The both of options are expensive.'] },
    { id: 'in-the-morning-time', cat: 'preposition', sev: 'error', title: 'in Monday / at the weekend vb.',
      re: /\b(in|at)\s+(monday|tuesday|wednesday|thursday|friday|saturday|sunday)s?\b/gi, fix: m => 'on ' + m[2],
      tr: 'Günlerle “on” kullanılır: on Monday, on Fridays. Aylar ve yıllarla “in”, saatlerle “at”.',
      ex: ['The meeting is in Monday.', 'The meeting is on Monday.', 'The meeting is at Monday.'] }
  ];

  /* Informal / slang words for register checks */
  const SLANG = ['gonna', 'wanna', 'gotta', 'kinda', 'sorta', 'yeah', 'yep', 'nope', 'lol', 'btw', 'thx', 'pls', 'plz', 'dunno', 'gimme', "ain't", 'cuz', 'ya', 'omg', 'u', 'ur', 'asap'];
  const INFORMAL_FORMAL = { hey: 'Dear …', hi: 'Dear …', "what's up": 'I hope you are well', 'whats up': 'I hope you are well', guys: 'colleagues / everyone', stuff: 'things / materials / matters', kids: 'children', awesome: 'excellent', cool: 'good / acceptable', ok: 'acceptable / fine', okay: 'acceptable / fine', cheers: 'Kind regards', bye: 'Kind regards', thanks: 'Thank you' };

  function issue(base) { return Object.assign({ sev: 'error' }, base); }

  /* ───────── Punctuation, capitalisation & spelling checks ───────── */
  const ABBR = /\b(e\.g|i\.e|etc|vs|mr|mrs|ms|dr|prof|a\.m|p\.m|no|approx|fig|st|inc|ltd|co|jr|sr)\.$/i;
  function checkPunctuation(text) {
    const out = [];
    let m;
    // Sentence starts with a lowercase letter
    const startRe = /(^|[.!?]["”’)]?\s+|\n\s*)([a-z])/g;
    while ((m = startRe.exec(text))) {
      const pos = m.index + m[0].length - 1;
      const before = text.slice(Math.max(0, m.index - 8), m.index + 1);
      if (m[1] && /[.]/.test(m[1]) && ABBR.test(before.trim())) continue;
      const word = (text.slice(pos).match(/^[a-z]+/) || [''])[0];
      if (/^(e|i)$/.test(word) && text[pos + 1] === '.') continue;
      out.push(issue({ ruleId: 'cap-sentence', cat: 'capitalization', sev: 'error', start: pos, end: pos + word.length, text: word, fix: word[0].toUpperCase() + word.slice(1), title: 'Cümle başında büyük harf', tr: 'Her cümle büyük harfle başlar.' }));
    }
    // lowercase pronoun i
    const iRe = /(^|[^A-Za-z'’])(i)(?=[\s,.!?;:'’]|$)/g;
    while ((m = iRe.exec(text))) {
      const pos = m.index + m[1].length;
      if (text.slice(pos, pos + 4) === 'i.e.' || text[pos + 1] === ')') continue;
      out.push(issue({ ruleId: 'cap-i', cat: 'capitalization', sev: 'error', start: pos, end: pos + 1, text: 'i', fix: 'I', title: '“I” zamiri', tr: '“I” (ben) zamiri cümlenin neresinde olursa olsun her zaman büyük harfle yazılır.' }));
    }
    // proper nouns written in lower case
    const properRe = /\b(english|turkish|german|french|spanish|italian|arabic|chinese|japanese|russian|monday|tuesday|wednesday|thursday|friday|saturday|sunday|january|february|april|june|july|august|september|october|november|december|istanbul|ankara|izmir|london|europe|european|america|american|asia|africa|google)\b/g;
    while ((m = properRe.exec(text))) {
      out.push(issue({ ruleId: 'cap-proper', cat: 'capitalization', sev: 'error', start: m.index, end: m.index + m[0].length, text: m[0], fix: m[0][0].toUpperCase() + m[0].slice(1), title: 'Özel isim büyük harfle yazılır', tr: 'Diller, milliyetler, günler, aylar, şehir ve ülke isimleri İngilizcede büyük harfle başlar: English, Monday, January.' }));
    }
    // space before punctuation
    const spBefore = /([A-Za-z0-9)])[ \t]+([,.;:!?])(?!\d|\.)/g;
    while ((m = spBefore.exec(text))) {
      const pos = m.index + m[1].length;
      out.push(issue({ ruleId: 'punct-space-before', cat: 'punctuation', sev: 'error', start: pos, end: pos + m[0].length - m[1].length, text: m[0].slice(m[1].length), fix: m[2], title: 'Noktalamadan önce boşluk', tr: 'İngilizcede virgül, nokta, soru ve ünlem işaretinden önce boşluk bırakılmaz.' }));
    }
    // missing space after punctuation
    const spAfter = /([a-z][,;:!?])([A-Za-z])|([a-z]{2}\.)([A-Z][a-z])/g;
    while ((m = spAfter.exec(text))) {
      const seg = m[1] || m[3];
      const pos = m.index + seg.length;
      const tok = text.slice(Math.max(0, m.index - 20), m.index + 25);
      if (/(https?:|www\.|@|\.com|\.org|\.net|\.edu)/i.test(tok)) continue;
      if (m[3] && ABBR.test(text.slice(Math.max(0, m.index - 6), pos))) continue;
      out.push(issue({ ruleId: 'punct-space-after', cat: 'punctuation', sev: 'error', start: pos - 1, end: pos + 1, text: text.slice(pos - 1, pos + 1), fix: text[pos - 1] + ' ' + text[pos], title: 'Noktalamadan sonra boşluk eksik', tr: 'Virgül, nokta ve diğer noktalama işaretlerinden sonra bir boşluk bırakılır.' }));
    }
    // repeated words
    const rep = /\b([A-Za-z]+)\s+\1\b/gi;
    while ((m = rep.exec(text))) {
      const w = m[1].toLowerCase();
      if (/^(that|had|is|bye|so|very|knock|no|ha|really|well)$/.test(w)) {
        if (w === 'very' || w === 'really' || w === 'so') out.push(issue({ ruleId: 'repeat-word', cat: 'register', sev: 'style', start: m.index, end: m.index + m[0].length, text: m[0], fix: m[1], title: 'Tekrarlanan vurgu kelimesi', tr: '“very very” gibi tekrarlar konuşma diline aittir. Yazıda daha güçlü tek bir kelime seç: very very good → excellent.' }));
        continue;
      }
      out.push(issue({ ruleId: 'repeat-word', cat: 'spelling', sev: 'error', start: m.index, end: m.index + m[0].length, text: m[0], fix: m[1], title: 'Tekrarlanan kelime', tr: 'Aynı kelime art arda iki kez yazılmış. Muhtemelen bir yazım hatası.' }));
    }
    // multiple spaces
    const dbl = /[^\s] {2,}(?=[^\s])/g;
    while ((m = dbl.exec(text))) {
      out.push(issue({ ruleId: 'double-space', cat: 'punctuation', sev: 'style', start: m.index + 1, end: m.index + m[0].length, text: m[0].slice(1), fix: ' ', title: 'Fazladan boşluk', tr: 'Kelimeler arasında tek boşluk bırak.' }));
    }
    // repeated ! or ?
    const ex = /[!?]{2,}/g;
    while ((m = ex.exec(text))) {
      out.push(issue({ ruleId: 'multi-punct', cat: 'register', sev: 'style', start: m.index, end: m.index + m[0].length, text: m[0], fix: m[0][0], title: 'Birden fazla ünlem/soru işareti', tr: 'Resmî ve akademik yazıda tek noktalama işareti kullanılır.' }));
    }
    // missing comma after introductory connector
    const intro = /(^|[.!?]\s+|\n\s*)(However|Moreover|Furthermore|Therefore|Nevertheless|Nonetheless|Consequently|In addition|In conclusion|For example|For instance|On the other hand|As a result|Firstly|Secondly|Thirdly|Additionally|To sum up|In my opinion|In my view|To conclude|Admittedly)\s+(?=[a-zA-Z])/g;
    while ((m = intro.exec(text))) {
      const s = m.index + m[1].length;
      out.push(issue({ ruleId: 'comma-intro', cat: 'punctuation', sev: 'style', start: s, end: s + m[2].length, text: m[2], fix: m[2] + ',', title: 'Giriş ifadesinden sonra virgül', tr: 'Cümle başındaki bağlaç ve giriş ifadelerinden (However, For example, In conclusion…) sonra genellikle virgül konur.' }));
    }
    return out;
  }

  /* Paragraph-final punctuation */
  function checkParagraphEnds(text) {
    const out = [];
    let offset = 0;
    text.split('\n').forEach(line => {
      const trimmed = line.replace(/\s+$/, '');
      const words = trimmed.trim().split(/\s+/).filter(Boolean);
      if (words.length >= 6 && !/[.!?:;"”’')\]…]$/.test(trimmed) && !/^(dear|hi|hello|hey|kind regards|best regards|yours|regards|best wishes|cheers|love|take care|see you|thanks|thank you)/i.test(trimmed.trim())) {
        const end = offset + trimmed.length;
        const lastWord = words[words.length - 1];
        out.push(issue({ ruleId: 'punct-end', cat: 'punctuation', sev: 'check', start: end - lastWord.length, end: end, text: lastWord, fix: lastWord + '.', title: 'Paragraf sonunda noktalama eksik olabilir', tr: 'Cümle ve paragraflar nokta, soru veya ünlem işaretiyle bitmelidir.' }));
      }
      offset += line.length + 1;
    });
    return out;
  }

  /* Register / tone checks. ctx: { type: 'essay'|'email'|'paragraph', tone: 'formal'|'semi'|'informal' } */
  function checkRegister(text, ctx) {
    const out = [];
    const tone = ctx.type === 'email' ? (ctx.tone || 'formal') : 'academic';
    if (tone === 'informal') return out;
    let m;
    const slangRe = new RegExp("\\b(" + SLANG.map(s => s.replace("'", "['’]")).join('|') + ")\\b", 'gi');
    while ((m = slangRe.exec(text))) {
      const w = m[1].toLowerCase();
      if ((w === 'u' || w === 'ya') && /[.\-]/.test(text[m.index + 1] || '')) continue;
      if (w === 'asap' && tone === 'semi') continue;
      out.push(issue({ ruleId: 'register-slang', cat: 'register', sev: 'check', start: m.index, end: m.index + m[0].length, text: m[0], fix: ({ gonna: 'going to', wanna: 'want to', gotta: 'have to', kinda: 'rather / somewhat', sorta: 'somewhat', yeah: 'yes', yep: 'yes', nope: 'no', btw: 'by the way', thx: 'thank you', pls: 'please', plz: 'please', dunno: 'do not know', gimme: 'give me', "ain't": 'is not / are not', cuz: 'because', u: 'you', ur: 'your', asap: 'as soon as possible / at your earliest convenience' })[w.replace('’', "'")] || '—',
        title: 'Üsluba uygun olmayan ifade', tr: tone === 'academic' ? 'Bu ifade konuşma diline aittir ve akademik yazıda uygun değildir.' : 'Bu ifade seçtiğin ' + (tone === 'formal' ? 'resmî' : 'yarı resmî') + ' tonla uyumlu değil. Gayri resmî mesajlarda doğal olabilir.' }));
    }
    if (tone === 'formal' || tone === 'academic') {
      const infRe = /\b(hey|hi|what'?s up|guys|stuff|kids|awesome|cool|ok|okay|cheers|bye|thanks)\b/gi;
      while ((m = infRe.exec(text))) {
        const w = m[1].toLowerCase().replace(/[’']/g, "'");
        if (tone === 'academic' && /^(hi|hey|cheers|bye|thanks)$/.test(w)) continue;
        if (w === 'cool' && tone === 'academic') continue;
        out.push(issue({ ruleId: 'register-informal', cat: 'register', sev: tone === 'formal' && /^(hey|what's up|whats up|guys)$/.test(w) ? 'check' : 'style', start: m.index, end: m.index + m[0].length, text: m[0], fix: INFORMAL_FORMAL[w] || INFORMAL_FORMAL[w.replace("'", '')] || '—',
          title: 'Gayri resmî kelime', tr: tone === 'academic' ? 'Akademik yazıda daha resmî ve kesin bir kelime tercih edilir.' : 'Resmî yazışmada daha resmî bir ifade önerilir. (Yanlış değil, ton uyumu ile ilgili.)' }));
      }
      // contractions: never an error, just a style note
      const conRe = /\b([A-Za-z]+)(['’])(t|re|ve|ll|d|m)\b/g;
      let count = 0;
      while ((m = conRe.exec(text)) && count < 6) {
        if (/^(let|o)$/i.test(m[1])) continue;
        count++;
        out.push(issue({ ruleId: 'register-contraction', cat: 'register', sev: 'style', start: m.index, end: m.index + m[0].length, text: m[0], fix: expandContraction(m[0]),
          title: 'Kısaltma (contraction)', tr: tone === 'academic' ? 'Akademik yazıda kısaltmalar yerine tam form tercih edilir (do not, it is). Bu bir gramer hatası değildir.' : 'Resmî e-postalarda tam form daha uygundur. Kısaltmalar yanlış değildir; yarı resmî yazışmada doğaldır.' }));
      }
    }
    return out;
  }
  function expandContraction(c) {
    const s = c.replace('’', "'").toLowerCase();
    const map = { "can't": 'cannot', "won't": 'will not', "shan't": 'shall not', "i'm": 'I am', "it's": 'it is', "that's": 'that is', "there's": 'there is', "what's": 'what is', "let's": 'let us' };
    if (map[s]) return map[s];
    return s.replace(/n't$/, ' not').replace(/'re$/, ' are').replace(/'ve$/, ' have').replace(/'ll$/, ' will').replace(/'d$/, ' would').replace(/'m$/, ' am');
  }

  /* Sentence-level checks: fragments, run-ons, comma splices.
     sentences: [{ text, start }] */
  function checkSentences(sentences) {
    const out = [];
    sentences.forEach(s => {
      const t = s.text.trim();
      const words = t.split(/\s+/).filter(Boolean);
      if (!words.length) return;
      if (/^(because|although|though|since|while|which|whereas|even though|so that)\b/i.test(t) && words.length < 12 && !/,/.test(t) && /[.!?]$/.test(t)) {
        out.push(issue({ ruleId: 'fragment', cat: 'sentence', sev: 'check', start: s.start, end: s.start + s.text.length, text: t, fix: 'Bu yan cümleyi bir ana cümleye bağla.', title: 'Eksik cümle (fragment) olabilir', tr: '“Because / Although / Which…” ile başlayan bir yan cümle tek başına tam bir cümle değildir. Önceki veya sonraki ana cümleye bağla: I stayed home because it was raining.' }));
      }
      if (words.length > 45 && (t.match(/[,;:]/g) || []).length <= 1) {
        out.push(issue({ ruleId: 'run-on', cat: 'sentence', sev: 'check', start: s.start, end: s.start + s.text.length, text: words.slice(0, 8).join(' ') + '…', fix: 'Cümleyi ikiye böl veya noktalama ekle.', title: 'Çok uzun cümle (run-on) olabilir', tr: 'Bu cümle ' + words.length + ' kelime ve neredeyse hiç noktalama içermiyor. Okunabilirlik için iki veya üç cümleye bölmeyi düşün.' }));
      }
      const splice = t.match(/^(?!(when|if|although|because|since|while|after|before|as|though|even|unless|once|whenever|in|on|at|for|with|by|to|during|despite|however|moreover|firstly|secondly|finally|for example|as a result)\b)[^,]{8,},\s+(it|this|they|he|she|i|we|there)\s+(is|are|was|were|has|have|will|can|makes|does)\b/i);
      if (splice && !/\b(which|that|who|and|but|so|or|yet|because|when|if)\b/i.test(t.slice(0, t.indexOf(',') + 1)) && !/,\s+(it|this|they|he|she|i|we|there)\s+(is|are|was|were|has|have|will|can|makes|does)\s+(said|thought|believed|known|true)\b/i.test(t)) {
        const ci = s.text.indexOf(',');
        out.push(issue({ ruleId: 'comma-splice', cat: 'sentence', sev: 'check', start: s.start + ci, end: s.start + ci + 1, text: ',', fix: '. / ; / , and', title: 'Virgülle birleşmiş iki tam cümle (comma splice) olabilir', tr: 'İki bağımsız cümle yalnızca virgülle birleştirilmez. Nokta, noktalı virgül veya bağlaç (and, but, so) kullan: It was late. We went home. / It was late, so we went home.' }));
      }
    });
    return out;
  }

  /* Main entry: returns sorted, de-duplicated issues */
  function check(text, ctx) {
    ctx = ctx || {};
    if (!text || !text.trim()) return [];
    let found = [];
    RULES.forEach(rule => {
      rule.re.lastIndex = 0;
      let m, guard = 0;
      while ((m = rule.re.exec(text)) && guard++ < 200) {
        if (m[0] === '') { rule.re.lastIndex++; continue; }
        try {
          if (rule.cond && !rule.cond(m, text, m.index)) continue;
          const fix = typeof rule.fix === 'function' ? rule.fix(m, text, m.index) : rule.fix;
          found.push({ ruleId: rule.id, cat: rule.cat, sev: rule.sev, start: m.index, end: m.index + m[0].length, text: m[0], fix: keepCase(m[0], fix), title: rule.title, tr: rule.tr });
        } catch (e) { /* a faulty rule must never break the analysis */ }
      }
    });
    found = found.concat(checkPunctuation(text), checkParagraphEnds(text), checkRegister(text, ctx));
    if (ctx.sentences) found = found.concat(checkSentences(ctx.sentences));
    const rank = { error: 0, check: 1, style: 2 };
    found.sort((a, b) => a.start - b.start || rank[a.sev] - rank[b.sev]);
    const result = [];
    found.forEach(f => {
      const clash = result.find(r => f.start < r.end && f.end > r.start && r.ruleId === f.ruleId);
      const overlapStrong = result.find(r => f.start < r.end && f.end > r.start && rank[r.sev] <= rank[f.sev] && r.cat === f.cat);
      if (clash || overlapStrong) return;
      result.push(f);
    });
    return result;
  }

  function ruleById(id) { return RULES.find(r => r.id === id); }

  /* Extra explanations for non-RULE issue ids (punctuation etc.) used in the error notebook & quizzes */
  const EXTRA = {
    'cap-sentence': { title: 'Cümle başında büyük harf', cat: 'capitalization', tr: 'Her cümle büyük harfle başlar.', ex: ['the factory opened in 2010.', 'The factory opened in 2010.', 'the Factory opened in 2010.'] },
    'cap-i': { title: '“I” zamiri', cat: 'capitalization', tr: '“I” her zaman büyük yazılır.', ex: ['Yesterday i finished my report.', 'Yesterday I finished my report.', 'Yesterday İ finished my report.'] },
    'cap-proper': { title: 'Özel isim büyük harfle yazılır', cat: 'capitalization', tr: 'Diller, günler, aylar ve yer adları büyük harfle başlar.', ex: ['I study english on monday.', 'I study English on Monday.', 'I study English on monday.'] },
    'punct-space-before': { title: 'Noktalamadan önce boşluk', cat: 'punctuation', tr: 'Noktalama işaretinden önce boşluk bırakılmaz.', ex: ['However , the price is high .', 'However, the price is high.', 'However ,the price is high.'] },
    'punct-space-after': { title: 'Noktalamadan sonra boşluk eksik', cat: 'punctuation', tr: 'Noktalamadan sonra bir boşluk bırakılır.', ex: ['It was late,so we left.', 'It was late, so we left.', 'It was late ,so we left.'] },
    'repeat-word': { title: 'Tekrarlanan kelime', cat: 'spelling', tr: 'Aynı kelime art arda yazılmış.', ex: ['This is the the best option.', 'This is the best option.', 'This is a the best option.'] },
    'comma-intro': { title: 'Giriş ifadesinden sonra virgül', cat: 'punctuation', tr: 'Cümle başı bağlaçlardan sonra virgül konur.', ex: ['However the plan failed.', 'However, the plan failed.', 'However; the plan failed.'] },
    'fragment': { title: 'Eksik cümle (fragment)', cat: 'sentence', tr: 'Yan cümle tek başına tam cümle değildir.', ex: ['Because it was raining.', 'We stayed home because it was raining.', 'Because raining.'] },
    'comma-splice': { title: 'Comma splice', cat: 'sentence', tr: 'İki bağımsız cümle yalnızca virgülle birleştirilmez.', ex: ['The meeting was long, it was boring.', 'The meeting was long, and it was boring.', 'The meeting was long it was boring.'] },
    'run-on': { title: 'Run-on sentence', cat: 'sentence', tr: 'Çok uzun ve noktalamasız cümleler okunabilirliği düşürür.', ex: [] },
    'punct-end': { title: 'Paragraf sonu noktalama', cat: 'punctuation', tr: 'Cümleler noktalama işaretiyle biter.', ex: [] },
    'register-slang': { title: 'Üsluba uygun olmayan ifade', cat: 'register', tr: 'Argo ve konuşma dili kısaltmaları resmî yazıda kullanılmaz.', ex: ['I am gonna send the report tomorrow.', 'I am going to send the report tomorrow.', 'I gonna send the report tomorrow.'] },
    'register-informal': { title: 'Gayri resmî kelime', cat: 'register', tr: 'Resmî yazıda daha resmî bir kelime seç.', ex: [] },
    'register-contraction': { title: 'Kısaltma', cat: 'register', tr: 'Resmî/akademik yazıda tam form tercih edilir.', ex: [] },
    'double-space': { title: 'Fazladan boşluk', cat: 'punctuation', tr: 'Kelimeler arasında tek boşluk bırak.', ex: [] },
    'multi-punct': { title: 'Birden fazla ünlem/soru işareti', cat: 'register', tr: 'Tek noktalama işareti kullan.', ex: [] }
  };
  function info(id) {
    const r = ruleById(id);
    if (r) return { id: r.id, title: r.title, cat: r.cat, sev: r.sev, tr: r.tr, ex: r.ex || [] };
    const e = EXTRA[id];
    return e ? Object.assign({ id: id, sev: 'error' }, e) : null;
  }

  EWP.grammar = { RULES: RULES, CATS: CATS, check: check, info: info, ruleById: ruleById, checkSentences: checkSentences, expandContraction: expandContraction, toIng: toIng };
})();
