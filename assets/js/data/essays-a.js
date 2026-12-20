/* Essay Studio content bank — part A (essay types + Opinion, Discussion, Advantages/Disadvantages, Problem/Solution)
   Every topic has original B1, B2 and C1 sample essays. Paragraphs are separated by blank lines. */
window.EWP = window.EWP || {};
EWP.data = EWP.data || {};

EWP.data.essayTypes = [
  { id: 'opinion', name: 'Opinion Essay', tr: 'Görüş Essay’i',
    desc: 'Bir konu hakkında net bir görüş bildirir ve bu görüşü gerekçeler ve örneklerle savunursun.',
    plan: ['Giriş: konuyu tanıt ve görüşünü açıkça belirt.', 'Gelişme 1: birinci gerekçe + örnek.', 'Gelişme 2: ikinci gerekçe + örnek.', '(İsteğe bağlı) Karşı görüş ve cevabın.', 'Sonuç: görüşünü farklı kelimelerle tekrar et.'],
    markers: ['in my opinion', 'i believe', 'i think', 'in my view', 'i would argue', 'i strongly', 'i agree', 'i disagree', 'from my perspective', 'i am convinced', 'i would maintain'] },
  { id: 'discussion', name: 'Discussion Essay', tr: 'Tartışma Essay’i',
    desc: 'İki farklı görüşü dengeli biçimde tartışır, sonunda kendi görüşünü belirtirsin.',
    plan: ['Giriş: iki görüşü tanıt.', 'Gelişme 1: birinci görüş ve gerekçeleri.', 'Gelişme 2: ikinci görüş ve gerekçeleri.', 'Sonuç: kendi görüşün ve kısa özet.'],
    markers: ['some people', 'others', 'on the other hand', 'on the one hand', 'supporters', 'opponents', 'critics', 'it is argued', 'some argue', 'others believe', 'both'] },
  { id: 'advantages', name: 'Advantages and Disadvantages Essay', tr: 'Avantaj ve Dezavantaj Essay’i',
    desc: 'Bir durumun olumlu ve olumsuz yönlerini karşılaştırırsın.',
    plan: ['Giriş: konuyu tanıt.', 'Gelişme 1: avantajlar + örnek.', 'Gelişme 2: dezavantajlar + örnek.', 'Sonuç: genel değerlendirme.'],
    markers: ['advantage', 'disadvantage', 'benefit', 'drawback', 'downside', 'positive', 'negative', 'on the other hand'] },
  { id: 'problem', name: 'Problem and Solution Essay', tr: 'Problem ve Çözüm Essay’i',
    desc: 'Bir problemi ve nedenlerini açıklar, uygulanabilir çözümler önerirsin.',
    plan: ['Giriş: problemi tanıt.', 'Gelişme 1: problemin nedenleri / etkileri.', 'Gelişme 2: çözümler ve nasıl uygulanacakları.', 'Sonuç: en etkili çözümü vurgula.'],
    markers: ['problem', 'issue', 'solution', 'solve', 'tackle', 'address', 'measure', 'should', 'could', 'step'] },
  { id: 'cause', name: 'Cause and Effect Essay', tr: 'Neden-Sonuç Essay’i',
    desc: 'Bir olgunun nedenlerini ve bu nedenlerin doğurduğu sonuçları açıklarsın.',
    plan: ['Giriş: olguyu tanıt.', 'Gelişme 1: başlıca nedenler.', 'Gelişme 2: sonuçlar / etkiler.', 'Sonuç: kısa özet ve değerlendirme.'],
    markers: ['cause', 'because', 'reason', 'effect', 'result', 'lead to', 'as a result', 'consequently', 'due to', 'therefore', 'consequence'] },
  { id: 'compare', name: 'Compare and Contrast Essay', tr: 'Karşılaştırma Essay’i',
    desc: 'İki şeyin benzerliklerini ve farklılıklarını sistemli biçimde karşılaştırırsın.',
    plan: ['Giriş: karşılaştırılacak iki şeyi tanıt.', 'Gelişme 1: benzerlikler.', 'Gelişme 2: farklılıklar.', 'Sonuç: hangisinin kime/ne zaman daha uygun olduğu.'],
    markers: ['similarly', 'whereas', 'while', 'both', 'unlike', 'in contrast', 'compared to', 'compared with', 'likewise', 'difference', 'similar'] },
  { id: 'argumentative', name: 'Argumentative Essay', tr: 'Argümantatif Essay',
    desc: 'Bir iddiayı güçlü kanıtlarla savunur ve karşı argümanı çürütürsün.',
    plan: ['Giriş: iddianı (thesis) net biçimde ver.', 'Gelişme 1: en güçlü argüman + kanıt.', 'Gelişme 2: ikinci argüman + kanıt.', 'Gelişme 3: karşı argüman ve çürütme.', 'Sonuç: iddianı güçlendirerek bitir.'],
    markers: ['should', 'must', 'critics', 'opponents', 'admittedly', 'however', 'evidence', 'argue', 'claim', 'although'] },
  { id: 'expository', name: 'Expository Essay', tr: 'Açıklayıcı Essay',
    desc: 'Bir konuyu ya da süreci tarafsız ve açık biçimde açıklarsın; kişisel görüş ön planda değildir.',
    plan: ['Giriş: konuyu ve neyi açıklayacağını belirt.', 'Gelişme 1: birinci yön / adım.', 'Gelişme 2: ikinci yön / adım.', 'Gelişme 3: üçüncü yön / adım.', 'Sonuç: ana noktaları özetle.'],
    markers: ['first', 'second', 'then', 'finally', 'for example', 'this means', 'in addition', 'process', 'step', 'role'] }
];

/* Paragraph roles (Turkish guidance) */
EWP.data.paragraphGuide = {
  Introduction: ['Konuyu tanıt ve okuru konuya hazırla.', 'Genel bağlamı bir-iki cümleyle açıkla.', 'Ana görüşünü (thesis statement) son cümlede açıkça belirt.'],
  'Body Paragraph': ['Bir ana fikir sun (topic sentence).', 'Nedenini açıkla (explanation).', 'Somut bir örnek ver (example).', 'Paragrafı ana fikre geri bağla (link back).'],
  Counterargument: ['Karşı görüşü adil biçimde özetle.', 'Neden yeterince güçlü olmadığını göster.', 'Kendi görüşüne geri dön.'],
  Conclusion: ['Ana görüşünü farklı kelimelerle özetle.', 'Yeni argüman ekleme.', 'Son düşünceni, öneriyi veya geleceğe dönük yorumunu belirt.']
};

