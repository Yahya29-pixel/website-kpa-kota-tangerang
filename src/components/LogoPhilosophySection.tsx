import { BookOpen, CheckCircle2 } from 'lucide-react';
import { MediaFrame } from './MediaFrame.tsx';
import { useLanguage, type Language } from '../lib/i18n.tsx';

interface LogoElementItem {
  number: string;
  title: Record<Language, string>;
  subtitle: Record<Language, string>;
  points: Record<Language, string[]>;
}

const LOGO_ELEMENTS: LogoElementItem[] = [
  {
    number: '01',
    title: {
      id: 'Lingkaran dengan Warna Bendera Palestina',
      en: 'Circle with the Colors of the Palestinian Flag',
      ar: 'الدائرة بألوان العلم الفلسطيني',
    },
    subtitle: {
      id: 'Simbol identitas, kecintaan, dan solidaritas Palestina',
      en: 'Symbol of identity, love, and solidarity with Palestine',
      ar: 'رمز للهوية والمحبة والتضامن مع فلسطين',
    },
    points: {
      id: [
        'Warna hitam, putih, hijau, dan merah merupakan warna bendera Palestina yang melambangkan identitas, sejarah, perjuangan, dan harapan rakyat Palestina.',
        'Bentuk lingkaran menggambarkan persatuan, kebersamaan, kesinambungan, dan semangat perjuangan yang tidak terputus.',
      ],
      en: [
        'Black, white, green, and red are the colors of the Palestinian flag, symbolizing the identity, history, struggle, and hope of the Palestinian people.',
        'The circular shape reflects unity, togetherness, continuity, and an unbroken spirit of dedication.',
      ],
      ar: [
        'الألوان الأسود والأبيض والأخضر والأحمر هي ألوان العلم الفلسطيني التي ترمز إلى الهوية والتاريخ والنضال وأمل الشعب الفلسطيني.',
        'يجسّد الشكل الدائري الوحدة والتكاتف والاستمرارية وروح العطاء المتصلة دون انقطاع.',
      ],
    },
  },
  {
    number: '02',
    title: {
      id: 'Kubah Berwarna Emas',
      en: 'Golden Dome',
      ar: 'القبة الذهبية',
    },
    subtitle: {
      id: 'Simbol Baitul Maqdis dan kemuliaan Al Aqsha',
      en: 'Symbol of Baitul Maqdis and the nobility of Al-Aqsha',
      ar: 'رمز بيت المقدس ومكانة المسجد الأقصى',
    },
    points: {
      id: [
        'Kubah emas merepresentasikan ikon Baitul Maqdis, khususnya Kubah Shakhrah (Dome of the Rock), yang menjadi salah satu landmark paling dikenal di kompleks Masjidil Aqsha.',
        'Warna emas melambangkan kemuliaan, keagungan, nilai sejarah, dan kesucian tanah yang diberkahi.',
      ],
      en: [
        'The golden dome represents the icon of Baitul Maqdis—specifically the Dome of the Rock—one of the most recognizable landmarks inside the Al-Aqsha Mosque compound.',
        'Gold symbolizes nobility, majesty, historical significance, and the sanctity of the blessed land.',
      ],
      ar: [
        'تمثّل القبة الذهبية رمز بيت المقدس، ولا سيما قبة الصخرة التي تُعد من أبرز معالم مجمع المسجد الأقصى المبارك.',
        'يرمز اللون الذهبي إلى الكرامة والعظمة والقيمة التاريخية وقدسية الأرض المباركة.',
      ],
    },
  },
  {
    number: '03',
    title: {
      id: 'Bentuk Bidang Kuning Keemasan',
      en: 'Golden-Yellow Banner Shape',
      ar: 'المساحة الصفراء الذهبية',
    },
    subtitle: {
      id: 'Simbol wadah perjuangan dan gerakan kebaikan',
      en: 'Symbol of a platform for advocacy and goodness',
      ar: 'رمز لحاضنة العمل والخير والعطاء',
    },
    points: {
      id: [
        'Bentuk bidang yang menopang tulisan KPA dapat dimaknai sebagai wadah yang menghimpun berbagai potensi, kepedulian, dan kontribusi umat.',
        'KPA menjadi ruang untuk menyatukan langkah, menguatkan kepedulian, serta menggerakkan aksi nyata bagi Palestina dan pembebasan Al Aqsha.',
      ],
      en: [
        'The golden-yellow form supporting the KPA lettering represents a unifying platform gathering community potential, compassion, and contributions.',
        'KPA serves as a space to unite steps, strengthen awareness, and mobilize real action for Palestine and Al-Aqsha.',
      ],
      ar: [
        'يمثّل الشكل الذي يحتضن حروف KPA وعاءً يجمع طاقات المجتمع وتعاطفه ومساهماته.',
        'تشكّل KPA مساحة لتوحيد الخطوات وتعزيز الوعي وتحريك العمل الفعلي لنصرة فلسطين والأقصى.',
      ],
    },
  },
  {
    number: '04',
    title: {
      id: 'Tulisan AL AQSHA',
      en: '"AL AQSHA" Lettering',
      ar: 'عبارة «AL AQSHA»',
    },
    subtitle: {
      id: 'Simbol orientasi dan tujuan perjuangan',
      en: 'Symbol of focus and purpose of the movement',
      ar: 'رمز للبوصلة وغاية المسيرة',
    },
    points: {
      id: [
        'Tulisan AL AQSHA yang paling menonjol menunjukkan bahwa Al Aqsha merupakan pusat perhatian dan orientasi gerakan komunitas.',
        'Kecintaan kepada Al Aqsha tidak berhenti pada rasa simpati, tetapi diwujudkan melalui: mengenal dan memahami sejarah Al Aqsha, menumbuhkan kesadaran dan kepedulian umat, melakukan edukasi dan dakwah, menguatkan solidaritas kemanusiaan untuk Palestina, serta mengambil bagian dalam perjuangan pembebasan Al Aqsha.',
        'Sejalan dengan visi misi KPA: (1) Meluaskan Jaringan, (2) Mengoptimalkan Gerak, dan (3) Memudahkan Masyarakat dalam membantu Palestina.',
      ],
      en: [
        'The prominent AL AQSHA typography highlights Al-Aqsha as the heart and primary orientation of the community movement.',
        'Love for Al-Aqsha goes beyond sympathy—it is manifested through learning its history, nurturing public awareness, educating communities, strengthening humanitarian solidarity for Palestine, and standing for Al-Aqsha.',
        'Aligned with KPA’s mission: (1) Expand Networks, (2) Optimize Action, and (3) Make It Easy for the Community to Help Palestine.',
      ],
      ar: [
        'يُظهر إبراز كلمة AL AQSHA أن المسجد الأقصى هو محور الاهتمام وبوصلة هذه المسيرة المجتمعية.',
        'لا تقتصر محبة الأقصى على التعاطف، بل تترجم عبر التعلّم والتوعية وتعزيز التضامن الإنساني والمساهمة الفاعلة في نصرة فلسطين والأقصى.',
        'ينسجم ذلك مع رسالة KPA: (1) توسيع الشبكات، (2) تعظيم الأثر، (3) تيسير دعم المجتمع لفلسطين.',
      ],
    },
  },
  {
    number: '05',
    title: {
      id: 'Tulisan Kota Tangerang',
      en: '"Kota Tangerang" Lettering',
      ar: 'عبارة «Kota Tangerang» (مدينة تانغيرانغ)',
    },
    subtitle: {
      id: 'Simbol identitas dan basis gerakan',
      en: 'Symbol of identity and local movement base',
      ar: 'رمز للهوية والقاعدة المجتمعية',
    },
    points: {
      id: [
        'Menegaskan bahwa KPA Kota Tangerang merupakan bagian dari gerakan cinta dan kepedulian terhadap Palestina yang tumbuh dari masyarakat lokal dan sekitarnya dengan semangat memberikan kontribusi bagi perjuangan umat di tingkat global.',
      ],
      en: [
        'Affirms that KPA Kota Tangerang is rooted in local community compassion and solidarity, contributing to the global movement for Palestine.',
      ],
      ar: [
        'يؤكد أن مجتمع KPA تانغيرانغ ينطلق من المجتمع المحلي بروح المساهمة في نصرة القضية الفلسطينية عالميًا.',
      ],
    },
  },
];

