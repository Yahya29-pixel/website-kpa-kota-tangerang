import { BookOpen, CheckCircle2 } from 'lucide-react';
import { MediaFrame } from './MediaFrame.tsx';

const LOGO_ELEMENTS = [
  {
    number: '01',
    title: 'Lingkaran dengan Warna Bendera Palestina',
    subtitle: 'Simbol identitas, kecintaan, dan solidaritas Palestina',
    points: [
      'Warna hitam, putih, hijau, dan merah merupakan warna bendera Palestina yang melambangkan identitas, sejarah, perjuangan, dan harapan rakyat Palestina.',
      'Bentuk lingkaran menggambarkan persatuan, kebersamaan, kesinambungan, dan semangat perjuangan yang tidak terputus.',
    ],
  },
  {
    number: '02',
    title: 'Kubah Berwarna Emas',
    subtitle: 'Simbol Baitul Maqdis dan kemuliaan Al Aqsha',
    points: [
      'Kubah emas merepresentasikan ikon Baitul Maqdis, khususnya Kubah Shakhrah (Dome of the Rock), yang menjadi salah satu landmark paling dikenal di kompleks Masjidil Aqsha.',
      'Warna emas melambangkan kemuliaan, keagungan, nilai sejarah, dan kesucian tanah yang diberkahi.',
    ],
  },
  {
    number: '03',
    title: 'Bentuk Bidang Kuning Keemasan',
    subtitle: 'Simbol wadah perjuangan dan gerakan kebaikan',
    points: [
      'Bentuk bidang yang menopang tulisan KPA dapat dimaknai sebagai wadah yang menghimpun berbagai potensi, kepedulian, dan kontribusi umat.',
      'KPA menjadi ruang untuk menyatukan langkah, menguatkan kepedulian, serta menggerakkan aksi nyata bagi Palestina dan pembebasan Al Aqsha.',
    ],
  },
  {
    number: '04',
    title: 'Tulisan AL AQSHA',
    subtitle: 'Simbol orientasi dan tujuan perjuangan',
    points: [
      'Tulisan AL AQSHA yang paling menonjol menunjukkan bahwa Al Aqsha merupakan pusat perhatian dan orientasi gerakan komunitas.',
      'Kecintaan kepada Al Aqsha tidak berhenti pada rasa simpati, tetapi diwujudkan melalui: mengenal dan memahami sejarah Al Aqsha, menumbuhkan kesadaran dan kepedulian umat, melakukan edukasi dan dakwah, menguatkan solidaritas kemanusiaan untuk Palestina, serta mengambil bagian dalam perjuangan pembebasan Al Aqsha.',
      'Sejalan dengan visi misi KPA: (1) Meluaskan Jaringan, (2) Mengoptimalkan Gerak, dan (3) Memudahkan Masyarakat dalam membantu Palestina.',
    ],
  },
  {
    number: '05',
    title: 'Tulisan Kota Tangerang',
    subtitle: 'Simbol identitas dan basis gerakan',
    points: [
      'Menegaskan bahwa KPA Kota Tangerang merupakan bagian dari gerakan cinta dan kepedulian terhadap Palestina yang tumbuh dari masyarakat lokal dan sekitarnya dengan semangat memberikan kontribusi bagi perjuangan umat di tingkat global.',
    ],
  },
];

const LOGO_VALUES = [
  {
    title: 'Aqidah',
    description: 'Menjadikan ikatan iman dan cinta sebagai landasan perjuangan.',
  },
  {
    title: 'Mahabbah',
    description: 'Menumbuhkan kecintaan kepada Masjidil Aqsha.',
  },
  {
    title: 'Ukhuwah',
    description: 'Menghimpun umat dalam persaudaraan dan kebersamaan.',
  },
  {
    title: 'Tarbiyah',
    description: 'Membangun pemahaman dan kesadaran tentang Al Aqsha.',
  },
  {
    title: 'Kepedulian',
    description: 'Menghadirkan aksi nyata untuk Palestina.',
  },
  {
    title: 'Istiqamah',
    description: 'Menjaga kesinambungan perjuangan hingga Al Aqsha kembali merdeka.',
  },
];

interface LogoPhilosophySectionProps {
  surfaceClass?: string;
}