EWP.data.topics = [
/* ───────────── OPINION ───────────── */
{ id: 'op1', type: 'opinion', diff: 'B1', demo: true, words: { B1: [180, 220] }, minutes: { B1: 20 },
  title: 'Technology and Everyday Life',
  q: 'Do you think technology makes people\'s lives easier?',
  tr: 'Teknolojinin insanların hayatını kolaylaştırıp kolaylaştırmadığı hakkındaki görüşünü gerekçeleriyle yaz.',
  skills: ['Görüş bildirme', 'Gerekçe ve örnek verme', 'Basit bağlaçlar'],
  note: 'Bu konuda en güçlü strateji, teknolojinin somut faydalarını (zaman tasarrufu, iletişim) günlük örneklerle göstermek ve kısa bir karşı görüşe yer vermektir.',
  samples: {
B1: `Technology is a big part of our daily lives today. We use phones, computers and the internet almost every hour. In my opinion, technology makes people's lives much easier, although it also brings some problems.

Firstly, technology saves time. For example, we can pay bills, buy food and book tickets online in a few minutes. In the past, people had to wait in long queues for these things. Now they can do them at home, so they have more free time for their families.

Secondly, technology helps people to communicate. My cousin lives in Germany, but we talk on video calls every week. It is cheap and easy, and we feel close to each other.

However, technology can also cause problems. Some people spend too many hours on their phones, and they do not sleep well. Children sometimes play games instead of doing their homework.

In conclusion, I believe technology makes our lives easier because it saves time and helps us to stay in touch with other people. We should use it carefully and take breaks from our screens.`,
B2: `Over the last few decades, technology has changed almost every part of our daily routine, from the way we work to the way we shop. While some people worry that we have become too dependent on our devices, I strongly believe that technology has made life considerably easier for most people.

The most obvious benefit is convenience. Tasks that used to take hours, such as transferring money or applying for a job, can now be completed in a few minutes on a smartphone. As a result, people have more time to spend with their families or on their hobbies.

Technology has also improved access to information and services. Students who live in small towns can attend online courses given by leading universities, and patients can book appointments without leaving their homes. This is particularly valuable for elderly and disabled people.

Of course, technology has its drawbacks. Constant notifications can be distracting, and spending too much time online may harm our mental health. Nevertheless, these problems are usually caused by the way we use technology rather than by technology itself.

In conclusion, although we need to use digital tools responsibly, their benefits clearly outweigh their disadvantages. Technology saves time, connects people and opens doors that were closed in the past.`,
C1: `It is difficult to imagine modern life without the devices and digital services that now shape our daily routines. Although critics argue that technology has introduced new forms of stress and dependency, I would maintain that, on balance, it has made people's lives significantly easier.

First and foremost, technology has dramatically reduced the time and effort required to complete everyday tasks. Banking, shopping and dealing with public institutions, which once involved long queues and endless paperwork, can now be handled in minutes. The time saved in this way can be reinvested in work, education or simply rest.

Furthermore, technology has broken down barriers that used to limit people's opportunities. A student in a remote village can access the same lectures as a student in a capital city, while people with disabilities can rely on voice assistants to live more independently. In this sense, digital tools have made life not only easier but also fairer.

That said, it would be naive to ignore the costs. The constant flow of notifications can undermine concentration, and the boundary between work and private life has become increasingly blurred. However, these issues stem largely from how technology is used, and they can be addressed through better habits and sensible regulation.

In conclusion, while technology undoubtedly presents certain challenges, its capacity to save time, widen access and support independence makes it one of the most powerful tools for improving everyday life.`
  } },
{ id: 'op2', type: 'opinion', diff: 'B2',
  title: 'Free University Education',
  q: 'Should university education be free for everyone? Give your opinion.',
  tr: 'Üniversite eğitiminin herkes için ücretsiz olması gerekip gerekmediğini tartış ve görüşünü savun.',
  skills: ['Net tez cümlesi', 'Ekonomik argümanlar', 'Karşı görüşe cevap'],
  note: 'Ekonomi ve fırsat eşitliği arasında denge kurmak bu konuda üst seviye bir yaklaşımdır. C1 örneğinde “a public good” gibi kavramsal ifadelere dikkat et.',
  samples: {
B1: `University education is very expensive in many countries. Some students cannot study because their families do not have enough money. In my opinion, university education should be free for everyone.

Firstly, free education gives every young person the same chance. A clever student from a poor family can become a doctor or an engineer if the university does not ask for money. This is fair.

Secondly, the country also wins. When more people go to university, there are more skilled workers. These workers find better jobs and pay more taxes.

Some people say that free universities cost the government too much. This is true, but education is an important investment for the future.

In conclusion, I think university should be free because it is fair and it helps the whole country.`,
B2: `In many countries, the cost of higher education has risen sharply, leaving some talented students unable to continue their studies. I believe that university education should be free, or at least affordable, for everyone who has the necessary ability.

The strongest argument for free education is equal opportunity. When tuition fees are high, the choice of career depends on family income rather than talent. As a result, society loses many potential doctors, engineers and teachers simply because they could not pay.

Free higher education also benefits the economy as a whole. Graduates tend to earn higher salaries, which means they pay more tax over their lifetime. In addition, a well-educated workforce attracts international companies and encourages innovation.

Critics point out that free universities are a heavy burden on public budgets. However, this cost can be reduced by funding only accredited programmes and by asking graduates with high incomes to contribute later.

To sum up, free university education is not a luxury but an investment that pays back through fairness and economic growth.`,
C1: `Whether higher education should be funded by the state or by individual students is one of the most contested questions in public policy. In my view, university education should be free at the point of use, since the benefits it generates extend far beyond the individual graduate.

The most compelling argument concerns social mobility. Where tuition fees are high, access to prestigious degrees is largely determined by family wealth, and talent from disadvantaged backgrounds is wasted. Free tuition removes this financial barrier and allows ability, rather than income, to determine who succeeds.

Moreover, higher education functions as a public good. Graduates are more likely to be employed, to pay higher taxes and to participate actively in civic life. A society that invests in its universities is therefore investing in its own long-term prosperity.

Admittedly, abolishing fees places considerable pressure on public finances, and there is a risk that quality may decline if funding does not keep pace with demand. These concerns are legitimate, yet they argue for careful planning rather than for shifting the cost onto students.

In conclusion, free university education is ultimately a question of fairness and long-term economic strategy, and on both counts the case in its favour is persuasive.`
  } },
{ id: 'op3', type: 'opinion', diff: 'B2',
  title: 'Working from Home Permanently',
  q: 'Should companies allow employees to work from home permanently?',
  tr: 'Şirketlerin çalışanlarına kalıcı olarak evden çalışma imkânı sunması gerekip gerekmediğini değerlendir.',
  skills: ['İş hayatı kelimeleri', 'Dengeli argüman', 'Koşul cümleleri'],
  note: 'İş hayatı konularında “productivity, flexibility, collaboration” gibi kelimeler puanını yükseltir. Görüşünü koşullu (if/provided that) ifadelerle sınırlamak olgun bir yazım tarzıdır.',
  samples: {
B1: `After the pandemic, many people started to work from home. Some companies want their workers to come back to the office, but I think workers should be able to work from home if they want.

The first reason is time. Many workers spend two hours a day in traffic. If they work at home, they can use this time to rest or to be with their children.

The second reason is money. Workers do not pay for transport or lunch, and companies can rent smaller offices.

However, working at home is not good for every job. Factory workers and nurses must be at their workplace. Also, some people feel lonely at home.

In conclusion, I believe companies should give workers a choice. People who can do their job at home should have this right.`,
B2: `Since the pandemic, remote work has moved from being an exception to being a normal part of working life. In my opinion, companies should allow employees to work from home permanently, provided that the job can be done effectively outside the office.

The main advantage is flexibility. Employees who do not have to commute save time and money, and they can organise their day around their personal responsibilities. Studies suggest that this often leads to higher job satisfaction and lower stress levels.

Remote work can also benefit employers. Companies can reduce the cost of office space and recruit talented people from other cities or even other countries. Moreover, satisfied employees are less likely to leave, which lowers recruitment costs.

On the other hand, working from home can weaken teamwork and make it harder for new employees to learn from experienced colleagues. For this reason, a hybrid model with regular team days may be the best solution for many teams.

Overall, I believe that permanent remote work should be an option for employees whose roles allow it, because it increases both well-being and efficiency.`,
C1: `The rapid shift to remote work during the pandemic demonstrated that many jobs do not require a physical presence in an office. I would argue that companies should offer permanent home working to employees whose roles allow it, although this policy needs to be carefully designed.

The most significant benefit is the flexibility it gives to employees. Eliminating the daily commute frees up valuable time, reduces transport costs and allows people to balance their professional and family commitments more effectively. Unsurprisingly, many organisations report improved retention after introducing flexible arrangements.

From the employer's perspective, remote work widens the talent pool considerably. A firm based in one city can recruit specialists from anywhere, while simultaneously reducing its spending on office space. In highly competitive sectors, such flexibility has become a key factor in attracting skilled professionals.

Nevertheless, permanent remote work is not without risks. Informal learning, spontaneous collaboration and a shared company culture are difficult to maintain through a screen. Junior employees in particular may miss opportunities to observe and learn from experienced colleagues.

In conclusion, permanent home working should be offered as a right rather than imposed as a rule. Combined with regular in-person meetings, it can deliver the benefits of flexibility without sacrificing collaboration.`
  } },
{ id: 'op4', type: 'opinion', diff: 'B1',
  title: 'Learning Languages Early',
  q: 'Is it better to start learning a foreign language at an early age?',
  tr: 'Yabancı dil öğrenmeye küçük yaşta başlamanın daha iyi olup olmadığı hakkındaki görüşünü yaz.',
  skills: ['Kişisel örnek kullanma', 'Karşılaştırma yapıları', 'Neden-sonuç'],
  note: 'Bu konu kişisel deneyimle desteklenmeye çok uygundur. Ancak C1 seviyesinde kişisel anekdot yerine genel gözlemler ve araştırmalara atıf tercih edilir.',
  samples: {
B1: `Many parents want their children to learn English or another language. Some schools start teaching languages at the age of six. I think it is better to start learning a foreign language at an early age.

Firstly, young children learn new sounds easily. They can copy the pronunciation of a teacher, and they are not shy when they speak. Adults often have a strong accent.

Secondly, children have more time. If a child starts at six, he or she has many years to practise before university. Language learning needs a lot of time.

However, children also need a good teacher and fun lessons. If the lessons are boring, they will not like the language.

In conclusion, I believe that an early start is better, but the lessons must be interesting and enjoyable.`,
B2: `In today's globalised world, speaking a second language has become an essential skill. Many people therefore wonder when the best time to start learning is. In my view, starting at an early age offers clear advantages, as long as the teaching methods suit young learners.

To begin with, children are naturally good at imitating sounds. As a result, those who start early are more likely to develop natural pronunciation. They also tend to be less anxious about making mistakes, which encourages them to speak more.

Another advantage is the amount of exposure. A child who begins at the age of six has many years of practice before entering higher education or the job market. Since language learning is a long process, this extra time makes a significant difference.

However, an early start alone does not guarantee success. If lessons focus only on grammar rules and tests, children may lose interest. Games, songs and stories are far more effective at this age.

In conclusion, starting a foreign language early is beneficial, provided that the learning experience is enjoyable and meaningful.`,
C1: `The question of when children should begin learning a foreign language has attracted considerable attention from both parents and educators. On balance, I believe that an early start is advantageous, although its benefits depend heavily on the quality and intensity of instruction.

One of the most frequently cited advantages concerns pronunciation. Young learners appear to acquire the sound system of a new language more intuitively than adults, and they are generally less inhibited when speaking. This combination often results in more natural pronunciation and greater confidence.

An early start also maximises the total amount of exposure a learner receives. Since reaching an advanced level typically requires thousands of hours of practice, beginning in primary school gives learners a considerable head start before they face academic or professional demands.

It should be noted, however, that older learners have certain advantages of their own, such as stronger analytical skills and more effective learning strategies. Consequently, a late start is by no means a barrier to success, and an early start with only one hour of lessons a week may achieve very little.

In conclusion, an early start is beneficial, but only when it is supported by engaging teaching and regular, meaningful exposure to the language.`
  } },
{ id: 'op5', type: 'opinion', diff: 'C1',
  title: 'AI Grading Student Exams',
  q: 'Should artificial intelligence be used to grade student exams?',
  tr: 'Yapay zekânın öğrenci sınavlarını notlandırmak için kullanılması hakkındaki görüşünü yaz.',
  skills: ['Akademik ton', 'Nüanslı görüş', 'Etik argümanlar'],
  note: 'Yapay zekâ gibi tartışmalı konularda kesin “evet/hayır” yerine şartlı bir görüş (“only as a support tool”) savunmak akademik yazıda güçlü kabul edilir.',
  samples: {
B1: `Today, artificial intelligence can do many jobs, and some schools want to use it to grade exams. I think AI can help teachers, but it should not grade exams alone.

On the one hand, AI is very fast. It can check hundreds of multiple-choice tests in a few seconds. Teachers can use the extra time to prepare better lessons.

On the other hand, AI can make mistakes with essays and open questions. A student may write a creative answer, and the computer may not understand it. Also, students want to know why they got a low mark, and a teacher can explain this better.

In conclusion, I believe AI is useful for simple tests, but a teacher should always check important exams. People should make the final decision about a student's future.`,
B2: `Artificial intelligence is increasingly being used in education, and some institutions have started using it to mark exams. In my opinion, AI can be a valuable assistant for teachers, but it should not replace human judgement completely.

There are clear benefits to automated grading. AI systems can mark large numbers of tests quickly and consistently, which reduces teachers' workload. In addition, students can receive their results almost immediately, so they can identify their weaknesses while the topic is still fresh.

However, there are serious concerns about fairness. AI systems learn from existing data, and if this data contains bias, the system may unfairly reward certain writing styles. Furthermore, creative or unusual answers might be marked down simply because they do not match the patterns the system has learned.

Another issue is accountability. When a student disagrees with a grade, a teacher can explain the reasoning, whereas an AI system often cannot.

To conclude, AI should be used to support teachers by handling routine marking and providing quick feedback, while important decisions remain in human hands.`,
C1: `As artificial intelligence becomes more sophisticated, its use in assessment has moved from experiment to reality. While automated grading undoubtedly offers efficiency, I would argue that it should serve only as a support tool rather than as the final authority on students' work.

The case for AI grading rests primarily on speed and consistency. Unlike human examiners, an algorithm does not become tired or apply different standards at the end of a long marking session. For large-scale objective tests, this reliability is a genuine advantage, and it frees teachers to focus on instruction rather than administration.

The difficulties arise with tasks that require interpretation. Essays, projects and open-ended answers reward originality and critical thinking, qualities that are notoriously difficult to capture in a statistical model. There is also the risk that systems trained on historical data will reproduce existing biases, disadvantaging students whose language or style differs from the norm.

Equally important is the question of transparency. Students have a right to understand how their work has been judged, yet many AI systems function as black boxes whose decisions cannot easily be explained.

In conclusion, AI can play a useful role in marking routine tasks and generating rapid feedback, but decisions that shape students' futures should ultimately rest with accountable human examiners.`
  } },

/* ───────────── DISCUSSION ───────────── */
{ id: 'di1', type: 'discussion', diff: 'B1',
  title: 'Choosing School Subjects',
  q: 'Some people think students should choose their own subjects at school, while others believe the school should decide. Discuss both views and give your opinion.',
  tr: 'Öğrencilerin derslerini kendilerinin mi yoksa okulun mu seçmesi gerektiğine dair iki görüşü tartış ve kendi görüşünü belirt.',
  skills: ['İki tarafı dengeli sunma', 'On the one hand / On the other hand', 'Sonuçta görüş bildirme'],
  note: 'Discussion essay’de iki görüşe benzer uzunlukta yer vermek önemlidir. Kendi görüşünü sonuç paragrafında netleştir.',
  samples: {
B1: `Students study many subjects at school. Some people think students should choose their subjects, but other people believe the school should decide. Both views have good points.

On the one hand, students know what they like. If a student loves art, he or she will work harder in art lessons. Students who choose their subjects are often happier at school.

On the other hand, young students do not always know what is important for their future. For example, many students do not like maths, but they need it for many jobs. Schools have experienced teachers who can make good decisions.

In my opinion, the best idea is a mix. The school should decide the main subjects, such as maths and language, and students should choose some other subjects. This way, students learn the basics and also follow their interests.`,
B2: `The question of who should decide what students learn is often debated. Some people argue that students should be free to choose their own subjects, whereas others believe that schools are in a better position to make this decision.

Supporters of student choice claim that motivation is the key to successful learning. When students study subjects they are interested in, they tend to participate more actively and achieve better results. Choice also teaches young people to take responsibility for their decisions.

However, those who prefer a fixed curriculum point out that teenagers may not understand the long-term value of certain subjects. A student who drops mathematics at fourteen might later discover that it is required for the career they want. Schools, by contrast, can ensure that every student receives a balanced education.

In my view, both sides make valid points, so a combination of the two approaches works best. Core subjects such as mathematics, science and the native language should be compulsory, while students should be able to choose several elective courses according to their interests.`,
C1: `To what extent students should shape their own education is a question that divides educators and parents alike. While some maintain that young people should be free to choose their subjects, others contend that such decisions are better left to schools.

Advocates of student choice emphasise the link between autonomy and motivation. Learners who pursue subjects that genuinely interest them are more likely to engage deeply and persist when faced with difficulties. Moreover, making meaningful choices helps adolescents develop the independence they will need in higher education and the workplace.

Those who favour a prescribed curriculum, on the other hand, argue that adolescents often lack the foresight to make informed long-term decisions. Abandoning a subject such as mathematics or a foreign language at an early stage can close doors that are difficult to reopen later. A common curriculum also guarantees a shared foundation of knowledge, which is arguably essential in a democratic society.

On balance, I believe the most sensible approach is a structured form of choice. A compulsory core should guarantee essential knowledge, while a range of electives should allow students to explore their interests. In this way, schools can protect students' future options without suppressing their curiosity.`
  } },
{ id: 'di2', type: 'discussion', diff: 'C1',
  title: 'Automation and Manufacturing Jobs',
  q: 'Some people believe that automation will cause manufacturing jobs to disappear, while others think it will create new kinds of jobs. Discuss both views and give your opinion.',
  tr: 'Otomasyonun üretim işlerini yok edeceği ve yeni işler yaratacağı görüşlerini tartış, kendi görüşünü belirt.',
  skills: ['Üretim / sanayi kelimeleri', 'Akademik karşıt görüş sunumu', 'Kanıt temelli değerlendirme'],
  note: 'Bu konuda “reskilling, workforce, productivity, routine tasks” gibi terimler hem iş hem akademik bağlamda güçlü kelimelerdir.',
  samples: {
B1: `Today, many factories use robots and machines. Some people think these machines will take all the factory jobs. Other people believe that machines will create new jobs.

People who are worried say that a robot can work 24 hours a day and it does not need a salary. Because of this, companies may not need many workers. For example, some car factories now have only a few workers on the production line.

However, other people say that new technology also creates jobs. Someone must design, program and repair the robots. Factories also need people to control quality and to plan production.

In my opinion, machines will change factory jobs, but they will not end them. Workers should learn new skills, such as using computers and programming machines. Then they can find better and safer jobs.`,
B2: `Automation is transforming factories around the world, and opinions differ on what this means for workers. While some people fear that machines will replace most manufacturing jobs, others argue that automation will lead to new types of employment.

Those who are pessimistic point out that robots can work continuously, make fewer errors and do not require wages. As a result, many routine tasks on production lines, such as welding or packaging, are already being performed by machines. Workers without technical skills are particularly at risk.

On the other hand, optimists highlight the jobs that automation creates. Automated factories need engineers to design systems, technicians to maintain equipment and analysts to interpret production data. Furthermore, higher productivity can reduce prices, increase demand and allow companies to expand.

In my view, automation will not eliminate manufacturing employment, but it will change its nature significantly. The main challenge is to make sure that workers can move into the new roles. Governments and companies should therefore invest in training programmes so that nobody is left behind.`,
C1: `The rapid spread of industrial robots and intelligent software has revived an old debate about whether technology destroys or creates employment. Some predict that automation will make most manufacturing jobs obsolete, while others argue that it will generate new and better forms of work.

The pessimistic view is grounded in the economics of production. Machines can operate around the clock, maintain consistent quality and, once installed, cost far less than a human workforce. Consequently, routine and repetitive tasks have already been automated on a large scale, and workers whose skills are limited to such tasks face a genuine risk of displacement.

Optimists, however, point to historical evidence. Each previous wave of technological change eliminated certain occupations but ultimately created more jobs than it destroyed. Modern factories require engineers, maintenance specialists and data analysts, and the productivity gains of automation can stimulate demand across the wider economy.

In my opinion, both positions contain an element of truth: automation is unlikely to reduce the total amount of work, but it will profoundly reshape who does it. The decisive factor will be the speed and quality of reskilling. Without systematic investment in vocational education, the benefits of automation will be enjoyed by a few while its costs are borne by many.`
  } },
{ id: 'di3', type: 'discussion', diff: 'B2',
  title: 'Social Media and Relationships',
  q: 'Some people say that social media brings people closer together, while others think it makes people more isolated. Discuss both views and give your opinion.',
  tr: 'Sosyal medyanın insanları yakınlaştırdığı ve yalnızlaştırdığı görüşlerini tartış ve görüşünü belirt.',
  skills: ['Toplum konuları', 'Karşıtlık bağlaçları', 'Örnekle destekleme'],
  note: 'Tartışma essay’inde “Supporters of… claim / Critics argue…” gibi kalıplar iki tarafı nesnel biçimde sunmanı sağlar.',
  samples: {
B1: `Almost everyone uses social media today. Some people think it brings people closer, but others believe it makes people lonely.

On the one hand, social media helps us to stay in contact with friends and family. When my friend moved to another city, we continued to share photos and messages every day. People can also find new friends with the same hobbies.

On the other hand, some people spend hours looking at their phones and do not talk to the people around them. For example, at dinner, families sometimes look at their screens instead of talking. Some young people also feel sad when they compare their lives with other people's perfect photos.

In my opinion, social media is useful, but it cannot replace real meetings. We should use it to plan time together, not to stay alone at home.`,
B2: `Social media has become a central part of how people communicate. While some believe that these platforms bring people closer together, others argue that they actually make us more isolated.

Supporters of social media claim that it removes the barrier of distance. Families separated by migration can share daily moments, and old friends can reconnect after many years. Online communities also allow people with rare interests or health conditions to find support that may not exist in their local area.

Critics, however, argue that online interaction is often shallow. Scrolling through other people's posts is not the same as having a meaningful conversation. Moreover, constant comparison with carefully edited images can make users, especially teenagers, feel lonely and dissatisfied with their own lives.

In my view, social media itself is neither good nor bad; its effect depends on how it is used. When it is used to organise real meetings and maintain existing relationships, it brings people together. When it replaces face-to-face contact, it can increase isolation.`,
C1: `Few technologies have transformed social life as profoundly as social media. Yet there is little agreement about its overall impact: some regard it as a powerful means of connection, whereas others see it as a cause of growing isolation.

Proponents emphasise that social platforms have made distance almost irrelevant. Migrants can remain part of their families' daily lives, and individuals with niche interests or rare medical conditions can find communities of people who understand them. For many, these networks provide a sense of belonging that their immediate surroundings cannot offer.

Critics counter that the quantity of online contact often comes at the expense of its quality. Passive scrolling replaces conversation, and the carefully curated images that dominate many platforms encourage constant social comparison. Research has linked heavy use, particularly among adolescents, to loneliness and lower self-esteem.

In my judgement, the impact of social media depends less on the technology than on the patterns of use it encourages. Used actively, to sustain existing relationships and arrange real-world contact, it can strengthen social ties. Used passively, as a substitute for human interaction, it is likely to deepen isolation. The challenge, therefore, lies in promoting healthier habits rather than in rejecting the platforms altogether.`
  } },
{ id: 'di4', type: 'discussion', diff: 'B2',
  title: 'Public Transport or New Roads',
  q: 'Some people believe governments should spend money on public transport, while others think building new roads is more important. Discuss both views and give your opinion.',
  tr: 'Devletin toplu taşımaya mı yoksa yeni yollara mı yatırım yapması gerektiği konusundaki görüşleri tartış.',
  skills: ['Kamu politikası dili', 'Karşılaştırma', 'Öneri sunma'],
  note: 'Şehir ve çevre konularında “congestion, emissions, infrastructure” kelimeleri hem B2 hem C1 seviyesinde çok kullanışlıdır.',
  samples: {
B1: `Traffic is a big problem in many cities. Some people think the government should spend money on buses and trains. Other people say new roads are more important.

People who want more public transport say that one bus can carry fifty people, but one car usually carries only one or two. Buses and trains also produce less pollution.

People who want new roads say that many people live in villages and small towns where there are no trains. They need cars to go to work. Good roads are also important for trucks that carry food and products.

In my opinion, public transport is more important in big cities, but roads are necessary between towns. The government should spend money on both, but cities need more buses and metro lines.`,
B2: `Governments have limited budgets for transport, so they must decide how to spend them. Some people argue that investment should go mainly to public transport, while others believe that building and improving roads should be the priority.

Those in favour of public transport point out that it uses space and energy much more efficiently than private cars. A single metro line can carry tens of thousands of passengers every hour, reducing both congestion and air pollution. It also helps people who cannot afford a car to reach jobs and services.

On the other hand, supporters of road building argue that many regions are not suitable for trains or frequent bus services. In rural areas, a car is often the only practical option. Moreover, the economy depends on roads for transporting goods, and poor roads increase costs for businesses.

In my opinion, the answer depends on the area. In large cities, public transport should clearly receive most of the funding, while in rural regions well-maintained roads remain essential. A balanced national plan should take both needs into account.`,
C1: `How governments should allocate transport funding is a recurring political question. One camp argues that public transport deserves the lion's share of investment, while another insists that roads remain the backbone of a functioning economy.

The case for public transport rests largely on efficiency and sustainability. Rail and bus networks move large numbers of people using a fraction of the space and energy required by private vehicles. Investing in them can ease congestion, cut emissions and improve access to employment for those who cannot afford to drive.

Advocates of road investment, by contrast, highlight the realities of rural life and freight. Outside densely populated areas, demand is too dispersed to support frequent public services, and residents rely heavily on cars. Furthermore, the vast majority of goods are transported by lorry, so the condition of the road network directly affects business costs.

Ultimately, I believe that the debate presents a false choice. Urban areas would benefit most from public transport, whereas rural regions and freight corridors depend on roads. Funding should therefore be guided by local needs rather than by a single national priority, with a clear long-term shift towards cleaner forms of mobility.`
  } },
{ id: 'di5', type: 'discussion', diff: 'B1',
  title: 'Paid or Unpaid Internships',
  q: 'Some people think internships should always be paid, while others believe that the experience itself is enough. Discuss both views and give your opinion.',
  tr: 'Stajların ücretli olması gerektiği ve deneyimin tek başına yeterli olduğu görüşlerini tartış.',
  skills: ['Kariyer kelimeleri', 'Adalet argümanı', 'Görüş özetleme'],
  note: 'Staj ve kariyer konuları iş İngilizcesi pratiği için idealdir. “gain experience, cover expenses, exploitation” gibi ifadeleri doğru kullanmaya çalış.',
  samples: {
B1: `Many students do internships before they finish university. Some people think interns should always get money, but other people say that experience is enough.

People who support paid internships say that interns work hard like other workers. They often work eight hours a day, so they should get a salary. Also, some students cannot pay for transport and food without money.

People who support unpaid internships say that students learn a lot and the internship helps them to find a job later. Small companies sometimes cannot pay, but they can still teach students.

In my opinion, internships should be paid, even if the salary is small. If they are not paid, only students from rich families can do them. This is not fair.`,
B2: `Internships are an important step between education and employment. However, there is disagreement about whether interns should always be paid or whether the experience they gain is a sufficient reward.

Supporters of paid internships argue that interns often do real work that benefits the company. If a student completes useful tasks for several months, it is only fair that they receive a salary. In addition, unpaid positions exclude students who cannot afford to work for free, especially in expensive cities.

Others believe that the main value of an internship is the experience. Interns develop practical skills, build professional networks and improve their CVs. Some small businesses and non-profit organisations also claim that they could not offer internships at all if they had to pay a full salary.

In my view, internships should be paid at least enough to cover basic expenses. Otherwise, valuable opportunities will be available only to wealthy students, and talented young people from other backgrounds will be left behind.`,
C1: `Internships have become an almost essential stage in the transition from university to employment, yet their terms vary considerably. While some argue that every internship should be paid, others maintain that the experience gained is a reward in itself.

Those in favour of mandatory payment stress the principle that work deserves remuneration. Interns frequently carry out tasks that would otherwise be performed by paid staff, and offering them no salary risks turning a learning opportunity into a source of cheap labour. Unpaid placements also favour students whose families can support them, thereby reinforcing existing inequalities.

Opponents of mandatory pay, on the other hand, emphasise the developmental nature of internships. They contend that interns receive training, mentoring and professional contacts that are worth more than a modest salary. Small organisations, in particular, may simply withdraw from offering placements if they are required to pay.

On balance, I believe that internships should be paid, at least at a level that covers living costs. Although the learning experience is valuable, it cannot justify a system in which access to professional careers depends on the ability to work without income.`
  } },

/* ───────────── ADVANTAGES & DISADVANTAGES ───────────── */
{ id: 'ad1', type: 'advantages', diff: 'B1',
  title: 'Online Learning',
  q: 'What are the advantages and disadvantages of online learning?',
  tr: 'Çevrim içi eğitimin avantajlarını ve dezavantajlarını açıkla.',
  skills: ['Avantaj/dezavantaj kalıpları', 'Eğitim kelimeleri', 'Dengeli sonuç'],
  note: 'Avantaj ve dezavantajları ayrı paragraflarda toplamak organizasyon puanını yükseltir. Sonuçta kısa bir değerlendirme yapmayı unutma.',
  samples: {
B1: `Online learning became very popular in the last few years. Many students now take courses on the internet. Online learning has both advantages and disadvantages.

The first advantage is that students can study at any time and in any place. For example, a student who works during the day can watch lessons in the evening. Another advantage is the cost. Online courses are often cheaper, and students do not pay for transport.

However, there are also some disadvantages. Students can feel lonely because they do not see their classmates. Also, it is easy to lose concentration at home because of the phone or the television. Some students do not have a good internet connection.

In conclusion, online learning is useful and flexible, but students need to be disciplined. I think it works best together with some face-to-face lessons.`,
B2: `Over the past few years, online learning has grown from a minor alternative into a mainstream form of education. Like any method of teaching, it has both clear benefits and important limitations.

The greatest advantage of online learning is flexibility. Learners can follow courses at their own pace and fit their studies around work or family responsibilities. In addition, online platforms give people in remote areas access to high-quality courses that would otherwise be unavailable to them. Costs are also lower, since there is no need to travel or move to another city.

On the other hand, online learning demands a high level of self-discipline. Without a fixed timetable and a teacher in the room, many students find it hard to stay motivated, and dropout rates are often high. Furthermore, learners miss the informal discussions with classmates that make education a social experience. Practical subjects such as engineering or medicine are also difficult to teach entirely online.

In conclusion, online learning offers valuable flexibility and access, but it suits independent learners best. A blended approach that combines online and classroom teaching may offer the advantages of both.`,
C1: `The rapid expansion of digital platforms has made online learning a central feature of contemporary education. While it has widened access to knowledge on an unprecedented scale, it also presents challenges that should not be underestimated.

The principal advantage of online learning lies in its flexibility. Learners can study at a time and pace that suit them, which makes education compatible with full-time employment and family commitments. Moreover, geography is no longer a barrier: a student in a small town can follow courses designed by world-leading institutions, often at a fraction of the traditional cost.

These benefits, however, come with notable drawbacks. Online study places heavy demands on learners' self-regulation, and in the absence of a structured environment, motivation frequently declines. The lack of spontaneous interaction with peers and instructors can also make learning feel isolating, while disciplines that depend on hands-on practice cannot easily be transferred to a screen. Finally, unequal access to reliable internet connections means that online learning may widen, rather than narrow, existing educational gaps.

In conclusion, online learning is a powerful tool, but not a universal solution. Its full potential is most likely to be realised in blended models that combine digital flexibility with the structure and human contact of the classroom.`
  } },
{ id: 'ad2', type: 'advantages', diff: 'B1',
  title: 'Living in a Big City',
  q: 'What are the advantages and disadvantages of living in a big city?',
  tr: 'Büyük şehirde yaşamanın avantajlarını ve dezavantajlarını yaz.',
  skills: ['Günlük yaşam kelimeleri', 'Karşıtlık', 'Somut örnekler'],
  note: 'Günlük yaşam konuları B1 için idealdir; B2 ve C1 seviyesine çıkmak için “cost of living, amenities, quality of life” gibi kalıplara geçmeyi dene.',
  samples: {
B1: `Millions of people live in big cities like Istanbul, London or New York. Life in a big city has many advantages, but it also has some disadvantages.

One advantage is that there are many jobs in big cities. Young people often move to cities to find work. Another advantage is that cities have good hospitals, universities, museums and cinemas, so there are many things to do.

However, big cities also have problems. Life is expensive, and rents are very high. There is a lot of traffic, so people spend a lot of time on the road. The air is often dirty, and it can be noisy at night.

In conclusion, living in a big city is exciting and gives people many opportunities. However, it can also be stressful and expensive. I think it is a good choice for young people who want to build a career.`,
B2: `More than half of the world's population now lives in cities, and this number continues to grow. Although city life offers many opportunities, it also brings a number of serious challenges.

The main advantage of living in a big city is the range of opportunities it provides. Large cities are home to most major companies, so it is usually easier to find a well-paid job. Residents also have access to better healthcare, top universities and a wide variety of cultural activities, from concerts to international restaurants.

On the other hand, the cost of living in large cities is often extremely high. A large part of people's income goes on rent, which makes it difficult for young people to save money. In addition, heavy traffic, crowded public transport and air pollution can affect both physical and mental health.

To sum up, big cities offer excellent career and lifestyle opportunities, but they come at a price. Whether city life is the right choice depends largely on a person's priorities and stage of life.`,
C1: `Urbanisation is one of the defining trends of the modern era, with a steadily growing share of the global population choosing to live in major cities. This choice brings considerable rewards, but it also involves costs that are not always visible at first.

The most significant advantage of city life is the concentration of opportunity. Large cities attract investment, which generates a wide range of jobs and higher average salaries. They also offer superior amenities, including specialised hospitals, leading universities and a vibrant cultural scene, which together contribute to a stimulating environment, particularly for young professionals.

Nevertheless, these benefits are offset by several drawbacks. Housing costs in major cities have risen far faster than incomes, forcing many residents to spend a disproportionate share of their earnings on rent or to live far from their workplace. Long commutes, overcrowding and poor air quality further reduce quality of life, while the fast pace of urban living can contribute to stress and a sense of anonymity.

In conclusion, the big city remains attractive because of the opportunities it offers, yet these opportunities come at a considerable financial and personal cost. For many, the ideal solution may lie in medium-sized cities that combine reasonable living costs with a good range of services.`
  } },
{ id: 'ad3', type: 'advantages', diff: 'B2',
  title: 'Robots in Factories',
  q: 'What are the advantages and disadvantages of using robots in factories?',
  tr: 'Fabrikalarda robot kullanmanın avantaj ve dezavantajlarını açıkla.',
  skills: ['Üretim İngilizcesi', 'Teknik açıklama', 'Neden-sonuç bağlaçları'],
  note: '“production line, efficiency, maintenance, initial investment” gibi üretim terimlerini doğru bağlamda kullanmak bu konuda kelime puanını yükseltir.',
  samples: {
B1: `Many factories now use robots on their production lines. Robots can be very useful, but they also have some disadvantages.

The first advantage is that robots can work all day and night. They do not get tired, so factories can produce more products. Robots also make fewer mistakes than people, and the quality of the products is better. In addition, robots can do dangerous jobs, for example, painting cars or lifting heavy parts.

However, robots are very expensive to buy. Small factories often cannot pay for them. Robots also need repairs and special technicians. The biggest disadvantage is that some workers lose their jobs because a robot can do their work.

In conclusion, robots help factories to produce more and work more safely, but they are expensive and can reduce jobs. Companies should train their workers to work with robots.`,
B2: `Industrial robots have become a common sight in modern factories, from car plants to food processing facilities. While they bring significant benefits to manufacturers, their use also raises some important concerns.

One major advantage of robots is their productivity. They can operate continuously without breaks, which increases output and shortens delivery times. Robots also perform tasks with great precision, so the number of defective products falls. Moreover, they can take over dangerous jobs, such as welding or handling chemicals, which reduces the number of workplace accidents.

However, there are also disadvantages. The initial investment in robotic systems is very high, and smaller manufacturers may not be able to afford it. Robots also require regular maintenance and skilled technicians, which adds to the costs. Perhaps most importantly, automation can lead to job losses among workers who perform routine tasks.

In conclusion, robots can make factories more efficient and safer, but they require large investments and can affect employment. Companies that introduce robots should also invest in training their employees for new roles.`,
C1: `The adoption of industrial robots has accelerated considerably in recent years, transforming production processes across a wide range of sectors. Although robotics offers manufacturers substantial gains, it also involves financial and social trade-offs.

The advantages are most evident in terms of productivity and quality. Robots can operate around the clock with a level of precision that human workers cannot consistently match, resulting in higher output and lower defect rates. In addition, assigning hazardous tasks such as welding, painting or heavy lifting to machines significantly improves occupational safety, which in turn reduces costs related to injuries and absenteeism.

Nonetheless, the disadvantages are considerable. Robotic systems require a substantial initial investment, and their return depends on stable, high-volume demand, which smaller firms may not have. Furthermore, automated lines depend on specialised maintenance and programming expertise, so a shortage of qualified technicians can quickly lead to costly downtime. The social impact is equally significant, since workers performing routine tasks are the most vulnerable to displacement.

In conclusion, robots offer manufacturers a powerful means of improving efficiency and safety, but their benefits are unevenly distributed. Their introduction should therefore be accompanied by careful financial planning and serious investment in the reskilling of the existing workforce.`
  } },
{ id: 'ad4', type: 'advantages', diff: 'B1',
  title: 'Part-time Jobs for Students',
  q: 'What are the advantages and disadvantages of having a part-time job while studying?',
  tr: 'Okurken yarı zamanlı bir işte çalışmanın avantaj ve dezavantajlarını yaz.',
  skills: ['Kişisel deneyim', 'Zaman yönetimi kelimeleri', 'Sonuçta öneri'],
  note: 'Bu konu kişisel örneklerle zenginleştirilebilir. B2 ve C1 örneklerinde “time management, academic performance” gibi ifadelerin nasıl kullanıldığına bak.',
  samples: {
B1: `Many university students have a part-time job. They work in cafés, shops or offices after their lessons. This has some advantages and some disadvantages.

The first advantage is money. Students can pay for their books, transport and free-time activities. They do not need to ask their parents for money every week. Another advantage is experience. Students learn how to work in a team and how to talk to customers.

However, working and studying at the same time is not easy. Students can feel very tired, and they may not have enough time to study for exams. Some students also miss lessons because of their work.

In conclusion, a part-time job can be very useful for students, but they should not work too many hours. Their studies must come first.`,
B2: `For many students, combining university studies with a part-time job has become a necessity rather than a choice. This arrangement offers several benefits, but it can also create serious difficulties.

The most obvious advantage is financial independence. Earning their own money allows students to cover living expenses and reduces the pressure on their families. In addition, part-time work helps students develop valuable skills such as time management, communication and teamwork. These skills, together with work experience on a CV, can make graduates more attractive to employers.

On the other hand, working while studying can have a negative impact on academic performance. Students who work long hours often have less time to prepare for classes and may feel exhausted during exams. They may also miss out on social activities and university events, which are an important part of student life.

In conclusion, a part-time job can be a valuable experience, as long as the working hours are reasonable. Students should choose flexible jobs that do not interfere with their main goal, which is their education.`,
C1: `Rising living costs have made part-time employment an increasingly common feature of university life. While working during one's studies can be highly beneficial, it also carries risks that students should weigh carefully.

On the positive side, a part-time job provides a degree of financial independence that can relieve both students and their families of considerable pressure. Beyond the income itself, employment offers an opportunity to develop transferable skills such as time management, customer communication and problem solving. Employers frequently value such experience, as it indicates reliability and an understanding of workplace expectations.

However, the demands of paid work can easily come into conflict with academic commitments. Students who work long or irregular hours often struggle to keep up with reading and assignments, and chronic fatigue can undermine their performance in examinations. There is also an opportunity cost, since time spent at work cannot be invested in internships, research projects or extracurricular activities that may be more relevant to a future career.

In conclusion, part-time work can enrich the university experience, provided that it remains secondary to academic goals. Ideally, students should seek flexible positions, preferably related to their field of study, that complement rather than compromise their education.`
  } },
{ id: 'ad5', type: 'advantages', diff: 'C1',
  title: 'Electric Cars',
  q: 'Discuss the advantages and disadvantages of switching to electric cars.',
  tr: 'Elektrikli araçlara geçişin avantaj ve dezavantajlarını tartış.',
  skills: ['Çevre ve teknoloji kelimeleri', 'Nüanslı değerlendirme', 'Akademik bağlaçlar'],
  note: 'C1 seviyesinde “lifecycle emissions, infrastructure, upfront cost” gibi terimlerle dezavantajları da teknik olarak doğru anlatmak gerekir.',
  samples: {
B1: `Electric cars are becoming more popular around the world. Many governments want people to buy them. Electric cars have advantages, but they also have some problems.

The biggest advantage is that electric cars do not produce smoke. This means the air in cities can be cleaner. Electric cars are also quiet, and charging them is usually cheaper than buying petrol.

However, electric cars are still expensive to buy. Many families cannot pay so much money for a new car. Another problem is charging. In some towns, there are not many charging stations, and charging a car takes longer than filling it with petrol.

In conclusion, electric cars are good for the environment and cheap to use, but they are expensive and charging can be difficult. I think they will become more common when prices fall.`,
B2: `Electric vehicles are often presented as the future of transport, and their sales are rising quickly in many countries. However, the switch from petrol and diesel cars has both clear benefits and some important disadvantages.

The main advantage of electric cars is environmental. Since they produce no exhaust emissions, they can significantly improve air quality in cities. In addition, running costs are generally lower, because electricity is cheaper than fuel and electric motors need less maintenance. Many drivers also appreciate how quiet and smooth these cars are.

On the other hand, electric cars are still more expensive to buy than conventional ones, which makes them unaffordable for many people. Charging infrastructure is another concern, especially in rural areas and for people who live in apartments without private parking. Furthermore, producing batteries requires large amounts of energy and raw materials, so electric cars are not completely free of environmental impact.

In conclusion, electric cars offer real benefits for public health and the environment, but problems with cost and charging must be solved before they can fully replace traditional vehicles.`,
C1: `The transition to electric vehicles has become a central element of climate policy in many countries. Although this shift promises significant environmental and economic benefits, it also raises practical and ethical questions that cannot be ignored.

The most frequently cited advantage is the elimination of tailpipe emissions. In dense urban areas, where traffic is a major source of air pollution, the widespread adoption of electric vehicles could bring substantial improvements in public health. Electric cars also tend to be cheaper to run, as electricity costs less than fuel per kilometre and electric drivetrains contain far fewer moving parts that require maintenance.

Nevertheless, several drawbacks remain. The upfront cost of electric vehicles is still considerably higher than that of comparable conventional models, which raises concerns about fairness if low-income households are excluded from the transition. Charging infrastructure is unevenly distributed, and the environmental benefit depends heavily on how the electricity is generated. Moreover, battery production relies on the extraction of minerals such as lithium and cobalt, a process associated with significant ecological and social costs.

In conclusion, electric cars represent an important step towards cleaner transport, but they are not a complete solution in themselves. Their benefits will be maximised only if the transition is accompanied by renewable electricity, responsible mining practices and policies that make them accessible to all.`
  } },

/* ───────────── PROBLEM & SOLUTION ───────────── */
{ id: 'ps1', type: 'problem', diff: 'B1',
  title: 'Traffic Congestion',
  q: 'Traffic congestion is a serious problem in many cities. What are the causes, and what solutions can you suggest?',
  tr: 'Şehirlerdeki trafik sıkışıklığının nedenlerini açıkla ve çözüm önerileri sun.',
  skills: ['Problem tanımlama', 'Öneri yapıları (should, could)', 'Somut çözümler'],
  note: 'Problem-çözüm essay’inde her çözümün hangi nedene cevap verdiğini göstermek mantıksal akışı güçlendirir.',
  samples: {
B1: `In many cities, roads are full of cars every morning and evening. Traffic jams waste people's time and make the air dirty. There are several reasons for this problem, but there are also some solutions.

The main reason is that too many people use their own cars. Public transport is sometimes slow or crowded, so people prefer to drive. Also, cities are growing quickly, and the roads are not big enough.

The first solution is better public transport. If buses and metros are fast, cheap and comfortable, more people will leave their cars at home. Secondly, cities can build bicycle lanes. Cycling is healthy and does not cause traffic. Finally, companies can let some workers start work at different times.

In conclusion, traffic is a big problem, but cities can reduce it with better public transport, bicycle lanes and flexible working hours.`,
B2: `Traffic congestion has become one of the most frustrating aspects of urban life. It wastes time, increases pollution and costs the economy billions every year. Fortunately, there are several practical ways to reduce it.

The main cause of congestion is the growing number of private cars. As cities expand and incomes rise, more people choose to drive, especially when public transport is unreliable. Poor urban planning also plays a role, since many people live far from their workplaces.

To tackle this problem, cities should first invest in fast and affordable public transport. When metro and bus services are reliable, many drivers are willing to switch. Secondly, local authorities could introduce congestion charges in city centres, as London and Stockholm have done. In addition, encouraging flexible working hours and remote work can spread traffic more evenly throughout the day.

In conclusion, traffic congestion is a complex problem that requires a combination of solutions. Improving public transport, making driving in city centres more expensive and changing working patterns can together make our cities much easier to move around.`,
C1: `Traffic congestion is a chronic feature of modern cities, imposing heavy costs in terms of lost time, reduced productivity and deteriorating air quality. Addressing it effectively requires an understanding of its underlying causes rather than simply building more roads.

At the root of the problem lies the dominance of the private car. Rising incomes and urban sprawl have encouraged car ownership, while underinvestment in public transport has left many residents with few practical alternatives. Paradoxically, expanding road capacity often makes the situation worse in the long run, as new roads tend to attract additional traffic.

A more sustainable strategy would combine investment and regulation. Above all, cities need frequent, reliable and affordable public transport that can compete with the car in terms of convenience. This should be complemented by measures that reflect the true cost of driving, such as congestion charges or limits on parking in central areas. Longer-term solutions include mixed-use urban planning, which reduces the distance between homes and workplaces, and the promotion of flexible working arrangements.

In conclusion, congestion cannot be solved by any single policy. Only a coordinated approach that makes alternatives to the car genuinely attractive, while discouraging unnecessary car use, is likely to deliver lasting improvement.`
  } },
{ id: 'ps2', type: 'problem', diff: 'B2',
  title: 'Plastic Waste',
  q: 'Plastic waste is damaging the environment. What can individuals, companies and governments do to solve this problem?',
  tr: 'Plastik atık sorununu çözmek için bireylerin, şirketlerin ve devletlerin neler yapabileceğini açıkla.',
  skills: ['Çevre kelimeleri', 'Paydaşlara göre organizasyon', 'Öneri kalıpları'],
  note: 'Çözümleri “individuals / companies / governments” başlıklarına göre paragraflara ayırmak çok net bir organizasyon sağlar.',
  samples: {
B1: `Plastic is everywhere in our lives. We use plastic bags, bottles and packages every day. However, plastic waste is a big problem for the environment, especially for the sea and animals.

Individuals can help in many ways. For example, they can carry cloth bags when they go shopping and use bottles that they can fill again. They should also recycle plastic at home.

Companies also have an important role. They can use less plastic in their packages and produce products with paper or glass.

Finally, governments should make laws. They can ban plastic bags or ask shops to charge money for them. They can also build more recycling centres.

In conclusion, plastic waste is a serious problem, but we can reduce it if people, companies and governments work together.`,
B2: `Every year, millions of tonnes of plastic end up in rivers and oceans, where they harm wildlife and enter the food chain. Solving this problem requires action at every level of society.

Individuals can make a difference through their daily choices. Using reusable bags, bottles and containers can significantly reduce the amount of single-use plastic a household throws away. Sorting waste correctly also makes recycling more effective.

However, personal choices are not enough on their own. Companies produce most plastic packaging, so they should redesign their products to use less plastic or switch to recyclable and biodegradable materials. Some supermarkets have already introduced refill stations, which is a positive example.

Governments, in turn, should create the right rules and incentives. Taxes on plastic bags, bans on certain single-use items and deposit schemes for bottles have proved successful in several countries. Investment in modern recycling facilities is also essential.

In conclusion, plastic pollution is a shared problem that needs shared solutions. If individuals, businesses and governments all take responsibility, the amount of plastic waste can be reduced dramatically.`,
C1: `Plastic has become indispensable to modern life, yet its durability, once considered its greatest strength, has turned it into a major environmental threat. Tackling plastic waste effectively requires coordinated action from individuals, businesses and governments.

At the individual level, consumers can reduce their reliance on single-use plastics by adopting reusable alternatives and sorting their waste responsibly. While such changes may seem minor, their cumulative effect can be significant, particularly when they shift social norms and influence consumer demand.

Nevertheless, it would be unrealistic to place the main burden on consumers. Manufacturers and retailers determine how products are packaged, and they are therefore best placed to reduce plastic at its source. Redesigning packaging, investing in recyclable materials and expanding refill systems are measures that can achieve far greater reductions than individual behaviour alone.

Governments play a decisive role in creating the framework within which these changes occur. Extended producer responsibility schemes, which make companies financially responsible for the waste their products generate, provide a strong incentive for innovation. Bans on avoidable single-use items, deposit-return systems and investment in recycling infrastructure can further accelerate progress.

In conclusion, plastic pollution cannot be solved through individual goodwill alone. Lasting change depends on a combination of responsible consumption, corporate innovation and well-designed public policy.`
  } },
{ id: 'ps3', type: 'problem', diff: 'B1',
  title: 'Stress among University Students',
  q: 'Many university students suffer from stress. What are the main causes, and what can be done to help them?',
  tr: 'Üniversite öğrencilerindeki stresin nedenlerini açıkla ve öğrencilere nasıl yardım edilebileceğini öner.',
  skills: ['Duygu ve sağlık kelimeleri', 'Neden açıklama', 'Öneri sunma'],
  note: 'Hassas konularda empati gösteren ama nesnel kalan bir ton kullanmak önemlidir. Çözümleri hem bireysel hem kurumsal düzeyde ver.',
  samples: {
B1: `University life is exciting, but many students feel stressed. This is a big problem because stress can make students ill and unhappy.

There are several causes of stress. Students have many exams and projects, and they want to get high marks. Some students also worry about money because life in the city is expensive. Others feel lonely because they live far from their families.

Universities can help students in different ways. They can offer free meetings with a psychologist. They can also organise clubs and sports activities so that students can make friends. Teachers can give exam dates early, so students can plan their time.

Students can also help themselves. They should sleep well, do sport and talk to friends when they have problems.

In conclusion, student stress is a serious problem, but universities and students can reduce it together.`,
B2: `Stress has become a common part of university life, and for many students it seriously affects their health and academic performance. To deal with this problem, it is important to understand its causes and find effective ways to support students.

One major cause of stress is academic pressure. Students often face several deadlines and exams at the same time, and they worry that their grades will determine their future careers. Financial difficulties are another source of anxiety, as rising rents force many students to work while they study. In addition, students who move to a new city may feel isolated.

Universities can do a great deal to help. First of all, they should provide free and easily accessible counselling services. Secondly, better coordination between departments could prevent too many exams from being scheduled in the same week. Student clubs and mentoring programmes can also help newcomers build social connections.

At the same time, students can learn practical strategies such as time management, regular exercise and asking for help early.

In conclusion, student stress is a serious issue, but it can be reduced through a combination of institutional support and healthy personal habits.`,
C1: `Concern about the mental health of university students has grown considerably in recent years, with many reporting high levels of stress and anxiety. Addressing this issue requires both an understanding of its causes and a commitment to systematic support.

Academic pressure is perhaps the most obvious factor. Competitive job markets have raised the stakes of every assessment, and the clustering of deadlines can leave students feeling overwhelmed. Financial strain compounds the problem, as rising living costs push many students into part-time work that reduces the time available for study and rest. For those who have left home for the first time, loneliness can further undermine their well-being.

Universities are well placed to respond. Accessible counselling services, ideally without long waiting lists, should be regarded as an essential part of student provision rather than an optional extra. Institutions can also reduce avoidable pressure by coordinating assessment schedules and offering clear guidance on workload. Peer mentoring schemes and inclusive social activities can help new students build a support network.

Students themselves can benefit from developing coping strategies, including effective time management, regular physical activity and the willingness to seek help at an early stage.

In conclusion, student stress is not an inevitable part of higher education. With well-designed institutional support and healthier personal habits, it can be substantially reduced.`
  } },
{ id: 'ps4', type: 'problem', diff: 'C1',
  title: 'The Skills Gap',
  q: 'Many employers say that university graduates do not have the skills that industry needs. Why is this happening, and how can the problem be solved?',
  tr: 'Mezunların sektörün ihtiyaç duyduğu becerilere sahip olmaması (beceri açığı) sorununun nedenlerini ve çözümlerini açıkla.',
  skills: ['Eğitim-sanayi ilişkisi', 'Akademik problem analizi', 'Paydaş önerileri'],
  note: '“skills gap, employability, curriculum, work-based learning” gibi ifadeler bu konunun anahtar kavramlarıdır.',
  samples: {
B1: `Many companies say that new graduates are not ready for work. They know a lot of theory, but they do not have enough practical skills. This is called the skills gap.

One reason is that university lessons are often based on books and exams. Students do not practise real tasks. Also, technology changes very quickly, and universities cannot change their programmes fast enough. Some students also do not learn soft skills, such as teamwork and communication.

There are some solutions. Universities and companies should work together. Companies can offer internships, and engineers from industry can teach some lessons. Universities can also give more projects and teamwork in their courses.

In conclusion, the skills gap is a problem for students and companies. If universities and industry cooperate, graduates will be better prepared for their jobs.`,
B2: `Employers frequently complain that university graduates lack the practical skills required in the workplace. This so-called skills gap is a problem for companies, which must spend time and money on training, and for graduates, who may struggle to find suitable jobs.

There are several reasons for this gap. Many university programmes still focus mainly on theory and written exams, so students have few opportunities to apply their knowledge to real problems. In addition, technology is changing so quickly that course content can become outdated within a few years. Soft skills, such as communication and teamwork, are also rarely taught in a systematic way.

To solve this problem, closer cooperation between universities and industry is essential. Companies could offer more internships and work on joint projects with students. Universities, in turn, should update their programmes regularly with input from employers and include more project-based learning. Finally, students themselves should take advantage of online courses and certificates to keep their skills up to date.

In conclusion, the skills gap can be reduced if education and industry work together and students take an active role in their own development.`,
C1: `Employers across many sectors report that graduates, despite their qualifications, often lack the competencies needed to perform effectively at work. This skills gap imposes costs on businesses and undermines the employability of young people, so its causes deserve careful examination.

One underlying cause is the structure of many university programmes. Curricula that rely heavily on lectures and written examinations reward the reproduction of knowledge rather than its application, leaving students with limited experience of solving open-ended, real-world problems. The pace of technological change further complicates matters, as institutions with lengthy approval procedures struggle to update their content quickly enough. Meanwhile, interpersonal and organisational skills are frequently assumed rather than explicitly taught.

Closing the gap requires a more integrated relationship between education and industry. Work-based learning, including internships, apprenticeships and industry-sponsored projects, allows students to develop practical competence while still in education. Advisory boards made up of employers can help universities keep their curricula relevant, while project-based assessment encourages teamwork and problem solving. Companies, for their part, should recognise that training is a shared responsibility rather than a task to be delegated entirely to universities.

In conclusion, the skills gap is not simply a failure of graduates but a symptom of insufficient coordination between education and employment. Sustained cooperation between the two is the most promising way to address it.`
  } },
{ id: 'ps5', type: 'problem', diff: 'B2',
  title: 'Food Waste',
  q: 'A large amount of food is wasted every day. Why does this happen, and what can be done about it?',
  tr: 'Her gün büyük miktarda gıdanın neden israf edildiğini açıkla ve çözüm önerileri sun.',
  skills: ['Günlük yaşam ve çevre', 'Neden-çözüm eşleştirme', 'Sayısal ifadeler'],
  note: 'Gıda israfında üretim, market ve ev olmak üzere farklı aşamaları ayırt etmek, analizini daha derin gösterir.',
  samples: {
B1: `Every day, people throw away a lot of food. This is a big problem because many people in the world do not have enough to eat. Food waste also harms the environment.

There are several reasons for food waste. Many people buy more food than they need, especially when there are special offers in supermarkets. Some people do not understand the dates on food packages and throw away food that is still good. Restaurants also cook too much food.

We can solve this problem in different ways. People should make a shopping list and buy only what they need. They can also use leftovers to cook new meals. Supermarkets and restaurants can give extra food to people who need it.

In conclusion, food waste is a serious problem, but small changes at home and in shops can make a big difference.`,
B2: `It is estimated that around one third of the food produced in the world is never eaten. This waste is not only morally troubling at a time when millions go hungry, but it also wastes water, energy and land.

Food is wasted at every stage of the supply chain. Supermarkets often reject fruit and vegetables that do not look perfect, and special offers encourage customers to buy more than they need. At home, many people misunderstand date labels and throw away food that is still safe to eat. Restaurants, meanwhile, frequently serve portions that are too large.

There are several practical solutions. Households can plan their meals, write shopping lists and learn to use leftovers creatively. Supermarkets could sell imperfect produce at lower prices and donate unsold food to charities. Governments, in turn, could make date labels clearer and support food-sharing apps that connect businesses with people in need.

In conclusion, food waste is a problem that affects the whole supply chain, so everyone has a role to play. With better planning and cooperation, a large proportion of this waste could be avoided.`,
C1: `Estimates suggest that roughly a third of all food produced globally is lost or wasted. In a world where hunger remains widespread, this represents not only an economic loss but also a serious ethical and environmental failure.

The causes of food waste are distributed throughout the supply chain. Retailers impose strict cosmetic standards that lead to perfectly edible produce being discarded before it ever reaches the shelves, while promotions such as multi-buy offers encourage over-purchasing. In households, confusion between "best before" and "use by" labels results in large quantities of safe food being thrown away. The hospitality sector contributes further through oversized portions and inaccurate demand forecasting.

Addressing the problem therefore requires measures at every stage. Retailers could relax cosmetic standards, sell imperfect produce at reduced prices and establish partnerships with food banks for surplus stock. Clearer labelling regulations would help consumers make better decisions, while public awareness campaigns could promote meal planning and the use of leftovers. Digital platforms that redistribute surplus food from restaurants and shops have also shown considerable promise.

In conclusion, food waste is a systemic problem that cannot be solved by consumers alone. Coordinated action by producers, retailers, policymakers and households offers the most realistic path to substantial reductions.`
  } }
];