const LOGO_VALUES: Array<{ title: Record<Language, string>; description: Record<Language, string> }> = [
  {
    title: { id: 'Aqidah', en: 'Aqidah (Faith)', ar: 'العقيدة' },
    description: {
      id: 'Menjadikan ikatan iman dan cinta sebagai landasan perjuangan.',
      en: 'Making bonds of faith and love the foundation of the movement.',
      ar: 'جعل رابطة الإيمان والمحبة أساسًا للمسيرة.',
    },
  },
  {
    title: { id: 'Mahabbah', en: 'Mahabbah (Love)', ar: 'المحبة' },
    description: {
      id: 'Menumbuhkan kecintaan kepada Masjidil Aqsha.',
      en: 'Nurturing sincere love for Al-Aqsha Mosque.',
      ar: 'تنمية المحبة الصادقة للمسجد الأقصى المبارك.',
    },
  },
  {
    title: { id: 'Ukhuwah', en: 'Ukhuwah (Brotherhood)', ar: 'الأخوة' },
    description: {
      id: 'Menghimpun umat dalam persaudaraan dan kebersamaan.',
      en: 'Uniting the community in brotherhood and togetherness.',
      ar: 'جمع الناس على الأخوة والتكاتف والتعاون.',
    },
  },
  {
    title: { id: 'Tarbiyah', en: 'Tarbiyah (Education)', ar: 'التربية والتوعية' },
    description: {
      id: 'Membangun pemahaman dan kesadaran tentang Al Aqsha.',
      en: 'Building understanding and awareness about Al-Aqsha.',
      ar: 'بناء الفهم والوعي الصحيح بقضية المسجد الأقصى.',
    },
  },
  {
    title: { id: 'Kepedulian', en: 'Compassion & Care', ar: 'التكافل والاهتمام' },
    description: {
      id: 'Menghadirkan aksi nyata untuk Palestina.',
      en: 'Delivering real humanitarian action for Palestine.',
      ar: 'تقديم مبادرات وأعمال إنسانية ملموسة لفلسطين.',
    },
  },
  {
    title: { id: 'Istiqamah', en: 'Istiqamah (Steadfastness)', ar: 'الاستقامة والثبات' },
    description: {
      id: 'Menjaga kesinambungan perjuangan hingga Al Aqsha kembali merdeka.',
      en: 'Maintaining steadfast commitment until Al-Aqsha is free.',
      ar: 'المواظبة والثبات في نصرة الأقصى وفلسطين.',
    },
  },
];

