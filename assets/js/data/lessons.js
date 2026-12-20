/* Writing Guide — interactive lessons. Explanations in Turkish, examples in English.
   quiz: { q: question, o: options, a: index of correct option, e: Turkish explanation } */
window.EWP = window.EWP || {};
EWP.data = EWP.data || {};

EWP.data.lessons = [
/* ═════════════ GRAMMAR ═════════════ */
{ id: 'g-present-simple', group: 'grammar', title: 'Present Simple', level: 'B1',
  intro: 'Geniş zaman; alışkanlıkları, genel gerçekleri, kalıcı durumları ve programlı olayları anlatır. Essay’lerde genel doğruları ve görüşleri ifade etmek için en çok kullanılan zamandır.',
  rules: ['Olumlu: I/you/we/they + fiil — he/she/it + fiil-s/es (works, goes, studies).', 'Olumsuz: do not / does not + yalın fiil (He does not work).', 'Soru: Do/Does + özne + yalın fiil? (Does she agree?)', 'Sıklık zarfları fiilden önce gelir: She usually works from home.'],
  examples: [['Technology changes the way we work.', 'Teknoloji çalışma şeklimizi değiştirir.'], ['Many students do not have enough time to rest.', 'Birçok öğrencinin dinlenmek için yeterli zamanı yoktur.'], ['Does public transport reduce pollution?', 'Toplu taşıma kirliliği azaltır mı?']],
  wrong: [['She don\'t like crowded cities.', 'She doesn\'t like crowded cities.', 'He/she/it ile olumsuzda “does not / doesn\'t” kullanılır.'], ['He have a lot of experience.', 'He has a lot of experience.', '“have” fiili 3. tekil şahısta “has” olur.'], ['Does he works here?', 'Does he work here?', '“does” kullanıldığında ana fiil yalın kalır, -s almaz.']],
  quiz: [
    { q: 'Choose the correct sentence.', o: ['My brother work in a factory.', 'My brother works in a factory.', 'My brother working in a factory.'], a: 1, e: '“My brother” 3. tekil şahıstır, fiil -s alır: works.' },
    { q: 'Online learning ___ students a lot of flexibility.', o: ['give', 'gives', 'is give'], a: 1, e: '“Online learning” tekil bir özne; geniş zamanda fiil -s alır.' },
    { q: 'Which question is correct?', o: ['Does she speaks English?', 'Do she speak English?', 'Does she speak English?'], a: 2, e: 'Soru: Does + özne + yalın fiil.' } ] },

{ id: 'g-present-continuous', group: 'grammar', title: 'Present Continuous', level: 'B1',
  intro: 'Şimdiki zaman; şu anda olan eylemleri, geçici durumları ve değişen eğilimleri anlatır. Essay’lerde “giderek artan” trendleri anlatmak için çok kullanışlıdır: More people are working from home.',
  rules: ['Yapı: am/is/are + fiil-ing.', 'Değişen trendler: The climate is getting warmer.', 'Geçici durumlar: I am living with my parents this year.', 'Durum fiilleri (know, believe, want, like, need) genellikle -ing almaz.'],
  examples: [['More and more companies are using artificial intelligence.', 'Giderek daha fazla şirket yapay zekâ kullanıyor.'], ['House prices are rising in many cities.', 'Birçok şehirde ev fiyatları yükseliyor.'], ['I am preparing for my exams at the moment.', 'Şu anda sınavlarıma hazırlanıyorum.']],
  wrong: [['I am agree with you.', 'I agree with you.', '“agree” bir fiildir; “am” gerekmez ve durum fiili olduğu için -ing de almaz.'], ['I am knowing the answer.', 'I know the answer.', '“know” durum fiilidir, sürekli zamanla kullanılmaz.'], ['She working now.', 'She is working now.', 'Yardımcı fiil (is) unutulmamalı.']],
  quiz: [
    { q: 'Which sentence describes a changing trend correctly?', o: ['The number of electric cars increases quickly these days.', 'The number of electric cars is increasing quickly.', 'The number of electric cars increasing quickly.'], a: 1, e: 'Değişen trendler için present continuous: is increasing.' },
    { q: 'Choose the correct sentence.', o: ['I am believing that education is important.', 'I believe that education is important.', 'I believing that education is important.'], a: 1, e: '“believe” durum fiilidir; geniş zamanla kullanılır.' },
    { q: 'Look! The machine ___ again.', o: ['stops', 'is stopping', 'stop'], a: 1, e: 'Şu anda gerçekleşen eylem: is stopping.' } ] },

{ id: 'g-past-simple', group: 'grammar', title: 'Past Simple', level: 'B1',
  intro: 'Geçmiş zaman; geçmişte belirli bir zamanda tamamlanmış eylemleri anlatır. Kişisel örnek verirken ve tarihsel bilgi aktarırken kullanılır.',
  rules: ['Düzenli fiiller: -ed (worked, studied, stopped).', 'Düzensiz fiiller ezberlenmelidir: go → went, make → made, write → wrote.', 'Olumsuz ve soruda “did” kullanılır ve ana fiil yalın kalır: I did not go.', 'Zaman ifadeleri: yesterday, last year, in 2020, two years ago.'],
  examples: [['Last year, our company introduced a new recycling system.', 'Geçen yıl şirketimiz yeni bir geri dönüşüm sistemi başlattı.'], ['I did not understand the instructions at first.', 'İlk başta talimatları anlamadım.'], ['When did the factory open?', 'Fabrika ne zaman açıldı?']],
  wrong: [['I didn\'t went to the meeting.', 'I didn\'t go to the meeting.', '“did/didn\'t” sonrası fiil yalın hâldedir.'], ['Yesterday I go to the library.', 'Yesterday I went to the library.', '“yesterday” geçmiş zaman gerektirir.'], ['Did you saw the report?', 'Did you see the report?', 'Soruda “did” varsa ana fiil yalın kalır.']],
  quiz: [
    { q: 'Choose the correct sentence.', o: ['She didn\'t finished her report.', 'She didn\'t finish her report.', 'She not finished her report.'], a: 1, e: 'didn\'t + yalın fiil.' },
    { q: 'Two years ago, I ___ an internship in Izmir.', o: ['do', 'did', 'have done'], a: 1, e: '“two years ago” belirli bir geçmiş zamandır: past simple.' },
    { q: 'Which is the past form of “bring”?', o: ['bringed', 'brought', 'brang'], a: 1, e: '“bring” düzensizdir: bring – brought – brought.' } ] },

{ id: 'g-present-perfect', group: 'grammar', title: 'Present Perfect', level: 'B2',
  intro: 'Geçmişte başlayıp şimdiyle bağlantısı olan durumları, zamanı belirtilmeyen deneyimleri ve son değişiklikleri anlatır. Essay girişlerinde çok kullanılır: Technology has changed our lives.',
  rules: ['Yapı: have/has + V3 (past participle).', 'for + süre / since + başlangıç noktası: for ten years, since 2015.', 'Belirli geçmiş zaman ifadeleriyle (yesterday, in 2010) kullanılmaz.', 'Son trendler: In recent years, prices have risen.'],
  examples: [['In recent years, remote work has become very common.', 'Son yıllarda uzaktan çalışma çok yaygınlaştı.'], ['I have worked here since 2022.', '2022’den beri burada çalışıyorum.'], ['Have you ever written a formal email?', 'Hiç resmî bir e-posta yazdın mı?']],
  wrong: [['I am working here since three years.', 'I have worked here for three years.', 'Geçmişten bugüne süren durum için present perfect; süre için “for”.'], ['I have seen him yesterday.', 'I saw him yesterday.', 'Belirli geçmiş zaman (yesterday) ile past simple kullanılır.'], ['She has went home.', 'She has gone home.', 'have/has sonrası V3 gelir: gone.']],
  quiz: [
    { q: 'Over the last decade, online shopping ___ dramatically.', o: ['grew', 'has grown', 'is growing since'], a: 1, e: '“Over the last decade” geçmişten bugüne uzanan bir dönemdir: present perfect.' },
    { q: 'Choose the correct sentence.', o: ['I have lived in Ankara since five years.', 'I have lived in Ankara for five years.', 'I live in Ankara for five years.'], a: 1, e: 'Süre için “for”, başlangıç noktası için “since” kullanılır.' },
    { q: 'Which sentence is correct?', o: ['We have finished the project last week.', 'We finished the project last week.', 'We have finish the project last week.'], a: 1, e: '“last week” belirli bir geçmiş zamandır; past simple gerekir.' } ] },

{ id: 'g-past-perfect', group: 'grammar', title: 'Past Perfect', level: 'B2',
  intro: 'Geçmişteki iki eylemden daha önce olanı göstermek için kullanılır. Hikâye anlatırken ve neden-sonuç açıklarken olayların sırasını netleştirir.',
  rules: ['Yapı: had + V3.', 'Daha önceki eylem past perfect, sonraki eylem past simple: When I arrived, the meeting had started.', 'by the time, before, after, already ile sık kullanılır.', 'Olaylar sırasıyla anlatılıyorsa past perfect şart değildir.'],
  examples: [['By the time the engineers arrived, the machine had stopped.', 'Mühendisler geldiğinde makine durmuştu.'], ['She had never written an essay in English before she started university.', 'Üniversiteye başlamadan önce hiç İngilizce essay yazmamıştı.'], ['After we had analysed the data, we presented the results.', 'Verileri analiz ettikten sonra sonuçları sunduk.']],
  wrong: [['When I arrived, the train already left.', 'When I arrived, the train had already left.', 'Tren benden önce gitmişti; daha önceki eylem past perfect olmalı.'], ['I had went there before.', 'I had gone there before.', 'had + V3 (gone).'], ['He told me that he has finished.', 'He told me that he had finished.', 'Aktarılan sözde zaman bir geri kayar: has finished → had finished.']],
  quiz: [
    { q: 'When we reached the station, the train ___.', o: ['left', 'had left', 'has left'], a: 1, e: 'Tren bizim varışımızdan önce gitmişti: had left.' },
    { q: 'By the time the manager called, we ___ the report.', o: ['had already sent', 'have already sent', 'already send'], a: 0, e: '“By the time” + geçmiş: önceki eylem past perfect.' },
    { q: 'Choose the correct form.', o: ['She had wrote three emails.', 'She had written three emails.', 'She has wrote three emails.'], a: 1, e: '“write” fiilinin V3 hâli “written”dır.' } ] },

{ id: 'g-future', group: 'grammar', title: 'Future Forms', level: 'B1',
  intro: 'İngilizcede geleceği anlatmanın birkaç yolu vardır: will (tahmin, anlık karar, söz), be going to (plan ve kanıta dayalı tahmin), present continuous (kesinleşmiş düzenlemeler). Akademik yazıda temkinli tahminler için “is likely to / is expected to” tercih edilir.',
  rules: ['will + yalın fiil: AI will change many jobs.', 'be going to + yalın fiil: We are going to open a new factory.', 'Present continuous (düzenleme): I am meeting the supplier tomorrow.', 'Temkinli tahmin: Prices are likely to rise.'],
  examples: [['Renewable energy will play a key role in the future.', 'Yenilenebilir enerji gelecekte önemli bir rol oynayacak.'], ['The company is going to hire ten new engineers.', 'Şirket on yeni mühendis işe alacak.'], ['Demand is expected to increase next year.', 'Talebin gelecek yıl artması bekleniyor.']],
  wrong: [['If it will rain, we will stay at home.', 'If it rains, we will stay at home.', '“if” yan cümlesinde gelecek anlamı için present simple kullanılır.'], ['I will to call you tomorrow.', 'I will call you tomorrow.', '“will” sonrası “to” gelmez.'], ['Prices are likely rise.', 'Prices are likely to rise.', '“be likely to + yalın fiil” kalıbı.']],
  quiz: [
    { q: 'Look at those dark clouds! It ___ rain.', o: ['will', 'is going to', 'rains'], a: 1, e: 'Kanıta dayalı tahmin: be going to.' },
    { q: 'Which sentence is correct?', o: ['When I will finish, I will call you.', 'When I finish, I will call you.', 'When I finished, I will call you.'], a: 1, e: 'Zaman yan cümlelerinde (when, after, as soon as) gelecek için present simple.' },
    { q: 'Choose the most academic option: Unemployment ___ fall next year.', o: ['is gonna', 'is expected to', 'will maybe'], a: 1, e: '“is expected to” temkinli ve akademik bir tahmin ifadesidir.' } ] },

{ id: 'g-passive', group: 'grammar', title: 'Passive Voice', level: 'B2',
  intro: 'Edilgen yapı, eylemi yapanın önemli olmadığı veya bilinmediği durumlarda kullanılır. Süreç anlatımında ve akademik/teknik metinlerde çok yaygındır: The products are checked before delivery.',
  rules: ['Yapı: be (uygun zamanda) + V3.', 'Present: is/are made — Past: was/were made — Perfect: has/have been made — Modal: can/should be made.', 'Eylemi yapan önemliyse “by” ile eklenir: The report was written by the team.', 'Akademik kalıplar: It is believed that…, It has been argued that…'],
  examples: [['The waste is collected and taken to a recycling centre.', 'Atıklar toplanır ve bir geri dönüşüm merkezine götürülür.'], ['A new safety system has been introduced.', 'Yeni bir güvenlik sistemi uygulamaya konuldu.'], ['It is widely believed that exercise improves memory.', 'Egzersizin hafızayı geliştirdiğine yaygın olarak inanılır.']],
  wrong: [['The machines checked every day.', 'The machines are checked every day.', 'Edilgen yapıda “be” fiili gereklidir.'], ['The report was wrote by Ali.', 'The report was written by Ali.', 'Edilgende V3 kullanılır: written.'], ['This problem must solve quickly.', 'This problem must be solved quickly.', 'Modal + be + V3.']],
  quiz: [
    { q: 'Every product ___ before it leaves the factory.', o: ['inspects', 'is inspected', 'is inspecting'], a: 1, e: 'Ürün kontrol edilir (kendisi kontrol etmez): edilgen.' },
    { q: 'The new policy ___ last year.', o: ['was introduced', 'introduced', 'has introduced'], a: 0, e: '“last year” → past simple passive: was introduced.' },
    { q: 'Choose the correct sentence.', o: ['More action should be take.', 'More action should be taken.', 'More action should taken.'], a: 1, e: 'should + be + V3 (taken).' } ] },

{ id: 'g-conditionals', group: 'grammar', title: 'Conditionals', level: 'B2',
  intro: 'Koşul cümleleri olasılık, hayali durumlar ve sonuçlar hakkında akıl yürütmeyi sağlar. Essay’lerde öneri ve sonuçları göstermek için çok güçlü bir araçtır.',
  rules: ['Zero: If + present, present (genel gerçek): If you heat ice, it melts.', 'First: If + present, will + fiil (gerçekçi olasılık).', 'Second: If + past, would + fiil (hayali / düşük olasılık).', 'Third: If + had + V3, would have + V3 (geçmişe dair hayal).', 'Alternatifler: unless, provided that, as long as.'],
  examples: [['If governments invest in public transport, traffic will decrease.', 'Hükümetler toplu taşımaya yatırım yaparsa trafik azalır.'], ['If university were free, more students would apply.', 'Üniversite ücretsiz olsaydı daha fazla öğrenci başvururdu.'], ['If we had planned better, we would have finished on time.', 'Daha iyi planlasaydık zamanında bitirirdik.']],
  wrong: [['If I will have time, I will help you.', 'If I have time, I will help you.', '“if” yan cümlesinde “will” kullanılmaz.'], ['If I would have known, I would have come.', 'If I had known, I would have come.', 'Third conditional: If + had + V3.'], ['If I was you, I would apply.', 'If I were you, I would apply.', 'Tavsiye kalıbında resmî kullanım “If I were you”dur.']],
  quiz: [
    { q: 'If companies ___ flexible hours, employees will be more productive.', o: ['offer', 'will offer', 'offered'], a: 0, e: 'First conditional: If + present simple.' },
    { q: 'If I ___ the manager, I would change the schedule.', o: ['am', 'were', 'will be'], a: 1, e: 'Second conditional (hayali durum): If + were.' },
    { q: 'If we had left earlier, we ___ the train.', o: ['would catch', 'would have caught', 'will catch'], a: 1, e: 'Third conditional: would have + V3.' } ] },

{ id: 'g-relative', group: 'grammar', title: 'Relative Clauses', level: 'B2',
  intro: 'İlgi cümleleri (who, which, that, whose, where) bir ismi tanımlar veya hakkında ek bilgi verir. İki kısa cümleyi birleştirerek yazını daha akıcı ve gelişmiş gösterir.',
  rules: ['who: kişiler — which: nesneler/fikirler — that: tanımlayıcı cümlede ikisi için de — whose: sahiplik — where: yer.', 'Tanımlayıcı (defining): virgül yok — Students who work hard succeed.', 'Tanımlayıcı olmayan (non-defining): virgül var, “that” kullanılmaz — My brother, who lives in Berlin, is an engineer.', 'Bütün cümleye atıf: …, which means that…'],
  examples: [['Employees who feel valued are more productive.', 'Değer gördüğünü hisseden çalışanlar daha verimlidir.'], ['The factory, which opened in 2010, employs 500 people.', '2010’da açılan fabrika 500 kişi çalıştırıyor.'], ['Prices rose sharply, which made life difficult for many families.', 'Fiyatlar keskin şekilde arttı, bu da birçok aile için hayatı zorlaştırdı.']],
  wrong: [['The people which live here are friendly.', 'The people who live here are friendly.', 'İnsanlar için “who” kullanılır.'], ['My car, that is old, often breaks down.', 'My car, which is old, often breaks down.', 'Virgüllü (non-defining) cümlede “that” kullanılmaz.'], ['This is the city where I was born there.', 'This is the city where I was born.', '“where” zaten yeri gösterir; “there” tekrar edilmez.']],
  quiz: [
    { q: 'The engineer ___ designed this machine works in Germany.', o: ['which', 'who', 'whose'], a: 1, e: 'Kişi için “who”.' },
    { q: 'Our new office, ___ is in the city centre, is very modern.', o: ['that', 'which', 'where'], a: 1, e: 'Virgüllü ek bilgi cümlesinde nesneler için “which”.' },
    { q: 'She is the student ___ essay won the prize.', o: ['who', 'whose', 'which'], a: 1, e: 'Sahiplik için “whose”: onun essay’i.' } ] },

{ id: 'g-modals', group: 'grammar', title: 'Modal Verbs', level: 'B1',
  intro: 'Modal fiiller (can, could, may, might, must, should, would) yetenek, olasılık, zorunluluk ve tavsiye bildirir. Akademik yazıda “may, might, could” ile görüşleri yumuşatmak (hedging) önemlidir.',
  rules: ['Modal + yalın fiil (to yok, -s yok): She can speak, NOT she cans speak / can to speak.', 'Zorunluluk: must / have to — Tavsiye: should / ought to.', 'Olasılık: may, might, could (temkinli dil).', 'Geçmiş için: should have + V3, could have + V3.'],
  examples: [['Governments should invest more in education.', 'Hükümetler eğitime daha fazla yatırım yapmalıdır.'], ['This policy may reduce traffic in the long term.', 'Bu politika uzun vadede trafiği azaltabilir.'], ['We could have avoided the delay.', 'Gecikmeyi önleyebilirdik.']],
  wrong: [['Students must to wear a uniform.', 'Students must wear a uniform.', 'Modal fiillerden sonra “to” gelmez.'], ['He can speaks three languages.', 'He can speak three languages.', 'Modal sonrası fiil yalın kalır.'], ['You should went to the doctor.', 'You should go to the doctor. / You should have gone…', 'Modal + yalın fiil; geçmiş için should have + V3.']],
  quiz: [
    { q: 'Choose the correct sentence.', o: ['We should to recycle more.', 'We should recycle more.', 'We should recycling more.'], a: 1, e: 'should + yalın fiil.' },
    { q: 'Which sentence sounds more cautious (academic hedging)?', o: ['This will solve the problem.', 'This might help to solve the problem.', 'This solves the problem.'], a: 1, e: '“might help to” iddiayı yumuşatır; akademik yazıda daha güvenlidir.' },
    { q: 'I failed the test. I ___ harder.', o: ['should study', 'should have studied', 'should studied'], a: 1, e: 'Geçmişe dair pişmanlık: should have + V3.' } ] },

{ id: 'g-articles', group: 'grammar', title: 'Articles (a, an, the)', level: 'B1',
  intro: 'Türkçede tanımlık (article) olmadığı için en sık hata yapılan konulardan biridir. “a/an” belirsiz tekil sayılabilen isimlerle, “the” bilinen/belirli şeylerle kullanılır; genel anlamda çoğul ve sayılamayan isimler article almaz.',
  rules: ['a + ünsüz sesi (a university, a car) — an + ünlü sesi (an hour, an engineer).', 'the: daha önce bahsedilen, tek olan veya bağlamdan bilinen şey: the internet, the government.', 'Genel anlamda article yok: Technology changes society. / People need water.', 'Sayılamayan isimler “a/an” almaz: information, advice, research.'],
  examples: [['An engineer must be careful.', 'Bir mühendis dikkatli olmalıdır.'], ['The government should support small businesses.', 'Hükümet küçük işletmeleri desteklemeli.'], ['Education is important for the future of society.', 'Eğitim toplumun geleceği için önemlidir.']],
  wrong: [['The education is very important.', 'Education is very important.', 'Genel anlamda soyut isimler “the” almaz.'], ['She is engineer.', 'She is an engineer.', 'Meslek söylerken tekil isimden önce a/an gerekir.'], ['I need an information.', 'I need some information.', '“information” sayılamaz; a/an almaz.']],
  quiz: [
    { q: 'She wants to become ___ architect.', o: ['a', 'an', 'the'], a: 1, e: '“architect” ünlü sesle başlar: an.' },
    { q: 'Choose the correct sentence (general meaning).', o: ['The money cannot buy happiness.', 'Money cannot buy happiness.', 'A money cannot buy happiness.'], a: 1, e: 'Genel anlamda sayılamayan isim article almaz.' },
    { q: 'I bought a laptop and a printer. ___ laptop was very expensive.', o: ['A', 'The', '—'], a: 1, e: 'Daha önce bahsedilen şey: the.' } ] },

{ id: 'g-prepositions', group: 'grammar', title: 'Prepositions', level: 'B1',
  intro: 'Edatlar çoğu zaman mantıkla değil kalıp olarak öğrenilir. Türkçedeki ekler doğrudan çevrildiğinde hatalar ortaya çıkar (depend of, married with). Fiil + edat ve sıfat + edat kalıplarını birlikte ezberlemek en etkili yöntemdir.',
  rules: ['Zaman: at 5 o\'clock, on Monday, in May / in 2025.', 'Fiil + edat: depend on, listen to, wait for, belong to, consist of.', 'Sıfat + edat: interested in, good at, responsible for, afraid of, married to.', 'Edat almayan fiiller: discuss, enter, reach, contact, attend (discuss about ✗).'],
  examples: [['The result depends on several factors.', 'Sonuç birkaç faktöre bağlıdır.'], ['She is responsible for quality control.', 'Kalite kontrolden o sorumludur.'], ['We discussed the problem at the meeting.', 'Problemi toplantıda tartıştık.']],
  wrong: [['It depends of the price.', 'It depends on the price.', '“depend” her zaman “on” ile kullanılır.'], ['We discussed about the budget.', 'We discussed the budget.', '“discuss” edat almaz.'], ['I am interested about engineering.', 'I am interested in engineering.', '“interested in” kalıbı.']],
  quiz: [
    { q: 'Success depends ___ hard work.', o: ['of', 'on', 'from'], a: 1, e: 'depend on.' },
    { q: 'Which sentence is correct?', o: ['We arrived to the airport late.', 'We arrived at the airport late.', 'We arrived the airport late.'], a: 1, e: 'arrive at (bir nokta/bina), arrive in (şehir/ülke).' },
    { q: 'I usually listen ___ podcasts on the bus.', o: ['—', 'to', 'at'], a: 1, e: 'listen to + nesne.' } ] },

{ id: 'g-gerund-infinitive', group: 'grammar', title: 'Gerund and Infinitive', level: 'B2',
  intro: 'Bazı fiillerden sonra -ing (gerund), bazılarından sonra to + fiil (infinitive) gelir. Bu ayrım kalıp olarak öğrenilmelidir. Edatlardan sonra her zaman -ing kullanılır.',
  rules: ['-ing alanlar: enjoy, avoid, finish, consider, suggest, mind, keep, practise, look forward to.', 'to + fiil alanlar: want, decide, plan, hope, agree, refuse, promise, manage, afford, need.', 'İkisini de alıp anlam değiştirenler: stop, remember, try, forget.', 'Edat + -ing: interested in learning, before starting, instead of driving.'],
  examples: [['I enjoy working in a team.', 'Takım hâlinde çalışmaktan keyif alırım.'], ['The company decided to open a new branch.', 'Şirket yeni bir şube açmaya karar verdi.'], ['I look forward to hearing from you.', 'Sizden haber almayı dört gözle bekliyorum.']],
  wrong: [['I enjoy to read books.', 'I enjoy reading books.', '“enjoy” sonrası -ing gelir.'], ['We decided going by train.', 'We decided to go by train.', '“decide” sonrası to + fiil gelir.'], ['I look forward to meet you.', 'I look forward to meeting you.', 'Buradaki “to” bir edattır; ardından -ing gelir.']],
  quiz: [
    { q: 'Many people avoid ___ in the city centre.', o: ['to drive', 'driving', 'drive'], a: 1, e: 'avoid + -ing.' },
    { q: 'She hopes ___ a scholarship.', o: ['getting', 'to get', 'get'], a: 1, e: 'hope + to + fiil.' },
    { q: 'He stopped ___ because it was bad for his health.', o: ['smoking', 'to smoke', 'smoke'], a: 0, e: '“stop + -ing” = bir alışkanlığı bırakmak. “stop to smoke” = sigara içmek için durmak.' } ] },

{ id: 'g-reported', group: 'grammar', title: 'Reported Speech', level: 'B2',
  intro: 'Dolaylı anlatım, başkasının sözlerini aktarır. Raporlar, e-postalar ve akademik metinlerde (The study reported that…) sık kullanılır. Aktarım fiili geçmiş zamandaysa zamanlar genellikle bir geri kayar.',
  rules: ['say (something) / tell + kişi (something): He told me that…, NOT He said me.', 'Zaman kayması: is → was, will → would, has done → had done.', 'Soru aktarımı: She asked where the office was. (soru düzeni yok)', 'Akademik aktarım fiilleri: claim, argue, suggest, state, point out.'],
  examples: [['The manager said that the meeting would start at ten.', 'Müdür toplantının saat onda başlayacağını söyledi.'], ['She asked me whether I had finished the report.', 'Bana raporu bitirip bitirmediğimi sordu.'], ['The researchers argue that sleep affects memory.', 'Araştırmacılar uykunun hafızayı etkilediğini savunuyor.']],
  wrong: [['He said me that he was busy.', 'He told me that he was busy.', '“say” doğrudan kişi nesnesi almaz; “tell” alır.'], ['She asked where is the office.', 'She asked where the office was.', 'Dolaylı soruda düz cümle sırası kullanılır.'], ['He told that he will come.', 'He said that he would come.', '“tell” kişi nesnesi ister; zaman da geri kayar.']],
  quiz: [
    { q: 'She ___ me that the deadline had changed.', o: ['said', 'told', 'spoke'], a: 1, e: 'tell + kişi + that.' },
    { q: 'Choose the correct reported question.', o: ['He asked what time does the train leave.', 'He asked what time the train left.', 'He asked what time did the train leave.'], a: 1, e: 'Dolaylı soruda yardımcı fiil kullanılmaz, düz cümle sırası.' },
    { q: '“I will send the file.” → He said he ___ the file.', o: ['will send', 'would send', 'sends'], a: 1, e: 'will → would.' } ] },

{ id: 'g-comparatives', group: 'grammar', title: 'Comparative Structures', level: 'B1',
  intro: 'Karşılaştırma yapıları iki veya daha fazla şeyi kıyaslar. Compare & contrast essay’lerin temel aracıdır. Tek heceli sıfatlar -er/-est, uzun sıfatlar more/most alır; ikisi birlikte kullanılmaz.',
  rules: ['Kısa sıfat: cheap → cheaper → the cheapest.', 'Uzun sıfat: expensive → more expensive → the most expensive.', 'Düzensiz: good → better → best, bad → worse → worst.', 'Eşitlik: as + sıfat + as. Güçlendirme: much/far/considerably + comparative.'],
  examples: [['Trains are far more efficient than cars.', 'Trenler arabalardan çok daha verimlidir.'], ['E-books are not as comfortable as printed books for long reading.', 'E-kitaplar uzun okumalar için basılı kitaplar kadar rahat değildir.'], ['The more you practise, the better you write.', 'Ne kadar çok pratik yaparsan o kadar iyi yazarsın.']],
  wrong: [['This method is more better.', 'This method is better.', '“better” zaten karşılaştırma hâlidir; “more” eklenmez.'], ['She is one of the best student in the class.', 'She is one of the best students in the class.', '“one of the + superlative” sonrası çoğul isim gelir.'], ['It is as cheap than the other one.', 'It is as cheap as the other one.', 'Eşitlik yapısı as … as.']],
  quiz: [
    { q: 'Life in the city is ___ than life in a village.', o: ['more expensive', 'expensiver', 'more expensiver'], a: 0, e: 'Uzun sıfat: more expensive.' },
    { q: 'Choose the correct sentence.', o: ['He is one of the most talented engineer.', 'He is one of the most talented engineers.', 'He is one of most talented engineers.'], a: 1, e: 'one of the + superlative + çoğul isim.' },
    { q: 'Online courses are not ___ face-to-face classes.', o: ['as interactive as', 'as interactive than', 'so interactive like'], a: 0, e: 'Eşitlik/eşitsizlik: (not) as … as.' } ] },

/* ═════════════ ACADEMIC WRITING ═════════════ */
{ id: 'a-thesis', group: 'academic', title: 'Thesis Statement', level: 'B2',
  intro: 'Tez cümlesi, essay’in ana iddiasını tek ve net bir cümlede özetler. Genellikle giriş paragrafının son cümlesidir. İyi bir tez; net, tartışılabilir ve essay’in yönünü gösteren bir cümledir.',
  rules: ['Soruya doğrudan cevap ver.', 'Görüşünü net belirt (I believe…, This essay argues…).', 'Mümkünse ana gerekçeleri kısaca işaret et.', 'Çok genel (“Technology is good and bad.”) veya tartışılmaz (“Water is important.”) cümlelerden kaçın.'],
  examples: [['Although remote work has some drawbacks, I believe it should be offered to all employees because it improves well-being and productivity.', 'Görüş + gerekçeler içeren güçlü bir tez.'], ['This essay argues that free university education is a sound investment for society.', 'Akademik ve net bir tez.'], ['While social media can isolate people, its impact depends largely on how it is used.', 'Nüanslı bir tez (C1).']],
  wrong: [['In this essay I will write about technology.', 'In this essay, I will argue that technology has made communication faster but less personal.', 'Konu söylemek tez değildir; bir iddia gerekir.'], ['Smoking is bad.', 'Governments should ban smoking in all public places to protect non-smokers.', 'Tartışılmaz genel ifadeler yerine savunulabilir bir iddia kur.'], ['There are many advantages and disadvantages.', 'Although online learning has drawbacks, its flexibility makes it a valuable option for working adults.', 'Belirsiz cümle yerine yön gösteren bir tez yaz.']],
  quiz: [
    { q: 'Which is the strongest thesis statement?', o: ['This essay is about cars.', 'Cities should limit car use in their centres to reduce pollution and congestion.', 'Cars have good and bad sides.'], a: 1, e: 'Net, tartışılabilir ve gerekçeleri gösteren bir iddia.' },
    { q: 'Where is the thesis statement usually placed?', o: ['At the end of the introduction', 'In the middle of the second body paragraph', 'Only in the conclusion'], a: 0, e: 'Genellikle giriş paragrafının son cümlesidir.' },
    { q: 'Which thesis is more nuanced (C1 style)?', o: ['Robots are bad for workers.', 'While automation threatens routine jobs, it also creates new roles that require higher skills.', 'Robots are everywhere now.'], a: 1, e: 'Karşıt yönleri tanıyıp net bir pozisyon alan tez daha nüanslıdır.' } ] },

{ id: 'a-topic', group: 'academic', title: 'Topic Sentences', level: 'B1',
  intro: 'Konu cümlesi, gelişme paragrafının ilk cümlesidir ve paragrafın tek ana fikrini tanıtır. Okur yalnızca konu cümlelerini okuyarak essay’in iskeletini anlayabilmelidir.',
  rules: ['Paragrafın başında yer alır.', 'Tek bir ana fikir içerir.', 'Tez cümlesiyle bağlantılıdır.', 'Çok spesifik bir örnek değil, genel bir iddiadır; örnek sonraki cümlelerde gelir.'],
  examples: [['The most obvious benefit of online learning is flexibility.', 'Paragrafın ana fikrini net biçimde tanıtır.'], ['Another important factor is the cost of housing.', 'Yeni bir nedeni tanıtan konu cümlesi.'], ['However, automation also has serious social consequences.', 'Karşıt yönü tanıtan konu cümlesi.']],
  wrong: [['For example, my friend studies online.', 'One major advantage of online learning is that students can study at their own pace.', 'Örnek ile başlamak yerine önce ana fikri ver.'], ['Online learning is flexible, cheap, lonely and difficult.', 'Online learning offers students considerable flexibility.', 'Bir paragrafta tek ana fikir olmalı.'], ['I will now talk about something else.', 'Another reason why cities should invest in public transport is its environmental benefit.', 'Konu cümlesi içerik taşımalıdır.']],
  quiz: [
    { q: 'Which is the best topic sentence?', o: ['My cousin works from home.', 'Working from home can significantly improve work-life balance.', 'There are many things to say.'], a: 1, e: 'Genel, net ve tek bir ana fikir içeriyor.' },
    { q: 'What should follow a topic sentence?', o: ['Explanation and examples', 'A completely new topic', 'The conclusion of the essay'], a: 0, e: 'Konu cümlesini açıklama ve örnekler izler.' },
    { q: 'How many main ideas should a body paragraph have?', o: ['One', 'Three or more', 'As many as possible'], a: 0, e: 'Paragraph unity: bir paragraf = bir ana fikir.' } ] },

{ id: 'a-support', group: 'academic', title: 'Supporting Arguments', level: 'B2',
  intro: 'Destekleyici argümanlar, ana fikrin neden doğru olduğunu gösterir. Etkili bir destek PEEL modelini izler: Point (iddia) – Explanation (açıklama) – Evidence/Example (kanıt/örnek) – Link (bağlantı).',
  rules: ['Her iddiayı “neden?” sorusuyla açıkla.', 'Somut örnek, veri veya gözlem ekle.', 'Kişisel anekdotları B1–B2’de kullanabilirsin; C1’de genel kanıtlar tercih edilir.', 'Paragrafı tez cümlesine geri bağla.'],
  examples: [['Point: Public transport reduces pollution.', 'İddia'], ['Explanation: A single bus replaces dozens of private cars, so fewer emissions are produced.', 'Açıklama'], ['Link: Therefore, investing in buses is an effective environmental policy.', 'Bağlantı']],
  wrong: [['Public transport is good. It is very good. Everyone likes it.', 'Public transport is beneficial because it reduces congestion; for example, one metro line can carry thousands of passengers per hour.', 'Tekrar yerine açıklama ve örnek ekle.'], ['Everybody knows that this is true.', 'Several studies suggest that this is true.', 'Kanıtsız genellemelerden kaçın.'], ['It is good because it is good.', 'It is beneficial because it saves time and money.', 'Döngüsel mantıktan kaçın.']],
  quiz: [
    { q: 'What does the “E” in PEEL stand for (after Point)?', o: ['Ending', 'Explanation', 'Emotion'], a: 1, e: 'Point – Explanation – Evidence/Example – Link.' },
    { q: 'Which sentence is the best support for “Online learning saves money”?', o: ['Online learning is popular.', 'Students do not need to pay for transport or accommodation in another city.', 'I like online learning.'], a: 1, e: 'İddiayı doğrudan açıklayan somut bir gerekçe.' },
    { q: 'Which is an overgeneralisation to avoid?', o: ['Many students find online learning flexible.', 'Everyone hates online learning.', 'Some research suggests that online learning suits independent learners.'], a: 1, e: '“Everyone hates” kanıtlanamaz bir genellemedir.' } ] },

{ id: 'a-critical', group: 'academic', title: 'Critical Thinking', level: 'C1',
  intro: 'Eleştirel düşünme; varsayımları sorgulamak, kanıtı değerlendirmek ve farklı bakış açılarını hesaba katmaktır. Akademik yazıda kesin iddialar yerine kanıtla orantılı, dengeli ifadeler kullanılır (hedging).',
  rules: ['Varsayımları sorgula: Bu her durumda doğru mu?', 'Kanıtın gücünü değerlendir: tek bir örnek mi, kapsamlı bir araştırma mı?', 'Hedging kullan: may, tend to, suggests, it appears that.', 'Karşı görüşü ciddiye al ve adil biçimde yanıtla.'],
  examples: [['The evidence suggests that flexible hours may improve productivity.', 'Temkinli ve kanıta dayalı iddia.'], ['This argument, however, assumes that all jobs can be done remotely.', 'Bir argümanın varsayımını sorgulama.'], ['While this is true for large firms, it may not apply to small businesses.', 'Genellemenin sınırlarını belirleme.']],
  wrong: [['Technology always makes people lazy.', 'Excessive use of technology may encourage a sedentary lifestyle.', 'Mutlak ifadeler (always, never) yerine temkinli dil.'], ['This proves that video games cause violence.', 'This suggests a possible link between violent games and aggression.', 'Korelasyon nedensellik değildir.'], ['My friend did it, so everyone can do it.', 'Although some individuals succeed in this way, it is not a reliable strategy for everyone.', 'Tek örnekten genelleme yapma.']],
  quiz: [
    { q: 'Which sentence uses appropriate hedging?', o: ['Social media destroys all relationships.', 'Heavy social media use may contribute to loneliness.', 'Social media is the reason for every problem.'], a: 1, e: '“may contribute to” iddiayı kanıtla orantılı kılar.' },
    { q: 'What is the problem with “My uncle smoked and lived to 95, so smoking is safe”?', o: ['It generalises from a single example.', 'It uses too many connectors.', 'It is too long.'], a: 0, e: 'Tek bir örnek genel bir sonuca kanıt olamaz.' },
    { q: 'Which phrase questions an assumption?', o: ['This argument assumes that…', 'In conclusion,', 'For example,'], a: 0, e: 'Varsayımı açıkça belirtmek eleştirel düşünmenin parçasıdır.' } ] },

{ id: 'a-unity', group: 'academic', title: 'Paragraph Unity', level: 'B1',
  intro: 'Paragraf bütünlüğü, paragraftaki her cümlenin aynı ana fikre hizmet etmesidir. Konuyla ilgisiz cümleler okuru şaşırtır ve organizasyon puanını düşürür.',
  rules: ['Bir paragraf = bir ana fikir.', 'Her cümle konu cümlesini desteklemelidir.', 'Yeni bir fikir yeni bir paragraf gerektirir.', 'Paragrafın sonunda ana fikre geri dön.'],
  examples: [['Topic: Cycling is good for health. → All sentences talk about health benefits.', 'Bütünlüğü olan paragraf.'], ['A new paragraph starts when the topic changes to cost.', 'Konu değişince yeni paragraf.'], ['The final sentence links back: Therefore, cycling is an easy way to stay healthy.', 'Ana fikre dönüş.']],
  wrong: [['Cycling is healthy. It strengthens the heart. My bike is red and was expensive.', 'Cycling is healthy. It strengthens the heart and improves mood.', 'İlgisiz detayları (bisikletin rengi) çıkar.'], ['A paragraph about pollution that suddenly discusses tourism.', 'Keep tourism for a separate paragraph.', 'Konu değişince paragraf da değişmeli.'], ['Writing the whole essay as one paragraph.', 'Introduction, body paragraphs and conclusion.', 'Her ana fikir için ayrı paragraf.']],
  quiz: [
    { q: 'Paragraph topic: “Electric cars reduce air pollution.” Which sentence does NOT belong?', o: ['They produce no exhaust emissions.', 'Cleaner air improves public health.', 'My neighbour bought a blue car last week.'], a: 2, e: 'Bu cümle ana fikirle ilgili değildir.' },
    { q: 'When should you start a new paragraph?', o: ['When you introduce a new main idea', 'After every sentence', 'Never'], a: 0, e: 'Yeni ana fikir = yeni paragraf.' },
    { q: 'What is the purpose of the last sentence of a body paragraph?', o: ['To introduce a completely new topic', 'To link back to the main idea', 'To give a new example only'], a: 1, e: 'Paragrafı ana fikre/teze geri bağlar.' } ] },

{ id: 'a-coherence', group: 'academic', title: 'Coherence', level: 'B2',
  intro: 'Tutarlılık (coherence), fikirlerin mantıklı bir sırayla ilerlemesidir. Okur, bir fikirden diğerine neden geçtiğini kolayca anlamalıdır. Coherence anlamla, cohesion ise dil araçlarıyla ilgilidir.',
  rules: ['Fikirleri mantıklı sıraya koy (önemden önemsize, kronolojik, neden → sonuç).', 'Her paragraf tezi desteklemeli.', 'Bilinen bilgiden yeni bilgiye ilerle (given → new).', 'Çelişkili iddialardan kaçın.'],
  examples: [['Problem → causes → solutions → conclusion', 'Mantıklı bir problem-çözüm akışı.'], ['Many cities have introduced bike lanes. These lanes have reduced traffic.', '“These lanes” önceki cümleye bağlanır (given → new).'], ['Strongest argument first or last, but in a clear order.', 'Argümanları bilinçli sırala.']],
  wrong: [['Giving the solution before explaining the problem.', 'Explain the problem first, then the solution.', 'Okurun takip edebileceği bir sıra izle.'], ['Saying “I agree” in the introduction and “I disagree” in the conclusion.', 'Keep the same position throughout the essay.', 'Görüş tutarlı olmalı.'], ['Jumping between topics in one paragraph.', 'Group related ideas together.', 'İlgili fikirleri bir arada tut.']],
  quiz: [
    { q: 'Which order is most coherent for a problem-solution essay?', o: ['Solutions → problem → causes', 'Problem → causes → solutions → conclusion', 'Conclusion → solutions → problem'], a: 1, e: 'Önce problem ve nedenleri, sonra çözümler.' },
    { q: 'What is the difference between coherence and cohesion?', o: ['They are exactly the same.', 'Coherence is about logical flow of ideas; cohesion is about linking words and references.', 'Cohesion is about spelling.'], a: 1, e: 'Coherence = mantıksal akış; cohesion = dilsel bağlantı araçları.' },
    { q: 'Which pair shows good “given → new” flow?', o: ['Prices rose. Football is popular.', 'Prices rose sharply. This increase affected poorer families most.', 'Prices rose. In conclusion, cats are nice.'], a: 1, e: '“This increase” önceki bilgiyi alıp yeni bilgiye bağlar.' } ] },

{ id: 'a-cohesion', group: 'academic', title: 'Cohesion', level: 'B2',
  intro: 'Bağlılık (cohesion), cümleleri dil araçlarıyla birbirine bağlamaktır: bağlaçlar, zamirler (this, these, it), eş anlamlılar ve tekrar eden anahtar kavramlar. Fazla bağlaç kullanmak metni yapay gösterir; doğru yerde ve çeşitli kullanmak önemlidir.',
  rules: ['Bağlaçları anlamına göre seç: ekleme (moreover), karşıtlık (however), sonuç (therefore).', 'Gönderim sözcükleri: this problem, these changes, such measures.', 'Tekrar yerine eş anlamlı: technology → digital tools → innovation.', 'Her cümleye bağlaç koyma; doğal akış önemli.'],
  examples: [['Many people drive to work. As a result, traffic is heavy.', 'Sonuç bağlacı.'], ['Some cities have introduced congestion charges. These measures have reduced traffic.', 'Gönderim (these measures).'], ['Remote work saves time. However, it can reduce collaboration.', 'Karşıtlık bağlacı.']],
  wrong: [['Moreover, I live in Izmir. Furthermore, I like coffee. In addition, it is sunny.', 'Use connectors only where there is a logical relationship.', 'Mantıksal ilişki olmadan bağlaç kullanma.'], ['Although it was raining, but we went out.', 'Although it was raining, we went out.', '“although” ve “but” aynı cümlede kullanılmaz.'], ['However the price is high.', 'However, the price is high.', 'Cümle başındaki “However” sonrası virgül gelir.']],
  quiz: [
    { q: 'Choose the best connector: The product was cheap. ___, its quality was poor.', o: ['Moreover', 'However', 'Therefore'], a: 1, e: 'Zıtlık var: However.' },
    { q: 'Which sentence is correct?', o: ['Although he was tired, but he finished the work.', 'Although he was tired, he finished the work.', 'Although he was tired. He finished the work.'], a: 1, e: '“although” tek başına yeterlidir; “but” eklenmez.' },
    { q: 'Which phrase refers back to a previous idea?', o: ['These problems', 'For example', 'In conclusion'], a: 0, e: '“These problems” önceki cümledeki bilgiye gönderim yapar.' } ] },

{ id: 'a-formal', group: 'academic', title: 'Formal Vocabulary', level: 'B2',
  intro: 'Akademik ve resmî yazıda günlük konuşma dili yerine daha kesin ve resmî kelimeler tercih edilir. Phrasal verb’lerin çoğunun tek kelimelik resmî karşılığı vardır. Kısaltmalar (don\'t, can\'t) ve argo kullanılmaz.',
  rules: ['Phrasal verb → resmî fiil: find out → discover, look into → investigate, go up → increase.', 'Kısaltma yok: do not, cannot, it is.', '“a lot of, thing, stuff, get, nice” gibi belirsiz kelimelerden kaçın.', 'Kişisel zamirleri azalt; nesnel ifadeler kullan: It can be argued that…'],
  examples: [['The number of students has increased significantly.', '“gone up a lot” yerine.'], ['Researchers investigated the causes of the problem.', '“looked into” yerine.'], ['This approach has several advantages.', '“This thing is good in many ways” yerine.']],
  wrong: [['Prices went up a lot.', 'Prices increased considerably.', 'Resmî fiil ve zarf kullan.'], ['Kids don\'t get enough sleep.', 'Children do not get sufficient sleep.', 'Kısaltma ve gayri resmî kelimelerden kaçın.'], ['There are lots of things we can do.', 'There are several measures that could be taken.', 'Belirsiz kelimeler yerine kesin ifadeler.']],
  quiz: [
    { q: 'Choose the most formal option: The company ___ the problem.', o: ['looked into', 'investigated', 'checked out'], a: 1, e: '“investigate” resmî ve kesin bir fiildir.' },
    { q: 'Which sentence is suitable for an academic essay?', o: ['Loads of people can\'t afford houses.', 'Many people cannot afford to buy a house.', 'Tons of folks can\'t buy houses.'], a: 1, e: 'Kısaltma ve argo yok, resmî kelimeler var.' },
    { q: 'Formal equivalent of “find out”:', o: ['discover', 'get', 'see'], a: 0, e: 'find out → discover / determine / ascertain.' } ] },

{ id: 'a-repetition', group: 'academic', title: 'Avoiding Repetition', level: 'B2',
  intro: 'Aynı kelimeyi sürekli tekrar etmek metni monoton yapar ve kelime puanını düşürür. Eş anlamlılar, zamirler, gönderim sözcükleri ve farklı kelime türleri kullanarak tekrardan kaçınabilirsin. Ancak anahtar terimleri anlamı bozacak şekilde değiştirme.',
  rules: ['Eş anlamlı kullan: important → significant → essential.', 'Zamir ve gönderim: technology → it / this development.', 'Kelime türünü değiştir: pollute → pollution → polluted.', 'Teknik terimler (ör. “renewable energy”) gerektiğinde tekrar edilebilir.'],
  examples: [['Technology has changed education. This development has made learning more flexible.', '“This development” tekrarı önler.'], ['Cars cause pollution. Vehicles also create noise.', 'Eş anlamlı: cars → vehicles.'], ['The problem is serious. Solving it will require cooperation.', 'Zamir: it.']],
  wrong: [['Technology is good. Technology helps people. Technology is everywhere.', 'Technology is beneficial. It helps people in many ways, and digital tools are now everywhere.', 'Zamir ve eş anlamlılarla tekrarı azalt.'], ['Important, important, important…', 'important / significant / crucial / essential', 'Kelimeyi çeşitlendir.'], ['Replacing “renewable energy” with “green power stuff”.', 'Keep key technical terms accurate.', 'Teknik terimleri yanlış eş anlamlılarla değiştirme.']],
  quiz: [
    { q: 'Which sentence avoids repetition best?', o: ['Students need sleep. Students study late. Students are tired.', 'Students need sleep, but many of them study late and feel tired.', 'Students students need sleep.'], a: 1, e: 'Zamir (them) ve birleştirme ile tekrar önlenir.' },
    { q: 'A good synonym for “problem” in an essay:', o: ['issue', 'thing', 'stuff'], a: 0, e: '“issue” resmî ve doğru bir eş anlamlıdır.' },
    { q: 'Which word refers back to “the new law”?', o: ['This legislation', 'For instance', 'Moreover'], a: 0, e: '“This legislation” öncekine gönderim yapan bir eş anlamlıdır.' } ] },

{ id: 'a-paraphrase', group: 'academic', title: 'Paraphrasing', level: 'C1',
  intro: 'Paraphrasing, bir fikri anlamını koruyarak kendi kelimelerinle yeniden ifade etmektir. Essay girişinde soruyu kopyalamak yerine yeniden yazmak ve kaynakları aktarmak için gereklidir. İyi paraphrase hem kelimeleri hem cümle yapısını değiştirir.',
  rules: ['Eş anlamlı kelimeler kullan.', 'Cümle yapısını değiştir (aktif ↔ edilgen, isimleştirme).', 'Kelime türünü değiştir (develop → development).', 'Anlamı değiştirme ve önemli bilgiyi atlama.'],
  examples: [['Original: Many people think that technology makes life easier.', 'Orijinal'], ['Paraphrase: It is widely believed that technological advances simplify everyday life.', 'Kelime + yapı değişimi'], ['Original: Pollution is increasing. → The rise in pollution…', 'İsimleştirme (nominalisation)']],
  wrong: [['Copying the essay question word for word in the introduction.', 'Rewrite the question using synonyms and a new structure.', 'Soruyu kopyalamak bazı sınavlarda kelime sayısına dahil edilmez.'], ['Changing only one word.', 'Change vocabulary and structure.', 'Tek kelime değiştirmek yeterli değildir.'], ['Changing the meaning: “some people” → “everyone”.', 'Keep the original meaning and scope.', 'Anlamın kapsamını değiştirme.']],
  quiz: [
    { q: 'Original: “Governments should spend more money on public transport.” Best paraphrase?', o: ['Governments should spend more money on public transport.', 'Greater public investment in transport networks is needed.', 'Public transport is nice.'], a: 1, e: 'Hem kelimeler hem yapı değişmiş, anlam korunmuştur.' },
    { q: 'Which technique is nominalisation?', o: ['Prices increased → the increase in prices', 'big → large', 'I think → in my opinion'], a: 0, e: 'Fiili isme dönüştürmek (increase → the increase).' },
    { q: 'What must a paraphrase always keep?', o: ['The exact words', 'The original meaning', 'The same sentence length'], a: 1, e: 'Kelimeler değişir, anlam korunur.' } ] }
];