export function LogoPhilosophySection({
  surfaceClass = 'bg-neutral-50 border-t border-b border-neutral-200',
}: LogoPhilosophySectionProps) {
  return (
    <section id="filosofi-logo" className={`py-16 sm:py-20 ${surfaceClass}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Intro + Visual Identity Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          <div className="lg:col-span-4 space-y-5 lg:sticky lg:top-24">
            <div className="bg-white rounded-xl border border-neutral-200 p-6 sm:p-8 flex flex-col items-center text-center space-y-4">
              <MediaFrame
                src="/assets/aistudio/logo_kpa_ff3a1bcc.jpg"
                alt="Logo Resmi Komunitas Pecinta Al Aqsha (KPA) Kota Tangerang"
                className="w-56 h-56 bg-white rounded-lg"
                imgClassName="w-full h-full object-contain"
              />
              <div className="pt-3 border-t border-neutral-100 w-full space-y-1.5">
                <p className="text-[11px] font-semibold tracking-widest uppercase text-[#009B50]">
                  Makna Filosofis Secara Utuh
                </p>
                <p className="text-sm font-extrabold text-[#171717] tracking-tight leading-snug">
                  SATU HATI, SATU CINTA, SATU CITA, MEMBELA AL AQSHA
                </p>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-neutral-200 p-5 sm:p-6 space-y-3">
              <p className="text-xs sm:text-sm text-neutral-700 leading-relaxed">
                Logo KPA Kota Tangerang merepresentasikan sebuah komunitas yang berhimpun dalam
                ikatan persaudaraan, disatukan oleh kecintaan kepada Baitul Maqdis dan Masjidil
                Aqsha.
              </p>
              <p className="text-xs sm:text-sm text-neutral-700 leading-relaxed">
                Dengan menjadikan nilai-nilai Islam sebagai landasan, KPA berkomitmen membangun
                kesadaran, menumbuhkan kepedulian, menguatkan solidaritas, serta menggerakkan
                kontribusi nyata untuk Palestina.
              </p>
              <p className="pt-2 border-t border-neutral-100 text-xs sm:text-sm font-bold text-[#171717]">
                Dari Tangerang, kami bergerak. Dengan iman, kami berjuang. Untuk Al Aqsha, kami
                istiqamah.
              </p>
            </div>
          </div>

          <div className="lg:col-span-8 space-y-6">
            <div className="space-y-2">
              <p className="text-xs font-semibold tracking-widest uppercase text-[#E5242B]">
                Identitas & Simbol Pergerakan
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#171717] text-balance">
                Filosofi Logo KPA Kota Tangerang
              </h2>
              <p className="text-sm sm:text-base text-neutral-600 leading-relaxed max-w-3xl">
                Filosofi Logo Komunitas Pecinta Al Aqsha (KPA) Kota Tangerang memiliki pesan simbolis
                yang kuat. Perpaduan warna bendera Palestina, kubah emas, dan bentuk lingkaran
                menggambarkan kecintaan, kepedulian, serta komitmen untuk terus membersamai
                perjuangan pembebasan Al Aqsha.
              </p>
            </div>

            <div className="space-y-4">
              {LOGO_ELEMENTS.map((item) => (
                <article
                  key={item.number}
                  className="bg-white rounded-xl border border-neutral-200 p-5 sm:p-6 space-y-2.5"
                >
                  <div className="flex flex-wrap items-baseline gap-2.5">
                    <span className="font-mono text-xs font-bold text-[#E5242B] tabular-nums">
                      {item.number}
                    </span>
                    <h3 className="text-base sm:text-lg font-bold text-[#171717]">
                      {item.title}
                    </h3>
                  </div>
                  <p className="text-xs font-semibold text-[#009B50]">{item.subtitle}</p>
                  <ul className="space-y-1.5 pt-1 text-sm text-neutral-700 leading-relaxed">
                    {item.points.map((point) => (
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
              Nilai-Nilai Utama Logo
            </p>
            <h3 className="text-xl sm:text-2xl font-bold text-[#171717]">
              Nilai-Nilai yang Terkandung dalam Logo KPA
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {LOGO_VALUES.map((val) => (
              <div
                key={val.title}
                className="bg-white rounded-xl border border-neutral-200 p-5 space-y-1.5"
              >
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#009B50] shrink-0" />
                  <h4 className="text-base font-bold text-[#171717]">{val.title}</h4>
                </div>
                <p className="text-sm text-neutral-600 leading-relaxed">{val.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Landasan Al-Qur'an & Catatan */}
        <div className="rounded-xl bg-[#171717] text-white p-6 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8 space-y-4">
            <div className="flex items-center gap-2 text-xs font-semibold tracking-widest uppercase text-[#F9C928]">
              <BookOpen className="w-4 h-4 shrink-0" />
              <span>Landasan Al-Qur&apos;an · QS. Al-Isra: 1</span>
            </div>
            <p className="text-xl sm:text-2xl font-semibold text-white leading-loose text-right" dir="rtl" lang="ar">
              سُبْحَانَ الَّذِي أَسْرَىٰ بِعَبْدِهِ لَيْلًا مِنَ الْمَسْجِدِ الْحَرَامِ إِلَى الْمَسْجِدِ الْأَقْصَى الَّذِي بَارَكْنَا حَوْلَهُ
            </p>
            <blockquote className="text-sm sm:text-base text-neutral-200 leading-relaxed">
              &ldquo;Maha Suci Allah, yang telah memperjalankan hamba-Nya (Muhammad) pada malam hari
              dari Masjidil Haram ke Masjidil Aqsha yang telah Kami berkahi sekelilingnya.&rdquo;{' '}
              <span className="text-[#F9C928] font-semibold">(QS. Al-Isra: 1)</span>
            </blockquote>
            <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed">
              Ayat ini menjadi pengingat bahwa Masjidil Aqsha bukan sekadar tempat bersejarah, tetapi
              bagian dari akidah, sejarah, dan tanggung jawab umat Islam.
            </p>
          </div>

          <div className="lg:col-span-4 rounded-xl bg-neutral-900 border border-neutral-800 p-5 space-y-2.5">
            <p className="text-[11px] font-semibold tracking-widest uppercase text-[#00A39D]">
              Catatan
            </p>
            <p className="text-xs text-neutral-300 leading-relaxed">
              Uraian di atas merupakan rumusan filosofi berdasarkan unsur visual logo.
            </p>
            <p className="text-xs sm:text-sm text-white font-medium leading-relaxed">
              Dengan demikian, setiap Pengurus, Mitra, Duta, dan Sahabat KPA memahami bahwa kita
              bukan sekadar komunitas yang mencintai Al Aqsha, tetapi komunitas yang berusaha menjaga
              amanah perjuangannya.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