interface LogoPhilosophySectionProps {
  surfaceClass?: string;
}

export function LogoPhilosophySection({
  surfaceClass = 'bg-neutral-50 border-t border-b border-neutral-200',
}: LogoPhilosophySectionProps) {
  const { lang } = useLanguage();

  const copy = {
    logoAlt: {
      id: 'Logo Resmi Komunitas Pecinta Al Aqsha (KPA) Kota Tangerang',
      en: 'Official Logo of Al-Aqsha Lovers Community (KPA) Tangerang City',
      ar: 'الشعار الرسمي لمجتمع محبي الأقصى (KPA) مدينة تانغيرانغ',
    },
    meaningLabel: {
      id: 'Makna Filosofis Secara Utuh',
      en: 'Core Philosophical Meaning',
      ar: 'المعنى الفلسفي الشامل',
    },
    motto: {
      id: 'SATU HATI, SATU CINTA, SATU CITA, MEMBELA AL AQSHA',
      en: 'ONE HEART, ONE LOVE, ONE PURPOSE, DEFENDING AL-AQSHA',
      ar: 'قلب واحد، محبة واحدة، غاية واحدة، نصرة الأقصى',
    },
    summary1: {
      id: 'Logo KPA Kota Tangerang merepresentasikan sebuah komunitas yang berhimpun dalam ikatan persaudaraan, disatukan oleh kecintaan kepada Baitul Maqdis dan Masjidil Aqsha.',
      en: 'The KPA Kota Tangerang logo represents a community bound in brotherhood, united by love for Baitul Maqdis and Al-Aqsha Mosque.',
      ar: 'يجسّد شعار KPA مدينة تانغيرانغ مجتمعًا يجمعه رباط الأخوة وتوحّده محبة بيت المقدس والمسجد الأقصى.',
    },
    summary2: {
      id: 'Dengan menjadikan nilai-nilai Islam sebagai landasan, KPA berkomitmen membangun kesadaran, menumbuhkan kepedulian, menguatkan solidaritas, serta menggerakkan kontribusi nyata untuk Palestina.',
      en: 'Rooted in Islamic values, KPA is committed to raising awareness, nurturing compassion, strengthening solidarity, and mobilizing real contributions for Palestine.',
      ar: 'انطلاقًا من القيم الإسلامية، تلتزم KPA بنشر الوعي وتعزيز التكافل وتقوية التضامن وتحريك العطاء الفعلي لأجل فلسطين.',
    },
    summaryQuote: {
      id: 'Dari Tangerang, kami bergerak. Dengan iman, kami berjuang. Untuk Al Aqsha, kami istiqamah.',
      en: 'From Tangerang, we move. With faith, we strive. For Al-Aqsha, we remain steadfast.',
      ar: 'من تانغيرانغ ننطلق، وبالإيمان نسعى، ولأجل الأقصى نثبت.',
    },
    eyebrow: {
      id: 'Identitas & Simbol Pergerakan',
      en: 'Identity & Movement Symbol',
      ar: 'الهوية ورمز المسيرة',
    },
    heading: {
      id: 'Filosofi Logo KPA Kota Tangerang',
      en: 'Logo Philosophy of KPA Kota Tangerang',
      ar: 'فلسفة شعار KPA مدينة تانغيرانغ',
    },
    intro: {
      id: 'Filosofi Logo Komunitas Pecinta Al Aqsha (KPA) Kota Tangerang memiliki pesan simbolis yang kuat. Perpaduan warna bendera Palestina, kubah emas, dan bentuk lingkaran menggambarkan kecintaan, kepedulian, serta komitmen untuk terus membersamai perjuangan pembebasan Al Aqsha.',
      en: 'The logo of KPA Kota Tangerang carries a powerful symbolic message. The blend of Palestinian flag colors, golden dome, and circular frame represents love, care, and lasting commitment to standing with Al-Aqsha.',
      ar: 'يحمل شعار مجتمع محبي الأقصى (KPA) رسالة رمزية عميقة، حيث يجمع ألوان العلم الفلسطيني والقبة الذهبية والإطار الدائري للتعبير عن المحبة والعطاء والثبات في نصرة الأقصى.',
    },
    valuesEyebrow: {
      id: 'Nilai-Nilai Utama Logo',
      en: 'Core Values in the Logo',
      ar: 'القيم الأساسية في الشعار',
    },
    valuesHeading: {
      id: 'Nilai-Nilai yang Terkandung dalam Logo KPA',
      en: 'Values Reflected in the KPA Logo',
      ar: 'القيم التي يجسّدها شعار KPA',
    },
    quranLabel: {
      id: "Landasan Al-Qur'an · QS. Al-Isra: 1",
      en: "Qur'anic Foundation · QS. Al-Isra: 1",
      ar: 'الأساس القرآني · سورة الإسراء: 1',
    },
    quranTranslation: {
      id: '“Maha Suci Allah, yang telah memperjalankan hamba-Nya (Muhammad) pada malam hari dari Masjidil Haram ke Masjidil Aqsha yang telah Kami berkahi sekelilingnya.”',
      en: '“Exalted is He who took His Servant by night from al-Masjid al-Haram to al-Masjid al-Aqsa, whose surroundings We have blessed.”',
      ar: '«سُبْحَانَ الَّذِي أَسْرَىٰ بِعَبْدِهِ لَيْلًا مِّنَ الْمَسْجِدِ الْحَرَامِ إِلَى الْمَسْجِدِ الْأَقْصَى الَّذِي بَارَكْنَا حَوْلَهُ»',
    },
    quranRef: {
      id: '(QS. Al-Isra: 1)',
      en: '(Surah Al-Isra: 1)',
      ar: '(سورة الإسراء: 1)',
    },
    quranNote: {
      id: 'Ayat ini menjadi pengingat bahwa Masjidil Aqsha bukan sekadar tempat bersejarah, tetapi bagian dari akidah, sejarah, dan tanggung jawab umat Islam.',
      en: 'This verse reminds us that Al-Aqsha Mosque is not merely a historical landmark, but an integral part of Muslim faith, heritage, and shared responsibility.',
      ar: 'تذكّرنا هذه الآية الكريمة أن المسجد الأقصى ليس مجرد معلم تاريخي، بل جزء أصيل من العقيدة والتاريخ ومسؤولية الأمة الإسلامية.',
    },
    noteLabel: { id: 'Catatan', en: 'Note', ar: 'ملاحظة' },
    note1: {
      id: 'Uraian di atas merupakan rumusan filosofi berdasarkan unsur visual logo.',
      en: 'The explanation above summarizes the philosophical meaning of each visual element in the logo.',
      ar: 'يمثّل العرض أعلاه الصياغة الفلسفية للعناصر البصرية في الشعار الرسمي.',
    },
    note2: {
      id: 'Dengan demikian, setiap Pengurus, Mitra, Duta, dan Sahabat KPA memahami bahwa kita bukan sekadar komunitas yang mencintai Al Aqsha, tetapi komunitas yang berusaha menjaga amanah perjuangannya.',
      en: 'Every board member, partner, ambassador, and friend of KPA shares the conviction that we are not just a community that loves Al-Aqsha, but one committed to safeguarding its noble trust.',
      ar: 'بذلك يدرك كل عضو وشريك وسفير وصديق لـ KPA أننا لسنا مجرد مجتمع يحب الأقصى، بل مجتمع يسعى لصون أمانة نصرته.',
    },
  };

  return (
    <section id="filosofi-logo" className={`py-16 sm:py-20 ${surfaceClass}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Intro + Visual Identity Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          <div className="lg:col-span-4 space-y-5 lg:sticky lg:top-24">
            <div className="bg-white rounded-xl border border-neutral-200 p-6 sm:p-8 flex flex-col items-center text-center space-y-4">
              <MediaFrame
                src="/assets/aistudio/logo_kpa_ff3a1bcc.jpg"
                alt={copy.logoAlt[lang]}
                className="w-56 h-56 bg-white rounded-lg"
                imgClassName="w-full h-full object-contain"
              />
              <div className="pt-3 border-t border-neutral-100 w-full space-y-1.5">
                <p className="text-[11px] font-semibold tracking-widest uppercase text-[#009B50]">
                  {copy.meaningLabel[lang]}
                </p>
                <p className="text-sm font-extrabold text-[#171717] tracking-tight leading-snug">
                  {copy.motto[lang]}
                </p>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-neutral-200 p-5 sm:p-6 space-y-3">
              <p className="text-xs sm:text-sm text-neutral-700 leading-relaxed">
                {copy.summary1[lang]}
              </p>
              <p className="text-xs sm:text-sm text-neutral-700 leading-relaxed">
                {copy.summary2[lang]}
              </p>
              <p className="pt-2 border-t border-neutral-100 text-xs sm:text-sm font-bold text-[#171717]">
                {copy.summaryQuote[lang]}
              </p>
            </div>
          </div>

          <div className="lg:col-span-8 space-y-6">
            <div className="space-y-2">
              <p className="text-xs font-semibold tracking-widest uppercase text-[#E5242B]">
                {copy.eyebrow[lang]}
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#171717] text-balance">
                {copy.heading[lang]}
              </h2>
              <p className="text-sm sm:text-base text-neutral-600 leading-relaxed max-w-3xl">
                {copy.intro[lang]}
              </p>
            </div>

            <div className="space-y-4">
              {LOGO_ELEMENTS.map((item) => (
                <article
                  key={item.number}
                  className="bg-white rounded-xl border border-neutral-200 p-5 sm:p-6 space-y-2.5"
                >
                  <div className="flex flex-wrap items-baseline gap-2.5">
                    <span className="font-mono text-xs font-bold text-[#E5242B] tabular-nums" dir="ltr">
                      {item.number}
                    </span>
                    <h3 className="text-base sm:text-lg font-bold text-[#171717]">
                      {item.title[lang]}
                    </h3>
                  </div>
                  <p className="text-xs font-semibold text-[#009B50]">{item.subtitle[lang]}</p>
                  <ul className="space-y-1.5 pt-1 text-sm text-neutral-700 leading-relaxed">
                    {item.points[lang].map((point) => (
                      <li key={point} className="flex items-start gap-2">
                        <span className="text-neutral-400 font-bold shrink-0">·</span>
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>
        </div>

        {/* Nilai-Nilai yang Terkandung dalam Logo KPA */}
        <div className="pt-10 border-t border-neutral-200 space-y-6">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold tracking-widest uppercase text-[#009B50]">
              {copy.valuesEyebrow[lang]}
            </p>
            <h3 className="text-xl sm:text-2xl font-bold text-[#171717]">
              {copy.valuesHeading[lang]}
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {LOGO_VALUES.map((val) => (
              <div
                key={val.title.id}
                className="bg-white rounded-xl border border-neutral-200 p-5 space-y-1.5"
              >
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#009B50] shrink-0" />
                  <h4 className="text-base font-bold text-[#171717]">{val.title[lang]}</h4>
                </div>
                <p className="text-sm text-neutral-600 leading-relaxed">{val.description[lang]}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Landasan Al-Qur'an & Catatan */}
        <div className="rounded-xl bg-[#171717] text-white p-6 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 space-y-4">
            <div className="flex items-center gap-2 text-xs font-semibold tracking-widest uppercase text-[#F9C928]">
              <BookOpen className="w-4 h-4 shrink-0" />
              <span>{copy.quranLabel[lang]}</span>
            </div>
            <p className="text-xl sm:text-2xl font-semibold text-white leading-loose text-right" dir="rtl" lang="ar">
              سُبْحَانَ الَّذِي أَسْرَىٰ بِعَبْدِهِ لَيْلًا مِنَ الْمَسْجِدِ الْحَرَامِ إِلَى الْمَسْجِدِ الْأَقْصَى الَّذِي بَارَكْنَا حَوْلَهُ
            </p>
            <blockquote className="text-sm sm:text-base text-neutral-200 leading-relaxed">
              {copy.quranTranslation[lang]}{' '}
              <span className="text-[#F9C928] font-semibold">{copy.quranRef[lang]}</span>
            </blockquote>
            <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed">
              {copy.quranNote[lang]}
            </p>
          </div>

          <div className="lg:col-span-4 rounded-xl bg-neutral-900 border border-neutral-800 p-5 space-y-2.5">
            <p className="text-[11px] font-semibold tracking-widest uppercase text-[#00A39D]">
              {copy.noteLabel[lang]}
            </p>
            <p className="text-xs text-neutral-300 leading-relaxed">
              {copy.note1[lang]}
            </p>
            <p className="text-xs sm:text-sm text-white font-medium leading-relaxed">
              {copy.note2[lang]}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
