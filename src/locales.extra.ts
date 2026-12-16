/**
 * Motivation ("why / real-life example / what it gives us") and the step-by-step
 * calculation panels. Merged into the main dictionaries in locales.ts.
 */
export const extraDictionaries = {
  uz: {
    whyTitle: 'Bu mavzu nima uchun kerak',
    whyNeed: 'Nega kerak?',
    whyExample: 'Hayotiy misol',
    whyBenefit: 'Bizga nima beradi?',
    'adc.need':
      'Kompyuter faqat sonlarni saqlay va qayta ishlay oladi. Ovoz, harorat, yorug‘lik esa uzluksiz o‘zgaradi. ADC (analog-raqamli o‘zgartirgich) shu uzluksiz kattalikni sonlar ketma-ketligiga aylantiradi.',
    'adc.example':
      'Telefon mikrofoni: ovozingiz — havo bosimining to‘lqini. Audio odatda soniyasiga 44 100 yoki 48 000 marta o‘lchanadi va har bir o‘lchov 16 bitli son bilan yoziladi. Ovozli xabar aynan shu sonlardan iborat. Raqamli termometr ham xuddi shunday ishlaydi.',
    'adc.benefit':
      'Namunalash chastotasi va bit sonini to‘g‘ri tanlashni o‘rgatadi: kam namuna — signal buziladi (aliasing), kam bit — yaxlitlash xatosi katta, ortiqcha — xotira isrof. Ma’lumot hajmini hisoblashga yordam beradi: 44 100 × 16 = 705 600 bit ≈ 88 kB — bir kanalli ovozning 1 soniyasi.',
    'information.need':
      'Ma’lumotni solishtirish, siqish va uzatish uchun xabarda “qancha axborot” borligini son bilan o‘lchash kerak. Entropiya bu sonni bitlarda beradi: natija qanchalik oldindan aytib bo‘lmas bo‘lsa, axborot shuncha ko‘p.',
    'information.example':
      'Ob-havo: cho‘lda “ertaga quyoshli” degan xabar deyarli yangilik emas (ehtimoli juda yuqori). Havosi tez o‘zgaradigan shaharda xuddi shu xabar ko‘proq axborot beradi. O‘zaro axborot esa, masalan, darsga qatnashish va imtihon natijasi qanchalik bog‘liqligini ko‘rsatadi.',
    'information.benefit':
      'Entropiya — mustaqil belgilarni yo‘qotishsiz kodlashda bir belgiga o‘rtacha kerak bo‘ladigan bitlarning quyi chegarasi. Shu bilan faylni ko‘pi bilan qanchaga siqish mumkinligini baholaymiz. O‘zaro axborot ikki belgining bog‘liqlik kuchini o‘lchaydi (aloqa kanallari, ma’lumotlar tahlili).',
    'shannon-fano.need':
      'Har bir harfga bir xil uzunlikdagi kod (masalan, 8 bit) berilsa, ko‘p uchraydigan harflar ham shuncha joy egallaydi. O‘zgaruvchan uzunlikli kod tez-tez uchraydigan belgilarga qisqa kod berib, joyni tejaydi.',
    'shannon-fano.example':
      'Morze alifbosida ko‘p uchraydigan E harfi bitta nuqta (·), kam uchraydigan Q esa uzun (− − · −). Shennon–Fano usuli shu g‘oyani tizimli bajaradi: ehtimolliklar bo‘yicha guruhlarga bo‘lib kod tuzadi.',
    'shannon-fano.benefit':
      'Ajratgich belgisiz ham bir ma’noda o‘qiladigan prefiks kodni qurishni va kod sifatini baholashni o‘rgatadi: o‘rtacha uzunlik L ni entropiya H bilan solishtiramiz. Bu usul har doim eng yaxshi natija bermaydi — buni keyingi Xaffman ishi bilan solishtiramiz.',
    'huffman.need':
      'Belgilar chastotasi ma’lum bo‘lsa, Xaffman kodi belgima-belgi prefiks kodlar ichida eng kichik o‘rtacha uzunlikni beradi. Ya’ni bu turdagi kodlar orasida eng tejamkori.',
    'huffman.example':
      'ZIP arxivlari (DEFLATE), PNG rasmlari, JPEG va MP3 fayllari siqishning bir bosqichida Xaffman kodidan foydalanadi. Kompyuteringizdagi ko‘plab fayllar shu usul bilan kichraytirilgan.',
    'huffman.benefit':
      'Siquvchi dasturlar joyni qanday tejashini tushuntiradi. Shuningdek, haqiqiy faylda kod jadvali (metama’lumot) ham saqlanishini ko‘rsatadi: qisqa matnda siqilgan fayl hatto asl matndan katta bo‘lib qolishi mumkin.',
    'hamming.need':
      'Uzatish yoki saqlash vaqtida shovqin bitta bitni teskarisiga (0 ↔ 1) o‘zgartirishi mumkin. Xemming kodi bir nechta nazorat biti qo‘shadi va qabul qiluvchi bitta xatoni qayta so‘ramasdan topib tuzatadi.',
    'hamming.example':
      'Serverlardagi ECC xotira Xemming turidagi kodlardan (odatda kengaytirilgan SECDED) foydalanadi: operativ xotiradagi bitta bit xatosi avtomatik tuzatiladi va dastur buni sezmaydi.',
    'hamming.benefit':
      'Ishonchlilik narxini hisoblashni o‘rgatadi: 4 ta ma’lumot biti uchun 3 ta nazorat biti (jami 7), 16 bit uchun esa atigi 5 ta (jami 21) kerak. Bitta xato tuzatilishini, ikki xato esa noto‘g‘ri “tuzatilishi” mumkinligini ko‘rasiz.',
    'automata.need':
      'Ko‘p dasturlar kirishni belgima-belgi o‘qib, “bu to‘g‘ri formatmi?” degan savolga javob beradi va bunda juda kam xotira ishlatadi. Chekli avtomat — bunday qurilmaning eng sodda matematik modeli.',
    'automata.example':
      'Metro turniketi: “yopiq” va “ochiq” holatlari bor; karta tegizilsa ochiladi, o‘tilgach yana yopiladi. Telefon raqami faqat raqamlardan iboratligini tekshiruvchi forma ham ichida chekli avtomat kabi ishlaydi.',
    'automata.benefit':
      'Tekshirish mantiqini o‘tish jadvali ko‘rinishida loyihalashni va uni istalgan satr uchun sinashni o‘rgatadi. Bu muntazam ifodalar (regex), kompilyatorlarning leksik tahlili, svetofor va tarmoq protokollarining asosidir.',
    'gray.need':
      'Oddiy ikkilik sanoqda keyingi songa o‘tganda bir nechta bit birdaniga o‘zgarishi mumkin (0111 → 1000: to‘rttasi ham). Agar o‘qish aynan o‘zgarish paytiga to‘g‘ri kelsa, butunlay noto‘g‘ri son o‘qiladi. Grey kodida har qadamda faqat bitta bit o‘zgaradi.',
    'gray.example':
      'Burchak datchiklari (rotary encoder): robot bo‘g‘imi yoki stanok o‘qining holati diskka Grey kodida yozilgan bo‘ladi. Disk aylanganda o‘qilgan qiymat ko‘pi bilan bir qadamga adashadi. Karno kartalari ham shu tartibdan foydalanadi.',
    'gray.benefit':
      'O‘qish xatosini bir qadam bilan cheklashni va bir vaqtda o‘zgaradigan bitlarni kamaytirishni o‘rgatadi. Ikkilik ↔ Grey o‘tkazishni XOR yordamida tez bajarishni ko‘rasiz.',

    calcTitle: 'Hisob-kitob qadamma-qadam',
    'adc.c.intro':
      '{n}-namuna uchun barcha hisoblar haqiqiy sonlar bilan. Boshqa namunani slayder, grafik yoki jadval orqali tanlang.',
    'adc.c.time': 'Namuna olingan vaqt',
    'adc.c.timeNote':
      'i — namuna tartib raqami (0 dan boshlanadi), fs — bir soniyadagi o‘lchovlar soni.',
    'adc.c.value': 'Shu ondagi signal qiymati',
    'adc.c.levels': 'Kvantlash sathlari soni',
    'adc.c.levelsNote': 'Har bir qo‘shimcha bit mumkin bo‘lgan kodlar sonini 2 baravar oshiradi.',
    'adc.c.step': 'Qo‘shni sathlar orasidagi masofa (qadam)',
    'adc.c.stepNote': '−5 V dan +5 V gacha bo‘lgan 10 V oraliq N − 1 ta teng bo‘lakka bo‘linadi.',
    'adc.c.range': 'Diapazonni tekshirish (−5 … +5 V)',
    'adc.c.inRange': '{x} V diapazon ichida, o‘zgarmaydi',
    'adc.c.outRange': '{x} V diapazondan tashqarida, chegaraga kesiladi: {c} V',
    'adc.c.index': 'Eng yaqin sath raqami',
    'adc.c.indexNote':
      'Qiymat {low}- va {high}-sathlar orasida; {index}-sath yaqinroq.',
    'adc.c.indexHalf':
      'Qiymat {low}- va {high}-sathlarning aynan o‘rtasida. Teng masofada yuqori sath olinadi: {index}.',
    'adc.c.quant': 'Kvantlangan kuchlanish',
    'adc.c.error': 'Yaxlitlash xatosi',
    'adc.c.errorNote': '|e| = {abs} V ≤ Δ/2 = {half} V: xato hech qachon yarim qadamdan oshmaydi.',
    'adc.c.errorClip': 'Namuna kesilgan, shuning uchun xato Δ/2 dan katta bo‘lishi mumkin.',
    'adc.c.code': 'Sath raqamini ikkilik kodga o‘tkazish',
    'adc.c.codeNote':
      'Bit og‘irliklari chapdan o‘ngga: {weights}. 1 turgan bitlarning og‘irliklari yig‘indisi sath raqamini beradi.',
    'adc.c.total': 'Bir soniyadagi ma’lumot hajmi',
    'adc.c.totalNote': 'Ya’ni {bytes} bayt (1 bayt = 8 bit).',
    'adc.c.pdfRound': 'Eng yaqin butun voltga yaxlitlash',
    'adc.c.pdfRoundNote': '0.5 qo‘shib, kasr qismini tashlaymiz: yarim qiymat yuqoriga yaxlitlanadi.',
    'adc.c.wait': 'Hisob-kitob 2-qadamdan (namunalash) boshlab shu yerda paydo bo‘ladi.',

    'info.c.intro':
      'Formulani har bir natija uchun alohida hisoblaymiz, so‘ng hissalarni qo‘shamiz.',
    'info.c.sum': 'Ehtimolliklar yig‘indisini tekshirish',
    'info.c.sumNote': 'Natijalardan biri albatta ro‘y beradi, shuning uchun Σp = 1 bo‘lishi shart.',
    'info.c.self': 'Har bir natijaning “kutilmaganligi” (xususiy axborot)',
    'info.c.selfNote':
      'log₂ — 2 ni qaysi darajaga ko‘targanda shu son chiqishini bildiradi. Masalan, p = 0.25 = 1/4 = 2⁻², demak I = 2 bit: bu 4 ta teng variantdan birini tanlash bilan barobar. Natija qanchalik kam uchrasa, shuncha ko‘p bit beradi.',
    'info.c.zero': 'p = 0 — bu natija ro‘y bermaydi, hissa 0',
    'info.c.weight': 'Har bir hissa = ehtimollik × xususiy axborot',
    'info.c.total': 'Hissalarni qo‘shish',
    'info.c.max': 'Eng katta mumkin bo‘lgan entropiya bilan solishtirish',
    'info.c.maxNote':
      'H / Hmax = {ratio} %. 100 % — barcha natijalar teng ehtimolli (eng noaniq holat), 0 % — natija oldindan ma’lum.',
    'info.c.miIntro':
      'O‘zaro axborot kuzatilgan juftliklarni sanab hisoblanadi: avval chastotalar, so‘ng ehtimolliklar, keyin har bir katak hissasi.',
    'info.c.n': 'Juftliklar soni',
    'info.c.px': 'X ning alohida ehtimolliklari',
    'info.c.py': 'Y ning alohida ehtimolliklari',
    'info.c.cells': 'Uchragan har bir (x, y) juftlikning hissasi',
    'info.c.cellsNote':
      'Agar p(x,y) = p(x)·p(y) bo‘lsa, kasr 1 ga, logarifm esa 0 ga teng — bu juftlik bog‘liqlik haqida hech narsa aytmaydi. Uchramagan juftliklar (soni 0) 0 hissa beradi.',
    'info.c.more': '… yana {count} ta qator',
    'info.c.miTotal': 'Hissalarni qo‘shish',
    'info.c.bounds': 'Natijani talqin qilish',
    'info.c.boundsNote':
      'H(X) = {hx} bit, H(Y) = {hy} bit. I = 0 — X va Y mustaqil. I = min(H(X), H(Y)) bo‘lsa, kichikroq entropiyali o‘zgaruvchi ikkinchisidan to‘liq aniqlanadi. Bog‘liqlik sabab-oqibatni isbotlamaydi.',

    'code.c.count': 'Belgilarni sanash va ehtimollik',
    'code.c.countNote': 'N = {total} — matndagi jami belgilar soni, nᵢ — belgi necha marta uchragani.',
    'code.c.splits': 'Guruhlarga bo‘lish',
    'code.c.splitsNote':
      'Har safar chap va o‘ng guruh og‘irliklari farqi eng kichik bo‘ladigan chegara tanlanadi. Chap guruh kodiga 0, o‘ng guruh kodiga 1 qo‘shiladi.',
    'code.c.root': 'ildiz',
    'code.c.merges': 'Birlashtirishlar (har doim eng kichik ikkitasi)',
    'code.c.mergesNote':
      'Kichik og‘irlikli belgilar ko‘p marta birlashadi, shuning uchun daraxtda chuqurroq turadi va uzunroq kod oladi. Birlashishda chap shox 0, o‘ng shox 1.',
    'code.c.lengths': 'Kod uzunliklari',
    'code.c.lengthsNote': 'ℓᵢ — kod so‘zidagi bitlar soni, ya’ni daraxt ildizidan shu belgigacha qadamlar soni.',
    'code.c.average': 'O‘rtacha kod uzunligi',
    'code.c.averageUnit': '{value} bit/belgi',
    'code.c.entropy': 'Entropiya — nazariy quyi chegara',
    'code.c.entropyNote':
      'Belgima-belgi ishlaydigan hech bir prefiks kod o‘rtacha H dan kam bit sarflay olmaydi, shuning uchun L ≥ H.',
    'code.c.efficiency': 'Samaradorlik',
    'code.c.efficiencyResult': 'η = {eff} %, ortiqcha: L − H = {red} bit/belgi',
    'code.c.efficiencyNote': 'η = 100 % — kod nazariy chegaraga yetgan.',
    'code.c.payload': 'Kodlangan matn uzunligi',
    'code.c.payloadUnit': '{value} bit',
    'code.c.fixed': 'Teng uzunlikli kod bilan solishtirish',
    'code.c.fixedFormula': 'ℓ = ⌈log₂ K⌉ (kamida 1 bit)',
    'code.c.saved': 'K = {k} — turli belgilar soni. {fixed} − {payload} = {diff} bit tejaldi ({percent} %).',
    'code.c.lost':
      'K = {k} — turli belgilar soni. Bu matnda o‘zgaruvchan kod {diff} bit ko‘proq sarfladi ({percent} %).',
    'hf.c.meta': 'Kod jadvali (metama’lumot) hajmi',
    'hf.c.metaNote':
      '15 bayt — sarlavha; har bir belgi uchun 4 bayt kod nuqtasi + 4 bayt chastota. Dekoder daraxtni shu jadvaldan qayta quradi.',
    'hf.c.bytes': 'Foydali bitlarni baytlarga joylash',
    'hf.c.bytesNote': 'Oxirgi bayt to‘lmasa, {padding} ta 0 bit qo‘shiladi (to‘ldirish).',
    'hf.c.bytesFormula': '⌈foydali bitlar / 8⌉',
    'hf.c.totalFormula': 'kod jadvali + foydali baytlar',
    'hf.c.total': 'Faylning umumiy hajmi',
    'hf.c.smaller': 'Asl matn UTF-8 da {original} bayt. Fayl {percent} % kichraydi.',
    'hf.c.larger':
      'Asl matn UTF-8 da {original} bayt. Fayl kattalashdi: qisqa matnda kod jadvali tejalgan joydan qimmatroq.',
    'unit.bytes': '{value} bayt',
    'unit.s': '{value} s',

    'ham.c.redundancy': 'Ortiqchalik — qo‘shimcha bitlar ulushi',
    'ham.c.redundancyNote':
      'Nega m + r + 1? Sindrom n ta pozitsiyadan qaysi biri buzilganini yoki “xato yo‘q” holatini ko‘rsatishi kerak: jami n + 1 = m + r + 1 variant. r ta nazorat biti 2ʳ ta variantni ajrata oladi.',
    'ham.c.parity': 'Har bir nazorat biti qanday hisoblanadi',
    'ham.c.parityFormula': 'pₖ = pₖ guruhidagi ma’lumot bitlarining XOR yig‘indisi',
    'ham.c.parityNote':
      'Juftlik qoidasi: guruhdagi birlar soni toq bo‘lsa, nazorat biti 1 bo‘ladi va guruhdagi jami birlar soni juft bo‘lib qoladi. i-pozitsiya pₖ guruhiga kiradi, agar i ning ikkilik yozuvida k ga mos bit 1 bo‘lsa (masalan, 5 = 101₂ → p1 va p4).',
    'ham.c.odd': '{ones} ta bir — toq',
    'ham.c.even': '{ones} ta bir — juft',
    'ham.c.check': 'Qabul qilingan so‘zda har bir guruhni qayta tekshirish',
    'ham.c.checkFormula': 'sₖ = pₖ ⊕ (guruhdagi ma’lumot bitlari); 0 — joyida, 1 — buzilgan',
    'ham.c.syndrome': 'Sindrom — xato pozitsiyasi',
    'ham.c.syndromeFormula': 'S = buzilgan guruhlar raqamlari yig‘indisi',
    'ham.c.syndromeNote':
      'Har bir pozitsiya o‘z ikkilik yozuvidagi 1 bitlarga mos guruhlarga kiradi. Shu bit buzilsa, aynan shu guruhlar buziladi va ularning yig‘indisi pozitsiyaning o‘zini beradi.',
    'ham.c.syndromeZero': 'S = 0: barcha guruhlar joyida — xato topilmadi.',

    'dfa.c.intro':
      'Avtomatning xotirasi — faqat joriy holat. Har bir belgi uchun jadvaldan bitta katak o‘qiladi: δ(joriy holat, belgi) = yangi holat.',
    'dfa.c.start': 'Boshlang‘ich holat',
    'dfa.c.read': 'Belgilarni bittadan o‘qish',
    'dfa.c.none': 'Hali birorta belgi o‘qilmadi.',
    'dfa.c.final': 'Yakuniy qaror',
    'dfa.c.yes': 'Yakuniy holat qabul qiluvchi holatlar to‘plami F ichida — satr qabul qilinadi.',
    'dfa.c.no': 'Yakuniy holat F ichida emas — satr rad etiladi.',
    'dfa.c.wait': 'Qaror butun satr o‘qib bo‘lingandan keyin chiqariladi.',

    'gray.c.toTitle': 'Ikkilikdan Greyga: hisob',
    'gray.c.binary': 'Sonni ikkilik ko‘rinishda yozish',
    'gray.c.shift': 'Bir pozitsiya o‘ngga surish',
    'gray.c.shiftNote': 'O‘ngga surish — 2 ga bo‘lib, qoldiqni tashlash: chapga 0 kiradi.',
    'gray.c.xor': 'Bitma-bit XOR',
    'gray.c.xorNote': 'XOR: bitlar har xil bo‘lsa 1, bir xil bo‘lsa 0.',
    'gray.c.result': 'Natija',
    'gray.c.fromTitle': 'Greydan ikkilikka: hisob',
    'gray.c.first': 'Birinchi (chap) bit o‘zgarmaydi',
    'gray.c.next': 'Har bir keyingi bit: oldingi ikkilik bit ⊕ joriy Grey biti',
    'gray.c.nextNote': 'Ya’ni har bir ikkilik bit — chapdan shu joygacha bo‘lgan Grey bitlarining XOR yig‘indisi.',
    'gray.c.bit': '{i}-bit',
  },
  en: {
    whyTitle: 'Why this topic matters',
    whyNeed: 'Why do we need it?',
    whyExample: 'Real-life example',
    whyBenefit: 'How does it help us?',
    'adc.need':
      'A computer can only store and process numbers, but sound, temperature and light change continuously. An ADC (analog-to-digital converter) turns such a continuous quantity into a sequence of numbers.',
    'adc.example':
      'A phone microphone: your voice is a wave of air pressure. Audio is usually measured 44,100 or 48,000 times per second, and each measurement is stored as a 16-bit number. A voice message is exactly these numbers. A digital thermometer works the same way.',
    'adc.benefit':
      'It teaches how to choose the sampling rate and bit depth: too few samples distort the signal (aliasing), too few bits give large rounding errors, too many waste memory. It also lets you calculate data size: 44,100 × 16 = 705,600 bits ≈ 88 kB for one second of mono audio.',
    'information.need':
      'To compare, compress and transmit data we need to measure with a number how much information a message carries. Entropy gives that number in bits: the less predictable the outcome, the more information.',
    'information.example':
      'Weather: in a desert, “sunny tomorrow” is hardly news (it is very likely). In a city with changeable weather, the same message tells you more. Mutual information shows, for example, how strongly attending lectures and exam results are related.',
    'information.benefit':
      'Entropy is the lower limit on the average number of bits per symbol when independent symbols are coded without loss. It tells us how far a file can be compressed at best. Mutual information measures how strongly two features depend on each other (communication channels, data analysis).',
    'shannon-fano.need':
      'If every letter gets a code of the same length (for example 8 bits), frequent letters take as much space as rare ones. A variable-length code gives short codes to frequent symbols and saves space.',
    'shannon-fano.example':
      'In Morse code the frequent letter E is a single dot (·), while the rare Q is long (− − · −). Shannon–Fano applies the same idea systematically: it builds the code by splitting symbols into groups by probability.',
    'shannon-fano.benefit':
      'It shows how to build a prefix code that decodes unambiguously without separators, and how to judge a code: compare the average length L with the entropy H. The method is not always the best — we compare it with Huffman in the next lab.',
    'huffman.need':
      'When symbol frequencies are known, Huffman coding gives the smallest average length among all symbol-by-symbol prefix codes. It is the most economical code of this kind.',
    'huffman.example':
      'ZIP archives (DEFLATE), PNG images, JPEG and MP3 files all use Huffman coding as one stage of compression. Many files on your computer were made smaller this way.',
    'huffman.benefit':
      'It explains how compressors save space, and shows that a real file must also store the code table (metadata): for a short text the “compressed” file can even be larger than the original.',
    'hamming.need':
      'During transmission or storage, noise can flip a bit (0 ↔ 1). Hamming code adds a few check bits so the receiver can find and fix a single wrong bit without asking for it again.',
    'hamming.example':
      'ECC memory in servers uses Hamming-type codes (usually extended SECDED): a single-bit error in RAM is corrected automatically and the program never notices.',
    'hamming.benefit':
      'It shows the price of reliability: 4 data bits need 3 check bits (7 in total), while 16 data bits need only 5 (21 in total). You will see that one error is corrected, but two errors can be “corrected” wrongly.',
    'automata.need':
      'Many programs read their input symbol by symbol and answer “is this in the right format?” using very little memory. A finite automaton is the simplest mathematical model of such a device.',
    'automata.example':
      'A metro turnstile has the states “locked” and “unlocked”: touching a card unlocks it, passing through locks it again. A form field that checks that a phone number contains only digits also works like a finite automaton inside.',
    'automata.benefit':
      'It teaches you to design checking logic as a transition table and test it on any string. This is the basis of regular expressions (regex), lexical analysis in compilers, traffic lights and network protocols.',
    'gray.need':
      'In ordinary binary counting, several bits may change at once when moving to the next number (0111 → 1000: all four). If the value is read exactly during the change, a completely wrong number can be read. In Gray code exactly one bit changes at each step.',
    'gray.example':
      'Rotary encoders: the position of a robot joint or a machine shaft is printed on a disk in Gray code. As the disk turns, a reading is off by at most one step. Karnaugh maps use the same ordering.',
    'gray.benefit':
      'It shows how to limit reading errors to one step and reduce the number of bits switching at the same time. You will also see how quickly binary ↔ Gray conversion is done with XOR.',

    calcTitle: 'Calculation step by step',
    'adc.c.intro':
      'Every calculation for sample {n}, with the real numbers. Pick another sample with the slider, the chart or the table.',
    'adc.c.time': 'Time of the sample',
    'adc.c.timeNote': 'i is the sample number (starting at 0), fs is the number of measurements per second.',
    'adc.c.value': 'Signal value at that moment',
    'adc.c.levels': 'Number of quantization levels',
    'adc.c.levelsNote': 'Each extra bit doubles the number of possible codes.',
    'adc.c.step': 'Distance between neighbouring levels (step)',
    'adc.c.stepNote': 'The 10 V range from −5 V to +5 V is divided into N − 1 equal parts.',
    'adc.c.range': 'Range check (−5 … +5 V)',
    'adc.c.inRange': '{x} V is inside the range, unchanged',
    'adc.c.outRange': '{x} V is outside the range and is clipped to {c} V',
    'adc.c.index': 'Number of the nearest level',
    'adc.c.indexNote':
      'The value lies between levels {low} and {high}; level {index} is closer.',
    'adc.c.indexHalf':
      'The value is exactly halfway between levels {low} and {high}. At equal distance the upper level is chosen: {index}.',
    'adc.c.quant': 'Quantized voltage',
    'adc.c.error': 'Rounding error',
    'adc.c.errorNote': '|e| = {abs} V ≤ Δ/2 = {half} V: the error never exceeds half a step.',
    'adc.c.errorClip': 'This sample was clipped, so its error can be larger than Δ/2.',
    'adc.c.code': 'Level number to binary code',
    'adc.c.codeNote':
      'Bit weights from left to right: {weights}. Adding the weights of the bits that are 1 gives the level number.',
    'adc.c.total': 'Amount of data per second',
    'adc.c.totalNote': 'That is {bytes} bytes (1 byte = 8 bits).',
    'adc.c.pdfRound': 'Round to the nearest whole volt',
    'adc.c.pdfRoundNote': 'Add 0.5 and drop the fractional part: a half rounds up.',
    'adc.c.wait': 'The calculation appears here from step 2 (sampling).',

    'info.c.intro': 'We evaluate the formula for each outcome separately, then add the contributions.',
    'info.c.sum': 'Check the sum of probabilities',
    'info.c.sumNote': 'One of the outcomes always happens, so Σp must equal 1.',
    'info.c.self': 'How surprising each outcome is (self-information)',
    'info.c.selfNote':
      'log₂ tells which power of 2 gives the number. For example p = 0.25 = 1/4 = 2⁻², so I = 2 bits: the same as choosing one of 4 equal options. The rarer the outcome, the more bits it carries.',
    'info.c.zero': 'p = 0 — this outcome never happens, contribution 0',
    'info.c.weight': 'Each contribution = probability × self-information',
    'info.c.total': 'Add the contributions',
    'info.c.max': 'Compare with the largest possible entropy',
    'info.c.maxNote':
      'H / Hmax = {ratio} %. 100 % means all outcomes are equally likely (most uncertain); 0 % means the outcome is known in advance.',
    'info.c.miIntro':
      'Mutual information is calculated by counting the observed pairs: first the counts, then the probabilities, then the contribution of each cell.',
    'info.c.n': 'Number of pairs',
    'info.c.px': 'Separate probabilities of X',
    'info.c.py': 'Separate probabilities of Y',
    'info.c.cells': 'Contribution of each observed (x, y) pair',
    'info.c.cellsNote':
      'If p(x,y) = p(x)·p(y), the fraction equals 1 and the logarithm equals 0 — that pair says nothing about dependence. Pairs that never occur (count 0) contribute 0.',
    'info.c.more': '… {count} more rows',
    'info.c.miTotal': 'Add the contributions',
    'info.c.bounds': 'Interpreting the result',
    'info.c.boundsNote':
      'H(X) = {hx} bits, H(Y) = {hy} bits. I = 0 means X and Y are independent. If I = min(H(X), H(Y)), the variable with the smaller entropy is completely determined by the other. Dependence does not prove cause and effect.',

    'code.c.count': 'Count the symbols and find probabilities',
    'code.c.countNote': 'N = {total} is the total number of symbols in the text; nᵢ is how often a symbol occurs.',
    'code.c.splits': 'Splitting into groups',
    'code.c.splitsNote':
      'Each time, the boundary with the smallest difference between the left and right group weights is chosen. The left group gets 0 appended to its code, the right group gets 1.',
    'code.c.root': 'root',
    'code.c.merges': 'Merges (always the two smallest)',
    'code.c.mergesNote':
      'Light symbols are merged many times, so they end up deeper in the tree and get longer codes. In each merge the left branch is 0 and the right branch is 1.',
    'code.c.lengths': 'Code lengths',
    'code.c.lengthsNote': 'ℓᵢ is the number of bits in the codeword, i.e. the number of steps from the tree root to the symbol.',
    'code.c.average': 'Average code length',
    'code.c.averageUnit': '{value} bits/symbol',
    'code.c.entropy': 'Entropy — the theoretical lower limit',
    'code.c.entropyNote':
      'No symbol-by-symbol prefix code can use fewer than H bits per symbol on average, so L ≥ H.',
    'code.c.efficiency': 'Efficiency',
    'code.c.efficiencyResult': 'η = {eff} %, overhead: L − H = {red} bits/symbol',
    'code.c.efficiencyNote': 'η = 100 % means the code reaches the theoretical limit.',
    'code.c.payload': 'Length of the encoded text',
    'code.c.payloadUnit': '{value} bits',
    'code.c.fixed': 'Compare with a fixed-length code',
    'code.c.fixedFormula': 'ℓ = ⌈log₂ K⌉ (at least 1 bit)',
    'code.c.saved': 'K = {k} is the number of different symbols. {fixed} − {payload} = {diff} bits saved ({percent} %).',
    'code.c.lost':
      'K = {k} is the number of different symbols. For this text the variable-length code used {diff} more bits ({percent} %).',
    'hf.c.meta': 'Size of the code table (metadata)',
    'hf.c.metaNote':
      '15 bytes of header; for each symbol 4 bytes of code point + 4 bytes of frequency. The decoder rebuilds the tree from this table.',
    'hf.c.bytes': 'Pack the payload bits into bytes',
    'hf.c.bytesNote': 'If the last byte is not full, {padding} zero bits are added (padding).',
    'hf.c.bytesFormula': '⌈payload bits / 8⌉',
    'hf.c.totalFormula': 'code table + payload bytes',
    'hf.c.total': 'Total file size',
    'hf.c.smaller': 'The original text is {original} bytes in UTF-8. The file is {percent} % smaller.',
    'hf.c.larger':
      'The original text is {original} bytes in UTF-8. The file got larger: for a short text the code table costs more than it saves.',
    'unit.bytes': '{value} bytes',
    'unit.s': '{value} s',

    'ham.c.redundancy': 'Redundancy — share of extra bits',
    'ham.c.redundancyNote':
      'Why m + r + 1? The syndrome must say which of the n positions is wrong, or that there is no error: n + 1 = m + r + 1 cases in total. r check bits can tell apart 2ʳ cases.',
    'ham.c.parity': 'How each check bit is calculated',
    'ham.c.parityFormula': 'pₖ = XOR of the data bits in group pₖ',
    'ham.c.parityNote':
      'Even-parity rule: if the group has an odd number of ones, the check bit is 1, so the total number of ones in the group becomes even. Position i belongs to group pₖ when the bit for k is 1 in the binary form of i (for example 5 = 101₂ → p1 and p4).',
    'ham.c.odd': '{ones} ones — odd',
    'ham.c.even': '{ones} ones — even',
    'ham.c.check': 'Re-check every group in the received word',
    'ham.c.checkFormula': 'sₖ = pₖ ⊕ (data bits of the group); 0 — fine, 1 — broken',
    'ham.c.syndrome': 'Syndrome — the error position',
    'ham.c.syndromeFormula': 'S = sum of the numbers of the broken groups',
    'ham.c.syndromeNote':
      'Each position belongs to the groups that match the 1 bits of its binary form. If that bit flips, exactly those groups break, and their sum gives the position itself.',
    'ham.c.syndromeZero': 'S = 0: every group is fine — no error found.',

    'dfa.c.intro':
      'The automaton’s only memory is its current state. For each symbol one cell of the table is read: δ(current state, symbol) = new state.',
    'dfa.c.start': 'Start state',
    'dfa.c.read': 'Read the symbols one by one',
    'dfa.c.none': 'No symbol has been read yet.',
    'dfa.c.final': 'Final decision',
    'dfa.c.yes': 'The final state is in the set of accepting states F — the string is accepted.',
    'dfa.c.no': 'The final state is not in F — the string is rejected.',
    'dfa.c.wait': 'The decision is made only after the whole string has been read.',

    'gray.c.toTitle': 'Binary to Gray: the calculation',
    'gray.c.binary': 'Write the number in binary',
    'gray.c.shift': 'Shift right by one position',
    'gray.c.shiftNote': 'Shifting right means dividing by 2 and dropping the remainder: a 0 enters on the left.',
    'gray.c.xor': 'Bitwise XOR',
    'gray.c.xorNote': 'XOR gives 1 when the bits differ and 0 when they are equal.',
    'gray.c.result': 'Result',
    'gray.c.fromTitle': 'Gray to binary: the calculation',
    'gray.c.first': 'The first (leftmost) bit stays the same',
    'gray.c.next': 'Each next bit: previous binary bit ⊕ current Gray bit',
    'gray.c.nextNote': 'So each binary bit is the XOR of all Gray bits from the left up to that place.',
    'gray.c.bit': 'bit {i}',
  },
  ru: {
    whyTitle: 'Зачем нужна эта тема',
    whyNeed: 'Зачем это нужно?',
    whyExample: 'Пример из жизни',
    whyBenefit: 'Что это нам даёт?',
    'adc.need':
      'Компьютер умеет хранить и обрабатывать только числа, а звук, температура и свет меняются непрерывно. АЦП (аналого-цифровой преобразователь) превращает такую непрерывную величину в последовательность чисел.',
    'adc.example':
      'Микрофон телефона: ваш голос — волна давления воздуха. Звук обычно измеряют 44 100 или 48 000 раз в секунду, и каждое измерение записывают 16-битным числом. Голосовое сообщение состоит именно из этих чисел. Цифровой термометр работает так же.',
    'adc.benefit':
      'Учит выбирать частоту дискретизации и разрядность: мало отсчётов — сигнал искажается (алиасинг), мало бит — большая ошибка округления, слишком много — лишний расход памяти. Помогает считать объём данных: 44 100 × 16 = 705 600 бит ≈ 88 кБ на одну секунду монозвука.',
    'information.need':
      'Чтобы сравнивать, сжимать и передавать данные, нужно числом измерить, сколько информации несёт сообщение. Энтропия даёт это число в битах: чем менее предсказуем исход, тем больше информации.',
    'information.example':
      'Погода: в пустыне сообщение «завтра солнечно» почти ничего не сообщает (это очень вероятно). В городе с переменчивой погодой то же сообщение несёт больше информации. Взаимная информация показывает, например, насколько связаны посещение лекций и результат экзамена.',
    'information.benefit':
      'Энтропия — нижняя граница среднего числа бит на символ при сжатии без потерь независимых символов. По ней оценивают, насколько в лучшем случае можно сжать файл. Взаимная информация измеряет силу зависимости двух признаков (каналы связи, анализ данных).',
    'shannon-fano.need':
      'Если каждой букве дать код одинаковой длины (например, 8 бит), частые буквы занимают столько же места, сколько редкие. Код переменной длины даёт частым символам короткие коды и экономит место.',
    'shannon-fano.example':
      'В азбуке Морзе частая буква E — одна точка (·), а редкая Q — длинная (− − · −). Метод Шеннона–Фано применяет ту же идею систематически: строит код, деля символы на группы по вероятностям.',
    'shannon-fano.benefit':
      'Показывает, как построить префиксный код, который однозначно читается без разделителей, и как оценить код: сравнить среднюю длину L с энтропией H. Метод не всегда даёт лучший результат — в следующей работе сравним его с кодом Хаффмана.',
    'huffman.need':
      'Если частоты символов известны, код Хаффмана даёт наименьшую среднюю длину среди всех посимвольных префиксных кодов. Это самый экономный код такого типа.',
    'huffman.example':
      'Архивы ZIP (DEFLATE), изображения PNG, файлы JPEG и MP3 используют код Хаффмана на одном из этапов сжатия. Многие файлы на вашем компьютере уменьшены именно так.',
    'huffman.benefit':
      'Объясняет, как архиваторы экономят место, и показывает, что в реальном файле хранится ещё и таблица кодов (метаданные): для короткого текста «сжатый» файл может оказаться даже больше исходного.',
    'hamming.need':
      'При передаче или хранении помехи могут инвертировать бит (0 ↔ 1). Код Хэмминга добавляет несколько контрольных бит, и приёмник находит и исправляет одну ошибку без повторной передачи.',
    'hamming.example':
      'ECC-память серверов использует коды типа Хэмминга (обычно расширенный SECDED): ошибка в одном бите оперативной памяти исправляется автоматически, и программа этого не замечает.',
    'hamming.benefit':
      'Учит считать цену надёжности: для 4 бит данных нужно 3 контрольных бита (всего 7), а для 16 бит — всего 5 (всего 21). Вы увидите, что одна ошибка исправляется, а две могут быть «исправлены» неверно.',
    'automata.need':
      'Многие программы читают ввод символ за символом и отвечают на вопрос «правильный ли это формат?», используя очень мало памяти. Конечный автомат — простейшая математическая модель такого устройства.',
    'automata.example':
      'Турникет в метро: у него есть состояния «закрыт» и «открыт»; приложили карту — открылся, прошли — снова закрылся. Поле формы, проверяющее, что номер телефона состоит только из цифр, внутри тоже работает как конечный автомат.',
    'automata.benefit':
      'Учит проектировать логику проверки в виде таблицы переходов и проверять её на любой строке. На этом основаны регулярные выражения (regex), лексический анализ в компиляторах, светофоры и сетевые протоколы.',
    'gray.need':
      'В обычном двоичном счёте при переходе к следующему числу могут измениться сразу несколько бит (0111 → 1000: все четыре). Если значение считать прямо в момент изменения, можно получить совсем неверное число. В коде Грея на каждом шаге меняется ровно один бит.',
    'gray.example':
      'Датчики угла (энкодеры): положение сустава робота или вала станка нанесено на диск кодом Грея. При вращении диска считанное значение ошибается не более чем на один шаг. Карты Карно используют тот же порядок.',
    'gray.benefit':
      'Показывает, как ограничить ошибку считывания одним шагом и уменьшить число одновременно переключающихся бит. Вы увидите, как быстро выполняется перевод двоичный ↔ Грей с помощью XOR.',

    calcTitle: 'Расчёт по шагам',
    'adc.c.intro':
      'Все вычисления для отсчёта {n} с реальными числами. Выберите другой отсчёт ползунком, на графике или в таблице.',
    'adc.c.time': 'Момент взятия отсчёта',
    'adc.c.timeNote': 'i — номер отсчёта (с 0), fs — число измерений в секунду.',
    'adc.c.value': 'Значение сигнала в этот момент',
    'adc.c.levels': 'Число уровней квантования',
    'adc.c.levelsNote': 'Каждый дополнительный бит удваивает число возможных кодов.',
    'adc.c.step': 'Расстояние между соседними уровнями (шаг)',
    'adc.c.stepNote': 'Диапазон 10 В от −5 В до +5 В делится на N − 1 равных частей.',
    'adc.c.range': 'Проверка диапазона (−5 … +5 В)',
    'adc.c.inRange': '{x} В внутри диапазона, не меняется',
    'adc.c.outRange': '{x} В вне диапазона и обрезается до {c} В',
    'adc.c.index': 'Номер ближайшего уровня',
    'adc.c.indexNote':
      'Значение лежит между уровнями {low} и {high}; уровень {index} ближе.',
    'adc.c.indexHalf':
      'Значение ровно посередине между уровнями {low} и {high}. При равном расстоянии выбирается верхний уровень: {index}.',
    'adc.c.quant': 'Квантованное напряжение',
    'adc.c.error': 'Ошибка округления',
    'adc.c.errorNote': '|e| = {abs} В ≤ Δ/2 = {half} В: ошибка никогда не превышает половины шага.',
    'adc.c.errorClip': 'Отсчёт обрезан, поэтому его ошибка может быть больше Δ/2.',
    'adc.c.code': 'Номер уровня в двоичный код',
    'adc.c.codeNote':
      'Веса битов слева направо: {weights}. Сумма весов битов, равных 1, даёт номер уровня.',
    'adc.c.total': 'Объём данных за одну секунду',
    'adc.c.totalNote': 'То есть {bytes} байт (1 байт = 8 бит).',
    'adc.c.pdfRound': 'Округление до ближайшего целого вольта',
    'adc.c.pdfRoundNote': 'Прибавляем 0,5 и отбрасываем дробную часть: половина округляется вверх.',
    'adc.c.wait': 'Расчёт появится здесь начиная с шага 2 (дискретизация).',

    'info.c.intro': 'Вычисляем формулу для каждого исхода отдельно, затем складываем вклады.',
    'info.c.sum': 'Проверка суммы вероятностей',
    'info.c.sumNote': 'Один из исходов обязательно происходит, поэтому Σp должна быть равна 1.',
    'info.c.self': 'Насколько неожидан каждый исход (собственная информация)',
    'info.c.selfNote':
      'log₂ показывает, в какую степень нужно возвести 2, чтобы получить число. Например, p = 0,25 = 1/4 = 2⁻², значит I = 2 бита: это как выбрать один из 4 равных вариантов. Чем реже исход, тем больше бит он несёт.',
    'info.c.zero': 'p = 0 — исход не происходит, вклад 0',
    'info.c.weight': 'Каждый вклад = вероятность × собственная информация',
    'info.c.total': 'Складываем вклады',
    'info.c.max': 'Сравнение с наибольшей возможной энтропией',
    'info.c.maxNote':
      'H / Hmax = {ratio} %. 100 % — все исходы равновероятны (наибольшая неопределённость), 0 % — исход известен заранее.',
    'info.c.miIntro':
      'Взаимная информация считается по наблюдаемым парам: сначала частоты, затем вероятности, затем вклад каждой клетки.',
    'info.c.n': 'Число пар',
    'info.c.px': 'Отдельные вероятности X',
    'info.c.py': 'Отдельные вероятности Y',
    'info.c.cells': 'Вклад каждой встретившейся пары (x, y)',
    'info.c.cellsNote':
      'Если p(x,y) = p(x)·p(y), дробь равна 1, а логарифм — 0: такая пара ничего не говорит о зависимости. Невстретившиеся пары (частота 0) дают вклад 0.',
    'info.c.more': '… ещё строк: {count}',
    'info.c.miTotal': 'Складываем вклады',
    'info.c.bounds': 'Как понимать результат',
    'info.c.boundsNote':
      'H(X) = {hx} бит, H(Y) = {hy} бит. I = 0 — X и Y независимы. Если I = min(H(X), H(Y)), переменная с меньшей энтропией полностью определяется другой. Зависимость не доказывает причинно-следственную связь.',

    'code.c.count': 'Подсчёт символов и вероятностей',
    'code.c.countNote': 'N = {total} — всего символов в тексте, nᵢ — сколько раз встречается символ.',
    'code.c.splits': 'Деление на группы',
    'code.c.splitsNote':
      'Каждый раз выбирается граница с наименьшей разницей весов левой и правой групп. К коду левой группы дописывается 0, правой — 1.',
    'code.c.root': 'корень',
    'code.c.merges': 'Объединения (всегда два наименьших)',
    'code.c.mergesNote':
      'Лёгкие символы объединяются много раз, поэтому оказываются глубже в дереве и получают более длинные коды. При объединении левая ветвь — 0, правая — 1.',
    'code.c.lengths': 'Длины кодов',
    'code.c.lengthsNote': 'ℓᵢ — число бит в кодовом слове, то есть число шагов от корня дерева до символа.',
    'code.c.average': 'Средняя длина кода',
    'code.c.averageUnit': '{value} бит/символ',
    'code.c.entropy': 'Энтропия — теоретическая нижняя граница',
    'code.c.entropyNote':
      'Ни один посимвольный префиксный код не может тратить в среднем меньше H бит на символ, поэтому L ≥ H.',
    'code.c.efficiency': 'Эффективность',
    'code.c.efficiencyResult': 'η = {eff} %, избыточность: L − H = {red} бит/символ',
    'code.c.efficiencyNote': 'η = 100 % — код достиг теоретической границы.',
    'code.c.payload': 'Длина закодированного текста',
    'code.c.payloadUnit': '{value} бит',
    'code.c.fixed': 'Сравнение с кодом фиксированной длины',
    'code.c.fixedFormula': 'ℓ = ⌈log₂ K⌉ (не меньше 1 бита)',
    'code.c.saved': 'K = {k} — число различных символов. {fixed} − {payload} = {diff} бит сэкономлено ({percent} %).',
    'code.c.lost':
      'K = {k} — число различных символов. Для этого текста код переменной длины потратил на {diff} бит больше ({percent} %).',
    'hf.c.meta': 'Размер таблицы кодов (метаданные)',
    'hf.c.metaNote':
      '15 байт заголовка; для каждого символа 4 байта кодовой точки + 4 байта частоты. Декодер восстанавливает дерево по этой таблице.',
    'hf.c.bytes': 'Упаковка полезных бит в байты',
    'hf.c.bytesNote': 'Если последний байт не заполнен, добавляется {padding} нулевых бит (дополнение).',
    'hf.c.bytesFormula': '⌈полезные биты / 8⌉',
    'hf.c.totalFormula': 'таблица кодов + полезные байты',
    'hf.c.total': 'Общий размер файла',
    'hf.c.smaller': 'Исходный текст в UTF-8 занимает {original} байт. Файл меньше на {percent} %.',
    'hf.c.larger':
      'Исходный текст в UTF-8 занимает {original} байт. Файл стал больше: для короткого текста таблица кодов стоит дороже, чем экономия.',
    'unit.bytes': '{value} байт',
    'unit.s': '{value} с',

    'ham.c.redundancy': 'Избыточность — доля дополнительных бит',
    'ham.c.redundancyNote':
      'Почему m + r + 1? Синдром должен указать, какая из n позиций ошибочна, или что ошибки нет: всего n + 1 = m + r + 1 вариантов. r контрольных бит различают 2ʳ вариантов.',
    'ham.c.parity': 'Как вычисляется каждый контрольный бит',
    'ham.c.parityFormula': 'pₖ = XOR битов данных группы pₖ',
    'ham.c.parityNote':
      'Правило чётности: если в группе нечётное число единиц, контрольный бит равен 1, и общее число единиц в группе становится чётным. Позиция i входит в группу pₖ, если в двоичной записи i бит, соответствующий k, равен 1 (например, 5 = 101₂ → p1 и p4).',
    'ham.c.odd': 'единиц: {ones} — нечётно',
    'ham.c.even': 'единиц: {ones} — чётно',
    'ham.c.check': 'Повторная проверка каждой группы в принятом слове',
    'ham.c.checkFormula': 'sₖ = pₖ ⊕ (биты данных группы); 0 — в порядке, 1 — нарушена',
    'ham.c.syndrome': 'Синдром — позиция ошибки',
    'ham.c.syndromeFormula': 'S = сумма номеров нарушенных групп',
    'ham.c.syndromeNote':
      'Каждая позиция входит в группы, соответствующие единицам её двоичной записи. Если этот бит изменится, нарушатся именно эти группы, и их сумма даст саму позицию.',
    'ham.c.syndromeZero': 'S = 0: все группы в порядке — ошибка не найдена.',

    'dfa.c.intro':
      'Единственная память автомата — текущее состояние. Для каждого символа читается одна клетка таблицы: δ(текущее состояние, символ) = новое состояние.',
    'dfa.c.start': 'Начальное состояние',
    'dfa.c.read': 'Читаем символы по одному',
    'dfa.c.none': 'Пока не прочитано ни одного символа.',
    'dfa.c.final': 'Итоговое решение',
    'dfa.c.yes': 'Конечное состояние входит в множество допускающих состояний F — строка принята.',
    'dfa.c.no': 'Конечное состояние не входит в F — строка отвергнута.',
    'dfa.c.wait': 'Решение принимается только после прочтения всей строки.',

    'gray.c.toTitle': 'Из двоичного в код Грея: расчёт',
    'gray.c.binary': 'Записываем число в двоичном виде',
    'gray.c.shift': 'Сдвиг вправо на одну позицию',
    'gray.c.shiftNote': 'Сдвиг вправо — деление на 2 с отбрасыванием остатка: слева входит 0.',
    'gray.c.xor': 'Побитовый XOR',
    'gray.c.xorNote': 'XOR даёт 1, если биты различны, и 0, если одинаковы.',
    'gray.c.result': 'Результат',
    'gray.c.fromTitle': 'Из кода Грея в двоичный: расчёт',
    'gray.c.first': 'Первый (левый) бит не меняется',
    'gray.c.next': 'Каждый следующий бит: предыдущий двоичный бит ⊕ текущий бит Грея',
    'gray.c.nextNote': 'То есть каждый двоичный бит — XOR всех битов Грея слева до этого места.',
    'gray.c.bit': 'бит {i}',
  },
} as const;
