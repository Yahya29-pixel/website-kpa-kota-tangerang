import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Pool, type PoolClient } from 'pg';
import { attachDatabasePool } from '@vercel/functions';
import type {
  FacebookPost,
  KpaDatabaseSchema,
  MovementStats,
  NewsArticle,
  PaymentInfo,
  ProgramCoordinator,
  PublicSitePayload,
  PublicSupporter,
  VisitorStats,
} from '../src/types.ts';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'kpa-database.json');
const MODULE_LEGACY_DB_FILE = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
  'data',
  'kpa-database.json'
);
export const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');
const APP_STATE_ID = 'main';

const OFFICIAL_VISION =
  'Luaskan Jaringan, Optimalkan Gerak, Mudahkan Masyarakat Bantu Palestina.';

export function createDefaultAdaraPaymentInfo(qrisImageUrl = ''): PaymentInfo {
  return {
    bankName: 'BSI',
    accountNumber: '3092055120',
    accountHolder: 'Yayasan Adara Relief International',
    qrisImageUrl,
    confirmationName: 'Kanti',
    confirmationWhatsapp: '+62 815-1328-1245',
    accounts: [
      {
        bankName: 'Bank Muamalat',
        accountNumber: '3090002717',
        accountHolder: 'Yayasan Adara Relief International',
      },
      {
        bankName: 'Bank Mandiri',
        accountNumber: '070-000-5658799',
        accountHolder: 'Yayasan Adara Relief International',
      },
      {
        bankName: 'BSI',
        accountNumber: '3092055120',
        accountHolder: 'Yayasan Adara Relief International',
      },
      {
        bankName: 'OVO / GoPay',
        accountNumber: '0877-8046-4183',
        accountHolder: 'Yayasan Adara Relief International',
      },
    ],
    instructions:
      'Silakan transfer donasi ke salah satu rekening resmi a.n. Yayasan Adara Relief International di atas, lalu konfirmasi bukti transfer melalui WhatsApp Kanti (+62 815-1328-1245).',
  };
}

export function createDefaultVisitorStats(): VisitorStats {
  return {
    totalVisits: 0,
    uniqueVisitors: 0,
    todayVisits: 0,
    lastVisitAt: null,
    dailyCounts: {},
  };
}

let activePool: Pool | null = null;
let activePoolConnString = '';
let hasLoggedExistingState = false;

function getDatabaseConnectionString(): string {
  const postgresUrl = process.env.POSTGRES_URL?.trim();
  if (postgresUrl) return postgresUrl;
  const databaseUrl = process.env.DATABASE_URL?.trim();
  if (databaseUrl) return databaseUrl;
  return '';
}

function isProductionEnvironment(): boolean {
  return process.env.NODE_ENV === 'production';
}

function shouldUsePostgres(): boolean {
  const connectionString = getDatabaseConnectionString();
  if (connectionString) {
    return true;
  }
  if (isProductionEnvironment()) {
    throw new Error(
      'Koneksi Neon PostgreSQL gagal: environment variable POSTGRES_URL atau DATABASE_URL belum dikonfigurasi pada mode production.'
    );
  }
  return false;
}

function getPool(): Pool {
  const connectionString = getDatabaseConnectionString();
  if (!connectionString) {
    throw new Error(
      'Koneksi Neon PostgreSQL gagal: environment variable POSTGRES_URL atau DATABASE_URL tidak tersedia.'
    );
  }
  if (!activePool || activePoolConnString !== connectionString) {
    if (activePool) {
      void activePool.end().catch(() => undefined);
    }
    const nextPool = new Pool({
      connectionString,
      max: 2,
      idleTimeoutMillis: 5000,
    });
    nextPool.on('error', (err: Error) => {
      console.error('Kesalahan tak terduga pada pool koneksi Neon PostgreSQL:', err.message);
    });
    attachDatabasePool(nextPool);
    activePool = nextPool;
    activePoolConnString = connectionString;
  }
  return activePool;
}

function createDefaultFacebookPosts(): FacebookPost[] {
  return [
    {
      id: 'fb-1',
      postUrl: 'https://www.facebook.com/KPAKotaTangerang',
      mediaType: 'photo',
      mediaUrl: '/assets/aistudio/image_34082366.png',
      caption:
        'Kilas balik Launching dan Pelantikan Pengurus KPA Kota Tangerang: Berawal dari Kecintaan, Bergerak dalam Barisan, Bertumbuh dalam Perjuangan.',
      postedAt: '2025-11-26',
      isDummy: true,
    },
    {
      id: 'fb-2',
      postUrl: 'https://www.facebook.com/KPAKotaTangerang',
      mediaType: 'photo',
      mediaUrl: '/src/assets/images/sinergi_wakaf_orbit_1796451598769.jpg',
      caption:
        'Sinergi Wakaf Orbit KPA: Mengubah kecintaan menjadi keberkahan produktif dan berkelanjutan untuk Palestina.',
      postedAt: '2025-11-19',
      isDummy: true,
    },
    {
      id: 'fb-3',
      postUrl: 'https://www.facebook.com/KPAKotaTangerang',
      mediaType: 'photo',
      mediaUrl: '/src/assets/images/program_ota_alquran_1796451599790.jpg',
      caption:
        'Ajak keluarga dan majelis sekitar mengenal program Orang Tua Asuh (OTA HAQ & OTA DYP) bersama KPA Kota Tangerang.',
      postedAt: '2025-10-18',
      isDummy: true,
    },
    {
      id: 'fb-4',
      postUrl: 'https://www.facebook.com/KPAKotaTangerang',
      mediaType: 'photo',
      mediaUrl: '/src/assets/images/kegiatan_sumur_bor_1796451597603.jpg',
      caption:
        'Laporan penyaluran air bersih sumur bor amanah masyarakat Kota Tangerang yang mengalirkan manfaat bagi warga.',
      postedAt: '2025-09-28',
      isDummy: true,
    },
  ];
}

function createDefaultNewsArticles(): NewsArticle[] {
  return [
    {
      id: 'news-adara-isdf-mui-2026',
      title: 'Perkuat Kolaborasi 2027, Adara Kembali Tandatangani Kerja Sama dengan IsDF-MUI',
      sourceName: 'Adara Relief International',
      sourceDomain: 'adararelief.com',
      sourceType: 'adara',
      articleUrl:
        'https://adararelief.com/perkuat-kolaborasi-2027-adara-kembali-tandatangani-kerja-sama-dengan-isdf-mui/',
      coverImage: '/assets/aistudio/adara_isdf_mui_2026.jpg',
      summary:
        'Jakarta — Adara Relief International kembali memperkuat kolaborasi kemanusiaan bersama Islamic Dakwah Fund Majelis Ulama Indonesia (IsDF-MUI) di Kantor MUI Pusat (21/12). Indah Kurniati (Direktur Fundraising) mewakili Adara dalam penandatanganan Perjanjian Kerja Sama (PKS) bersama 13 lembaga kemanusiaan dan amil zakat lainnya sebagai bagian dari Silaturahmi Antar Aliansi Kemanusiaan untuk Perdamaian Palestina.',
      publishedAt: '2026-12-28',
      isDummy: false,
    },
    {
      id: 'news-adara-policy-brief-08',
      title: 'Adara Policy Brief 08: Musim Dingin Keempat di Pengungsian Gaza',
      sourceName: 'Adara Relief International',
      sourceDomain: 'adararelief.com',
      sourceType: 'adara',
      articleUrl: 'https://adararelief.com/adara-policy-brief-08-2/',
      coverImage: '/assets/aistudio/adara_policy_brief_08.png',
      summary:
        'Musim dingin 2026–2027 menjadi musim dingin keempat bagi warga Gaza di tengah pengungsian berkepanjangan. Badai pertama pada awal November telah membanjiri puluhan ribu tenda; sebanyak 1,98 juta jiwa (94% penduduk) membutuhkan bantuan hunian, namun baru sekitar 18% keluarga yang terjangkau bantuan musim dingin.',
      publishedAt: '2026-12-24',
      isDummy: false,
    },
    {
      id: 'news-adara-alquds-kuil-ketiga-2026',
      title: 'Kegubernuran Al-Quds Peringatkan Film yang Promosikan Pembangunan Kuil Ketiga',
      sourceName: 'Adara Relief International',
      sourceDomain: 'adararelief.com',
      sourceType: 'adara',
      articleUrl:
        'https://adararelief.com/kegubernuran-al-quds-peringatkan-film-yang-promosikan-pembangunan-kuil-ketiga/',
      coverImage: '/assets/aistudio/adara_alquds_2026.jpg',
      summary:
        'Kegubernuran Al-Quds pada Selasa (22/12) memperingatkan bahaya film dokumenter Israel yang mempromosikan pembangunan "Kuil Ketiga" di atas kompleks Masjid Al-Aqsha dengan menyamarkannya sebagai dialog antaragama, serta menegaskan bahwa seluruh kompleks Masjid Al-Aqsha adalah hak umat Islam.',
      publishedAt: '2026-12-23',
      isDummy: false,
    },
    {
      id: 'news-adara-wtp-6-2026',
      title: 'Adara Raih Opini WTP untuk Keenam Kalinya',
      sourceName: 'Adara Relief International',
      sourceDomain: 'adararelief.com',
      sourceType: 'adara',
      articleUrl: 'https://adararelief.com/adara-raih-opini-wtp-untuk-keenam-kalinya/',
      coverImage: '/assets/aistudio/adara_wtp_6_2026.png',
      summary:
        'JAKARTA — Adara Relief International kembali meraih Opini Wajar Tanpa Pengecualian (WTP) untuk laporan keuangan tahun 2025. Pencapaian ini menandai enam tahun berturut-turut Adara mempertahankan opini terbaik dalam audit keuangan sebagai bukti komitmen amanah, transparansi, dan integritas pengelolaan donasi bagi anak dan perempuan Palestina.',
      publishedAt: '2026-11-12',
      isDummy: false,
    },
    {
      id: 'news-indiva-tv-kpa',
      title: 'LIPUTAN INDIVA TV PADA ACARA KPA KOTA TANGERANG',
      sourceName: 'Indiva TV',
      sourceDomain: 'youtu.be',
      sourceType: 'external',
      articleUrl: 'https://youtu.be/dhj_GiiitAk?si=ypbnYynLNp0_HNc7',
      coverImage: 'https://i.ytimg.com/vi/dhj_GiiitAk/hqdefault.jpg',
      summary:
        'Kamera menyala menembus batas,\nSuara kebenaran menggema nyata.\nLiputan perdana Palestina terukir tegas,\nIndiva TV hadir mengabarkan perjuangan dunia.\n\nLiputan perdana isu Palestina oleh Indiva TV, menjadi tonggak penting penyiaran misi kemanusiaan. Peliputan ini dilakukan oleh Bang Panji Ketawang, yang dengan dedikasi dan nurani menghadirkan suara Panggung Cinta Untuk Al Aqsha dan Sumatera ke ruang publik.\n\nProses tayang berita ini melibatkan kerja panjang dan seleksi ketat. Dari 61 berita yang masuk, hanya 39 berita yang dinyatakan layak tayang. Di tengah seleksi tersebut, berita Panggung Cinta Untuk Al Aqsha dan Sumatera berada di urutan ke-58, namun diprioritaskan untuk segera tayang karena membawa misi kepalestinaan yang kuat, mendesak, dan bernilai perjuangan.\n\nSebuah ikhtiar jurnalistik yang bukan sekadar liputan, tetapi keberpihakan pada nilai kemanusiaan dan keadilan.',
      publishedAt: '2026-12-14',
      isDummy: false,
    },
    {
      id: 'news-1',
      title: 'Adara Relief Berpartisipasi dalam Konferensi Internasional untuk Palestina di Malaysia',
      sourceName: 'Adara Relief International',
      sourceDomain: 'adararelief.com',
      sourceType: 'adara',
      articleUrl: 'https://adararelief.com/adara-hadir-di-konferensi-internasional-untuk-palestina/',
      coverImage:
        'https://adararelief.com/wp-content/uploads/2023/02/a-group-of-people-holding-a-banner-description-au.png',
      summary:
        'Delegasi Adara Relief International bersama perwakilan Komunitas Pecinta Al-Aqsha (KPA) Tangerang menghadiri International Conference on Palestine Kuala Lumpur (ICPKL) 2.0 untuk memperkuat solidaritas kemanusiaan bagi Palestina.',
      publishedAt: '2023-02-18',
      isDummy: false,
    },
    {
      id: 'news-2',
      title: 'Adara Relief: Cukup Menjadi Manusia untuk Membantu Palestina',
      sourceName: 'Hidayatullah.com',
      sourceDomain: 'hidayatullah.com',
      sourceType: 'external',
      articleUrl:
        'https://hidayatullah.com/berita/berita-dari-anda/2019/07/27/168296/adara-relief-cukup-menjadi-manusia-untuk-membantu-palestina.html',
      coverImage: '/assets/aistudio/image_34082366.png',
      summary:
        'Liputan kegiatan Road Show Ramadhan yang diselenggarakan pengurus Komunitas Pecinta Al Aqsha (KPA) di Tangerang, Banten bersama Adara Relief mengenai panggilan kemanusiaan universal untuk membantu Palestina.',
      publishedAt: '2019-07-27',
      isDummy: false,
    },
    {
      id: 'news-3',
      title: 'Rapat Kerja Komunitas Pecinta Al-Aqsa Kota Tangerang',
      sourceName: 'Adara Relief International',
      sourceDomain: 'adararelief.com',
      sourceType: 'adara',
      articleUrl: 'https://adararelief.com/rapat-kerja-komunitas-pecinta-al-aqsa-kota-tangerang/',
      coverImage: 'https://adararelief.com/wp-content/uploads/2018/12/raker.jpeg',
      summary:
        'Komunitas Pecinta Al-Aqsa (KPA) Kota Tangerang mengadakan Rapat Kerja bersama pimpinan Adara Relief untuk menyelaraskan agenda edukasi publik dan penguatan gerak relawan di wilayah Tangerang.',
      publishedAt: '2018-12-25',
      isDummy: false,
    },
  ];
}

const DEFAULT_PROGRAM_COVERS: Record<string, string> = {
  'pj-1': '/assets/aistudio/Cover_program_DYP_2_98dbc711.jpg',
  'pj-2': '/assets/aistudio/cover_program_Hidupkan_Ahlul_Quran_81d56127.jpg',
  'pj-3': '/assets/aistudio/BBQ_c1f5aa5f.jpg',
  'pj-5': '/assets/aistudio/Cover_kolak_ramadhan_745550a1.jpg',
  'pj-6': '/assets/aistudio/cover_program_Donasi_Palestina_de014dfe.jpg',
  'pj-sumur-bor': '/assets/aistudio/cover_sumur_bor_af6a08b9.jpg',
  'pj-12': '/assets/aistudio/Cover_Jurnalistik_a8ede013.jpg',
};

const DEFAULT_PROGRAM_DESCRIPTIONS: Record<string, string> = {
  'pj-1':
    'Jumlah yatim di Gaza terus bertambah, tercatat lebih dari 65.279 yatim (Kementerian Pembangunan Sosial Gaza, 2026). Setelah 5 tahun membersamai program Dekap Yatim Palestina, kini saatnya memberikan dukungan yang lebih untuk mereka.\n\nSupport Yatim: Rp 950.000/bulan (atau Rp 11.400.000/tahun) — Khusus Pendaftar Baru.\n\nBenefit selama 1 tahun periode Orang Tua Asuh:\n1. Biodata anak asuh\n2. Sertifikat orang tua asuh\n3. Dokumentasi yatim secara umum\n4. Laporan penyaluran setiap bulan',
  'pj-2':
    'Program kafalah bulanan untuk penghafal Al-Qur\'an Palestina agar dapat menghidupkan kembali halaqah Al-Qur\'an.\n\n"Sesungguhnya Allah mempunyai keluarga di antara manusia..." Rasul menjawab, "Para ahli Al-Qur\'an. Merekalah keluarga Allah dan hamba pilihan-Nya." (HR. Ahmad dan Ibnu Majah).\n\nKafalah Penghafal Al-Qur\'an Palestina: Rp 450.000/bulan — Khusus Pendaftar Baru.\n\nBenefit Orang Tua Asuh dalam program HAQ:\n• Sertifikat orang tua asuh\n• Biodata anak penghafal Al-Qur\'an per-periode\n• Foto halaqah & aktivitas kelas Qur\'an secara umum\n• Laporan jumlah dan nilai hafalan Qur\'an per-periode\n• Laporan penyaluran secara umum setiap bulan',
};

function createDefaultProgramCoordinators(): ProgramCoordinator[] {
  return [
    {
      id: 'pj-1',
      programName: 'OTA DYP (Dekap Yatim Palestina)',
      categoryTag: 'Pendidikan & Santunan',
      coverImage: DEFAULT_PROGRAM_COVERS['pj-1'],
      description: DEFAULT_PROGRAM_DESCRIPTIONS['pj-1'],
      contacts: [{ name: 'Nurul Devanni', whatsapp: '+62 813-6825-2683' }],
      order: 1,
    },
    {
      id: 'pj-2',
      programName: "OTA HAQ (Hidupkan Ahlul Qur'an)",
      categoryTag: 'Pendidikan & Santunan',
      coverImage: DEFAULT_PROGRAM_COVERS['pj-2'],
      description: DEFAULT_PROGRAM_DESCRIPTIONS['pj-2'],
      contacts: [
        { name: 'Ratna Ahsanty', whatsapp: '+62 878-7144-0442' },
        { name: 'Mariyati', whatsapp: '+62 878-8037-9141' },
      ],
      order: 2,
    },
    {
      id: 'pj-3',
      programName: 'BBQ (Bagi-Bagi Qurban)',
      categoryTag: 'Qurban Kemanusiaan',
      coverImage: DEFAULT_PROGRAM_COVERS['pj-3'],
      description: 'Koordinasi penghimpunan dan penyaluran hewan qurban kemanusiaan untuk Palestina.',
      contacts: [
        { name: 'Siti Masyita', whatsapp: '+62 812-1066-3691' },
        { name: 'Julfa Atikah', whatsapp: '+62 812-9666-7280' },
        { name: 'Restukanti Utami', whatsapp: '+62 815-1328-1245' },
      ],
      order: 3,
    },
    {
      id: 'pj-5',
      programName: 'Kolak Ramadhan',
      categoryTag: 'Program Ramadhan',
      coverImage: DEFAULT_PROGRAM_COVERS['pj-5'],
      description: 'Gerakan berbagi keberkahan dan solidaritas Ramadhan bersama masyarakat Kota Tangerang.',
      contacts: [
        { name: 'Nancy Pangeran', whatsapp: '+62 878-6295-8978' },
        { name: 'Ratna Ahsanty', whatsapp: '+62 878-7144-0442' },
        { name: 'Mega Priha', whatsapp: '+62 821-1212-8171' },
      ],
      order: 5,
    },
    {
      id: 'pj-6',
      programName: 'Donasi Palestina',
      categoryTag: 'Penyaluran Donasi',
      coverImage: DEFAULT_PROGRAM_COVERS['pj-6'],
      description: 'Layanan informasi, konfirmasi transfer, dan penyaluran donasi kemanusiaan Palestina.',
      contacts: [{ name: 'Restukanti Utami', whatsapp: '+62 815-1328-1245' }],
      order: 6,
    },
    {
      id: 'pj-sumur-bor',
      programName: 'Sumur Bor',
      categoryTag: 'Infrastruktur Air Bersih',
      coverImage: DEFAULT_PROGRAM_COVERS['pj-sumur-bor'],
      description: 'Mengalirkan air, menghidupkan harapan. Program penyediaan sumur bor air bersih bagi masyarakat Palestina dan titik krisis air.',
      contacts: [{ name: 'Restukanti Utami', whatsapp: '+62 815-1328-1245' }],
      order: 7,
    },
    {
      id: 'pj-12',
      programName: 'Workshop Jurnalistik',
      categoryTag: 'Edukasi & Pelatihan',
      coverImage: DEFAULT_PROGRAM_COVERS['pj-12'],
      description: 'Program pelatihan penulisan dan jurnalistik kemanusiaan bagi relawan serta sahabat KPA.',
      contacts: [{ name: 'Nieke Pangeran', whatsapp: '+62 852-1413-8900' }],
      order: 12,
    },
  ];
}

function createDefaultOrgMembers(): KpaDatabaseSchema['orgMembers'] {
  return [
    {
      id: 'org-1',
      name: 'Nieke Pangeran, S.Kom',
      roleTitle: 'Ketua KPA',
      division: 'BPH (Badan Pengurus Harian)',
      parentId: null,
      photoUrl: '/assets/aistudio/nieke_pangeran_portrait.jpg',
      bio: 'Memimpin dan mengarahkan gerak organisasi, perluasan jejaring kolaborasi, serta amanah kemanusiaan KPA Kota Tangerang.',
      order: 1,
      isDummy: false,
      contacts: [{ name: 'Nieke Pangeran, S.Kom', whatsapp: '+62 852-1413-8900' }],
    },
    {
      id: 'org-2',
      name: 'Siti Masyita',
      roleTitle: 'Bendahara',
      division: 'BPH (Badan Pengurus Harian)',
      parentId: 'org-1',
      photoUrl: '/assets/aistudio/siti_masyita_portrait.jpg',
      bio: 'Mengelola tata kelola keuangan, pencatatan amanah donasi, dan pelaporan keuangan KPA Kota Tangerang.',
      order: 2,
      isDummy: false,
      contacts: [{ name: 'Siti Masyita', whatsapp: '+62 812-1066-3691' }],
    },
    {
      id: 'org-3',
      name: 'Mutia Rusliana, S.Pd',
      roleTitle: 'Sekretaris',
      division: 'BPH (Badan Pengurus Harian)',
      parentId: 'org-1',
      photoUrl: '/assets/aistudio/mutia_rusliana_portrait.jpg',
      bio: 'Mengelola administrasi organisasi, persuratan, dokumentasi agenda, dan koordinasi kesekretariatan KPA Kota Tangerang.',
      order: 3,
      isDummy: false,
      contacts: [{ name: 'Mutia Rusliana, S.Pd', whatsapp: '+62 838-7060-1869' }],
    },
    {
      id: 'org-4',
      name: 'Nancy Pangeran, S.Kom',
      roleTitle: 'Ketua Divisi Public Relation',
      division: 'Divisi Public Relation',
      parentId: 'org-1',
      photoUrl: '/assets/aistudio/nancy_pangeran_portrait.jpg',
      bio: 'Mengkoordinasikan komunikasi publik, relasi media, literasi, serta kampanye edukasi Al-Aqsha dan Palestina.',
      order: 4,
      isDummy: false,
      contacts: [{ name: 'Nancy Pangeran, S.Kom', whatsapp: '+62 878-6295-8978' }],
    },
    {
      id: 'org-5',
      name: 'Restukanti Utami, S.E, M.Si',
      roleTitle: 'Ketua Divisi Fundraising',
      division: 'Divisi Fundraising',
      parentId: 'org-1',
      photoUrl: '/assets/aistudio/restukanti_utami_portrait.jpg',
      bio: 'Mengkoordinasikan penghimpunan dana kemanusiaan, program donasi, serta pengelolaan amanah donatur dan mitra.',
      order: 5,
      isDummy: false,
      contacts: [{ name: 'Restukanti Utami, S.E, M.Si', whatsapp: '+62 815-1328-1245' }],
    },
    {
      id: 'org-6',
      name: 'Ratna Ahsanty, M.Pd',
      roleTitle: 'Anggota Divisi Public Relation',
      division: 'Divisi Public Relation',
      parentId: 'org-4',
      photoUrl: '/assets/aistudio/ratna_ahsanty_portrait.jpg',
      bio: 'Mendukung publikasi, edukasi komunitas, dan koordinasi program Public Relation KPA Kota Tangerang.',
      order: 6,
      isDummy: false,
      contacts: [{ name: 'Ratna Ahsanty, M.Pd', whatsapp: '+62 878-7144-0442' }],
    },
    {
      id: 'org-7',
      name: 'Mega Prihantini, S.Kom',
      roleTitle: 'Anggota Divisi Public Relation',
      division: 'Divisi Public Relation',
      parentId: 'org-4',
      photoUrl: '/assets/aistudio/mega_prihantini_portrait.jpg',
      bio: 'Mendukung pengelolaan tim media digital, desain publikasi, dan komunikasi publik KPA.',
      order: 7,
      isDummy: false,
      contacts: [{ name: 'Mega Prihantini, S.Kom', whatsapp: '+62 821-1212-8171' }],
    },
    {
      id: 'org-8',
      name: 'Anik Setyowati, S.Pd',
      roleTitle: 'Anggota Divisi Public Relation',
      division: 'Divisi Public Relation',
      parentId: 'org-4',
      photoUrl: '/assets/aistudio/anik_setyowati_portrait.jpg',
      bio: 'Menguatkan jejaring komunikasi dan koordinasi komunitas Sahabat KPA Kota Tangerang.',
      order: 8,
      isDummy: false,
      contacts: [{ name: 'Anik Setyowati, S.Pd', whatsapp: '+62 878-8041-5409' }],
    },
    {
      id: 'org-9',
      name: 'Sri Wulan Handayani',
      roleTitle: 'Anggota Divisi Public Relation',
      division: 'Divisi Public Relation',
      parentId: 'org-4',
      photoUrl: '/assets/aistudio/sri_wulan_portrait.jpg',
      bio: 'Mendukung produksi konten publikasi dan dokumentasi media KPA Kota Tangerang.',
      order: 9,
      isDummy: false,
      contacts: [{ name: 'Sri Wulan Handayani', whatsapp: '+62 812-8739-0858' }],
    },
    {
      id: 'org-10',
      name: 'Rini Puji Hastuti',
      roleTitle: 'Anggota Divisi Public Relation',
      division: 'Divisi Public Relation',
      parentId: 'org-4',
      photoUrl: '/assets/aistudio/rini_puji_portrait.jpg',
      bio: 'Mendukung aktivitas publikasi media dan penyebaran informasi kegiatan KPA Kota Tangerang.',
      order: 10,
      isDummy: false,
      contacts: [{ name: 'Rini Puji Hastuti', whatsapp: '+62 852-8185-4263' }],
    },
    {
      id: 'org-11',
      name: 'Akhdarena, S.I.Kom',
      roleTitle: 'Anggota Divisi Public Relation',
      division: 'Divisi Public Relation',
      parentId: 'org-4',
      photoUrl: '/assets/aistudio/akhdarena_portrait.jpg',
      bio: 'Mendukung bidang media, komunikasi publik, dan dokumentasi program KPA Kota Tangerang.',
      order: 11,
      isDummy: false,
      contacts: [{ name: 'Akhdarena, S.I.Kom', whatsapp: '+62 899-0957-133' }],
    },
    {
      id: 'org-12',
      name: 'Hj. Dian Purwani Sisminardiani, M.Pd',
      roleTitle: 'Anggota Divisi Public Relation',
      division: 'Divisi Public Relation',
      parentId: 'org-4',
      photoUrl: '/assets/aistudio/dian_purwani_portrait.jpg',
      bio: 'Mendukung bidang literasi, publikasi edukatif, dan pengembangan jejaring Public Relation KPA.',
      order: 12,
      isDummy: false,
      contacts: [{ name: 'Hj. Dian Purwani Sisminardiani, M.Pd', whatsapp: '+62 812-1100-168' }],
    },
    {
      id: 'org-13',
      name: 'Nurul Devanni, S.Farm',
      roleTitle: 'Anggota Divisi Fundraising',
      division: 'Divisi Fundraising',
      parentId: 'org-5',
      photoUrl: '/assets/aistudio/nurul_devanni_portrait.jpg',
      bio: 'Mendukung penghimpunan amanah donatur dan pendampingan program Divisi Fundraising KPA.',
      order: 13,
      isDummy: false,
      contacts: [{ name: 'Nurul Devanni, S.Farm', whatsapp: '+62 813-6825-2683' }],
    },
    {
      id: 'org-14',
      name: 'Julfa Atikah, A.md',
      roleTitle: 'Anggota Divisi Fundraising',
      division: 'Divisi Fundraising',
      parentId: 'org-5',
      photoUrl: '/assets/aistudio/julfa_atikah_portrait.jpg',
      bio: 'Mendukung penggalangan dana program strategis, Wakaf Orbit, dan kemitraan donatur KPA.',
      order: 14,
      isDummy: false,
      contacts: [{ name: 'Julfa Atikah, A.md', whatsapp: '+62 812-9666-7280' }],
    },
    {
      id: 'org-15',
      name: 'Hesti Kurnia Sari',
      roleTitle: 'Anggota Divisi Fundraising',
      division: 'Divisi Fundraising',
      parentId: 'org-5',
      photoUrl: '/assets/aistudio/hesti_kurnia_portrait.jpg',
      bio: 'Mendukung operasional penggalangan dana dan layanan donatur Divisi Fundraising KPA.',
      order: 15,
      isDummy: false,
      contacts: [{ name: 'Hesti Kurnia Sari', whatsapp: '+62 856-1753-511' }],
    },
    {
      id: 'org-16',
      name: 'Mariyati',
      roleTitle: 'Anggota Divisi Fundraising',
      division: 'Divisi Fundraising',
      parentId: 'org-5',
      photoUrl: '/assets/aistudio/mariyati_portrait.jpg',
      bio: 'Mendukung program penghimpunan dan layanan orang tua asuh di Divisi Fundraising KPA.',
      order: 16,
      isDummy: false,
      contacts: [{ name: 'Mariyati', whatsapp: '+62 878-8037-9141' }],
    },
  ];
}

function normalizeDatabase(parsed: KpaDatabaseSchema): KpaDatabaseSchema {
  // Always enforce the official KPA vision verbatim and backfill official social/partner URLs
  if (parsed.profile) {
    parsed.profile.vision = OFFICIAL_VISION;
    if (!parsed.profile.instagramUrl) {
      parsed.profile.instagramUrl = 'https://www.instagram.com/kpakotatangerang/';
    }
    if (
      !parsed.profile.facebookUrl ||
      parsed.profile.facebookUrl === 'https://web.facebook.com/KPAKotaTangerang'
    ) {
      parsed.profile.facebookUrl = 'https://www.facebook.com/KPAKotaTangerang';
    }
    if (!parsed.profile.wakafOrbitUrl) {
      parsed.profile.wakafOrbitUrl = 'https://wakaforbit.org/';
    }
    const defaultAdaraPayment = createDefaultAdaraPaymentInfo(
      parsed.profile.paymentInfo?.qrisImageUrl || ''
    );
    if (
      !parsed.profile.paymentInfo ||
      !parsed.profile.paymentInfo.accountNumber ||
      parsed.profile.paymentInfo.accountNumber === '7239764082' ||
      !Array.isArray(parsed.profile.paymentInfo.accounts) ||
      parsed.profile.paymentInfo.accounts.length === 0
    ) {
      parsed.profile.paymentInfo = defaultAdaraPayment;
    } else {
      if (!parsed.profile.paymentInfo.confirmationName) {
        parsed.profile.paymentInfo.confirmationName = defaultAdaraPayment.confirmationName;
      }
      if (!parsed.profile.paymentInfo.confirmationWhatsapp) {
        parsed.profile.paymentInfo.confirmationWhatsapp = defaultAdaraPayment.confirmationWhatsapp;
      }
    }
  }
  if (!parsed.visitorStats || typeof parsed.visitorStats !== 'object') {
    parsed.visitorStats = createDefaultVisitorStats();
  } else {
    parsed.visitorStats = {
      totalVisits: Number(parsed.visitorStats.totalVisits) || 0,
      uniqueVisitors: Number(parsed.visitorStats.uniqueVisitors) || 0,
      todayVisits: Number(parsed.visitorStats.todayVisits) || 0,
      lastVisitAt: parsed.visitorStats.lastVisitAt || null,
      dailyCounts:
        parsed.visitorStats.dailyCounts && typeof parsed.visitorStats.dailyCounts === 'object'
          ? parsed.visitorStats.dailyCounts
          : {},
    };
  }
  if (!Array.isArray(parsed.uniqueVisitorIds)) {
    parsed.uniqueVisitorIds = [];
  }
  if (!Array.isArray(parsed.visitorContacts)) {
    parsed.visitorContacts = [];
  }
  if (!Array.isArray(parsed.facebookPosts)) {
    parsed.facebookPosts = createDefaultFacebookPosts();
  } else {
    parsed.facebookPosts = parsed.facebookPosts.map((post) => ({
      ...post,
      postUrl:
        post.postUrl === 'https://web.facebook.com/KPAKotaTangerang'
          ? 'https://www.facebook.com/KPAKotaTangerang'
          : post.postUrl,
      caption: post.caption.replace(/^\[Contoh Feed FB\]\s*/i, ''),
    }));
  }
  if (Array.isArray(parsed.instagramPosts)) {
    parsed.instagramPosts = parsed.instagramPosts.map((post) => ({
      ...post,
      caption: post.caption.replace(/^\[Contoh Feed IG\]\s*/i, ''),
    }));
  }
  if (parsed.profile?.email === 'sekretariat@kpakotatangerang.org') {
    parsed.profile.email = 'kpakotatangerang@gmail.com';
  }
  if (Array.isArray(parsed.profile?.mission)) {
    parsed.profile.mission = parsed.profile.mission.map((m) =>
      m ===
      'Membangun jejaring kolaborasi lintas komunitas, masjid, sekolah, lembaga, dan mitra kemanusiaan di Kota Tangerang dan sekitarnya.'
        ? 'Membangun jejaring kolaborasi lintas pemerintahan, pengusaha, DKM, MT, sekolah/kampus, komunitas, lembaga, dan mitra kemanusiaan di Kota Tangerang dan sekitarnya.'
        : m
    );
  }
  if (Array.isArray(parsed.profile?.values)) {
    parsed.profile.values = parsed.profile.values.map((v) =>
      v.title === 'Kolaboratif' &&
      v.description ===
        'Memperluas jaringan bersama komunitas, DKM masjid, sekolah, lembaga sosial, dan mitra kemanusiaan.'
        ? {
            ...v,
            description:
              'Memperluas jaringan bersama Pemerintahan, Pengusaha, DKM, MT, Sekolah/Kampus, Komunitas, lembaga sosial, dan mitra kemanusiaan.',
          }
        : v
    );
  }
  if (!Array.isArray(parsed.newsArticles)) {
    parsed.newsArticles = createDefaultNewsArticles();
  } else {
    parsed.newsArticles = parsed.newsArticles.filter(
      (n) =>
        n.id !== 'news-7d97db04' &&
        !n.title.toLowerCase().includes('adara tempuh jalur diplomasi demi palestina')
    );
    const defaults = createDefaultNewsArticles();
    const requiredIds = [
      'news-adara-isdf-mui-2026',
      'news-adara-policy-brief-08',
      'news-adara-alquds-kuil-ketiga-2026',
      'news-adara-wtp-6-2026',
      'news-indiva-tv-kpa',
    ];
    for (const reqId of requiredIds) {
      if (!parsed.newsArticles.some((n) => n.id === reqId)) {
        const found = defaults.find((d) => d.id === reqId);
        if (found) parsed.newsArticles.unshift(found);
      }
    }
  }
  if (!Array.isArray(parsed.programCoordinators) || parsed.programCoordinators.length === 0) {
    parsed.programCoordinators = createDefaultProgramCoordinators();
  } else {
    const removedProgramIds = new Set(['pj-4', 'pj-7', 'pj-8', 'pj-9', 'pj-10', 'pj-11']);
    parsed.programCoordinators = parsed.programCoordinators
      .filter((p) => !removedProgramIds.has(p.id))
      .map((p) => {
        if (p.id === 'pj-1') {
          const needsCover =
            !p.coverImage || p.coverImage === '/assets/aistudio/DYP_KPA_66ce5213.jpg';
          const needsDesc =
            !p.description ||
            p.description ===
              'Program Orang Tua Asuh Dekap Yatim Palestina untuk santunan dan pendampingan anak yatim Palestina.' ||
            p.description.includes('s.id/DYPAdara');
          if (needsCover || needsDesc) {
            return {
              ...p,
              coverImage: needsCover ? DEFAULT_PROGRAM_COVERS['pj-1'] : p.coverImage,
              description: needsDesc ? DEFAULT_PROGRAM_DESCRIPTIONS['pj-1'] : p.description,
            };
          }
        }
        if (p.id === 'pj-2') {
          const needsCover =
            !p.coverImage || p.coverImage === '/assets/aistudio/HAQ_KPA_6e268865.jpg';
          const needsDesc =
            !p.description ||
            p.description ===
              'Program Orang Tua Asuh Hidupkan Ahlul Qur’an dalam mendukung para penghafal Al-Qur’an di Palestina.' ||
            p.description.includes('bit.ly/HidupkanAhlulQuran');
          if (needsCover || needsDesc) {
            return {
              ...p,
              coverImage: needsCover ? DEFAULT_PROGRAM_COVERS['pj-2'] : p.coverImage,
              description: needsDesc ? DEFAULT_PROGRAM_DESCRIPTIONS['pj-2'] : p.description,
            };
          }
        }
        if (
          p.id === 'pj-12' &&
          (!p.coverImage || p.coverImage === '/assets/aistudio/Workshop_Jurnalistik_KPA_2e515de9.jpg')
        ) {
          return { ...p, coverImage: DEFAULT_PROGRAM_COVERS['pj-12'] };
        }
        return {
          ...p,
          coverImage: p.coverImage || DEFAULT_PROGRAM_COVERS[p.id] || '',
        };
      });
    if (!parsed.programCoordinators.some((p) => p.id === 'pj-sumur-bor')) {
      const sumurBorDefault = createDefaultProgramCoordinators().find((p) => p.id === 'pj-sumur-bor');
      if (sumurBorDefault) {
        parsed.programCoordinators.push(sumurBorDefault);
      }
    }
  }
  if (
    Array.isArray(parsed.orgMembers) &&
    parsed.orgMembers.length === 9 &&
    parsed.orgMembers.some((m) => m.id === 'org-9' && m.name.includes('Ratna Ahsanry'))
  ) {
    parsed.orgMembers = createDefaultOrgMembers();
  }
  if (Array.isArray(parsed.orgMembers)) {
    parsed.orgMembers = parsed.orgMembers.map((m) => {
      if (
        m.id === 'org-1' &&
        (!m.photoUrl || m.photoUrl === '/assets/aistudio/bunda_nancy_kpa_67e2a1ab.jpeg')
      ) {
        return { ...m, photoUrl: '/assets/aistudio/nieke_pangeran_portrait.jpg' };
      }
      if (m.id === 'org-2' && !m.photoUrl) {
        return { ...m, photoUrl: '/assets/aistudio/siti_masyita_portrait.jpg' };
      }
      if (m.id === 'org-3' && !m.photoUrl) {
        return { ...m, photoUrl: '/assets/aistudio/mutia_rusliana_portrait.jpg' };
      }
      if (m.id === 'org-4' && !m.photoUrl) {
        return { ...m, photoUrl: '/assets/aistudio/nancy_pangeran_portrait.jpg' };
      }
      if (m.id === 'org-5' && !m.photoUrl) {
        return { ...m, photoUrl: '/assets/aistudio/restukanti_utami_portrait.jpg' };
      }
      if (m.id === 'org-6' && !m.photoUrl) {
        return { ...m, photoUrl: '/assets/aistudio/ratna_ahsanty_portrait.jpg' };
      }
      if (m.id === 'org-7' && !m.photoUrl) {
        return { ...m, photoUrl: '/assets/aistudio/mega_prihantini_portrait.jpg' };
      }
      if (m.id === 'org-8' && !m.photoUrl) {
        return { ...m, photoUrl: '/assets/aistudio/anik_setyowati_portrait.jpg' };
      }
      if (m.id === 'org-9' && !m.photoUrl) {
        return { ...m, photoUrl: '/assets/aistudio/sri_wulan_portrait.jpg' };
      }
      if (m.id === 'org-10' && !m.photoUrl) {
        return { ...m, photoUrl: '/assets/aistudio/rini_puji_portrait.jpg' };
      }
      if (m.id === 'org-11' && !m.photoUrl) {
        return { ...m, photoUrl: '/assets/aistudio/akhdarena_portrait.jpg' };
      }
      if (m.id === 'org-12' && !m.photoUrl) {
        return { ...m, photoUrl: '/assets/aistudio/dian_purwani_portrait.jpg' };
      }
      if (m.id === 'org-13' && !m.photoUrl) {
        return { ...m, photoUrl: '/assets/aistudio/nurul_devanni_portrait.jpg' };
      }
      if (m.id === 'org-14' && !m.photoUrl) {
        return { ...m, photoUrl: '/assets/aistudio/julfa_atikah_portrait.jpg' };
      }
      if (m.id === 'org-15' && !m.photoUrl) {
        return { ...m, photoUrl: '/assets/aistudio/hesti_kurnia_portrait.jpg' };
      }
      if (m.id === 'org-16' && !m.photoUrl) {
        return { ...m, photoUrl: '/assets/aistudio/mariyati_portrait.jpg' };
      }
      return m;
    });
  }
  if (
    parsed.wakafOrbit &&
    (!parsed.wakafOrbit.contactPerson ||
      parsed.wakafOrbit.contactPerson === 'Admin Sekretariat KPA Kota Tangerang (085214138900)')
  ) {
    parsed.wakafOrbit.contactPerson =
      'Nieke Pangeran (+62 852-1413-8900) & Julfa Atikah (+62 812-9666-7280)';
  }
  const istanbulImg =
    '/assets/aistudio/Delegasi_Indonesia_untuk_konferensi_internasional_Al_Quds_dan_Palestina__Istanbul__Turki__18-20_Mei_2024_ba59aff8.jpg';
  const istanbulCaption =
    'Delegasi Indonesia untuk Konferensi Internasional Al Quds dan Palestina, Istanbul, Turki, 18-20 Mei 2024';
  if (
    Array.isArray(parsed.activities) &&
    !parsed.activities.some((a) => a.id === 'act-istanbul-2024')
  ) {
    parsed.activities.unshift({
      id: 'act-istanbul-2024',
      title: istanbulCaption,
      category: 'Raker Komunitas Adara',
      date: '2024-05-18',
      year: 2024,
      location: 'Istanbul, Turki',
      coverImage: istanbulImg,
      description: istanbulCaption,
      objective:
        'Memperkuat jejaring solidaritas internasional serta kolaborasi gerakan kemanusiaan untuk Al-Quds dan Palestina bersama delegasi Indonesia.',
      impact:
        'Terjalinnya sinergi lintas lembaga kemanusiaan Indonesia (KPIPA, Adara, Al Aqsha, Harum Care) pada forum internasional di Istanbul.',
      galleryImages: [istanbulImg],
      videoUrl: '',
      isDummy: false,
    });
  }
  if (
    Array.isArray(parsed.documents) &&
    !parsed.documents.some((d) => d.id === 'doc-istanbul-2024')
  ) {
    parsed.documents.unshift({
      id: 'doc-istanbul-2024',
      title: istanbulCaption,
      category: 'Galeri Foto',
      subCategory: 'Foto Kegiatan',
      year: 2024,
      fileUrl: istanbulImg,
      thumbnailUrl: istanbulImg,
      description: istanbulCaption,
      isPublic: true,
      allowDownload: true,
      uploadedAt: '2024-05-20',
      isDummy: false,
    });
  }
  const ruwadXiiImg =
    '/assets/aistudio/Delegasi_KPA_di_acara_Ruwad_XII_September_2021_di_Turki_dbd1dfe5.jpeg';
  const ruwadXiiCaption = 'Delegasi KPA di acara Ruwad XII September 2021 di Turki';
  if (
    Array.isArray(parsed.activities) &&
    !parsed.activities.some((a) => a.id === 'act-ruwad-xii-2021')
  ) {
    parsed.activities.push({
      id: 'act-ruwad-xii-2021',
      title: ruwadXiiCaption,
      category: 'Ruwad',
      date: '2021-09-01',
      year: 2021,
      location: 'Turki',
      coverImage: ruwadXiiImg,
      description: ruwadXiiCaption,
      objective:
        'Menghadiri forum internasional Ruwad XII di Turki untuk memperkuat kiprah, wawasan, dan jejaring solidaritas Al-Quds serta Palestina.',
      impact:
        'Keterwakilan delegasi KPA dalam kolaborasi dan penguatan gerakan kepalestinaan lintas negara.',
      galleryImages: [ruwadXiiImg],
      videoUrl: '',
      isDummy: false,
    });
  }
  if (
    Array.isArray(parsed.documents) &&
    !parsed.documents.some((d) => d.id === 'doc-ruwad-xii-2021')
  ) {
    parsed.documents.push({
      id: 'doc-ruwad-xii-2021',
      title: ruwadXiiCaption,
      category: 'Galeri Foto',
      subCategory: 'Foto Kegiatan',
      year: 2021,
      fileUrl: ruwadXiiImg,
      thumbnailUrl: ruwadXiiImg,
      description: ruwadXiiCaption,
      isPublic: true,
      allowDownload: true,
      uploadedAt: '2021-09-01',
      isDummy: false,
    });
  }
  const aksiMonasImg =
    '/assets/aistudio/Aksi_Solidaritas_Palestina_bersama_warga_Buana_Gardenia_sekitarnya_di_Monas_25_Agustus_2024_c12d1de7.jpeg';
  const aksiMonasCaption =
    'Aksi Solidaritas Palestina bersama warga Buana Gardenia sekitarnya di Monas, 25 Agustus 2024';
  if (
    Array.isArray(parsed.activities) &&
    !parsed.activities.some((a) => a.id === 'act-aksi-monas-2024')
  ) {
    parsed.activities.push({
      id: 'act-aksi-monas-2024',
      title: aksiMonasCaption,
      category: 'Aksi Solidaritas Palestina',
      date: '2024-08-25',
      year: 2024,
      location: 'Monas, Jakarta Pusat',
      coverImage: aksiMonasImg,
      description: aksiMonasCaption,
      objective:
        'Menggerakkan solidaritas kemanusiaan dan menyuarakan dukungan bagi rakyat Palestina bersama warga Buana Gardenia dan sekitarnya.',
      impact:
        'Terbangunnya kebersamaan lintas warga serta penguatan kepedulian publik terhadap perjuangan Palestina.',
      galleryImages: [aksiMonasImg],
      videoUrl: '',
      isDummy: false,
    });
  }
  if (
    Array.isArray(parsed.documents) &&
    !parsed.documents.some((d) => d.id === 'doc-aksi-monas-2024')
  ) {
    parsed.documents.push({
      id: 'doc-aksi-monas-2024',
      title: aksiMonasCaption,
      category: 'Galeri Foto',
      subCategory: 'Foto Kegiatan',
      year: 2024,
      fileUrl: aksiMonasImg,
      thumbnailUrl: aksiMonasImg,
      description: aksiMonasCaption,
      isPublic: true,
      allowDownload: true,
      uploadedAt: '2024-08-25',
      isDummy: false,
    });
  }
  const aksiKedutaanImg =
    '/assets/aistudio/Aksi_Solidaritas_Palestina_di_Kedutaan_Amerika__2024_bd180c3e.jpeg';
  const aksiKedutaanCaption = 'Aksi Solidaritas Palestina di Kedutaan Amerika, 2024';
  if (
    Array.isArray(parsed.activities) &&
    !parsed.activities.some((a) => a.id === 'act-aksi-kedutaan-as-2024')
  ) {
    parsed.activities.push({
      id: 'act-aksi-kedutaan-as-2024',
      title: aksiKedutaanCaption,
      category: 'Aksi Solidaritas Palestina',
      date: '2024-06-01',
      year: 2024,
      location: 'Kedutaan Besar Amerika Serikat, Jakarta Pusat',
      coverImage: aksiKedutaanImg,
      description: aksiKedutaanCaption,
      objective:
        'Menyuarakan solidaritas kemanusiaan dan dukungan bagi rakyat Palestina melalui aksi bersama di depan Kedutaan Besar Amerika Serikat.',
      impact:
        'Menguatkan barisan solidaritas pengurus dan relawan KPA Kota Tangerang dalam memperjuangkan kemerdekaan Palestina.',
      galleryImages: [aksiKedutaanImg],
      videoUrl: '',
      isDummy: false,
    });
  }
  if (
    Array.isArray(parsed.documents) &&
    !parsed.documents.some((d) => d.id === 'doc-aksi-kedutaan-as-2024')
  ) {
    parsed.documents.push({
      id: 'doc-aksi-kedutaan-as-2024',
      title: aksiKedutaanCaption,
      category: 'Galeri Foto',
      subCategory: 'Foto Kegiatan',
      year: 2024,
      fileUrl: aksiKedutaanImg,
      thumbnailUrl: aksiKedutaanImg,
      description: aksiKedutaanCaption,
      isPublic: true,
      allowDownload: true,
      uploadedAt: '2024-06-01',
      isDummy: false,
    });
  }
  const aksiRw04Img =
    '/assets/aistudio/Aksi_Solidaritas_Palestina_KPA_bersama_warga_RW_04_Buana_Gardenia_ce7c5df3.jpeg';
  const aksiRw04Caption = 'Aksi Solidaritas Palestina KPA bersama warga RW 04 Buana Gardenia';
  if (
    Array.isArray(parsed.activities) &&
    !parsed.activities.some((a) => a.id === 'act-aksi-rw04-buana-gardenia')
  ) {
    parsed.activities.push({
      id: 'act-aksi-rw04-buana-gardenia',
      title: aksiRw04Caption,
      category: 'Aksi Solidaritas Palestina',
      date: '2024-08-01',
      year: 2024,
      location: 'RW 04 Buana Gardenia, Kota Tangerang',
      coverImage: aksiRw04Img,
      description: aksiRw04Caption,
      objective:
        'Mengedukasi masyarakat dan menumbuhkan kepedulian lintas generasi terhadap perjuangan kemanusiaan Palestina bersama warga RW 04 Buana Gardenia.',
      impact:
        'Menguatkan solidaritas warga serta menanamkan nilai kecintaan terhadap Palestina sejak usia dini.',
      galleryImages: [aksiRw04Img],
      videoUrl: '',
      isDummy: false,
    });
  }
  if (
    Array.isArray(parsed.documents) &&
    !parsed.documents.some((d) => d.id === 'doc-aksi-rw04-buana-gardenia')
  ) {
    parsed.documents.push({
      id: 'doc-aksi-rw04-buana-gardenia',
      title: aksiRw04Caption,
      category: 'Galeri Foto',
      subCategory: 'Foto Kegiatan',
      year: 2024,
      fileUrl: aksiRw04Img,
      thumbnailUrl: aksiRw04Img,
      description: aksiRw04Caption,
      isPublic: true,
      allowDownload: true,
      uploadedAt: '2024-08-01',
      isDummy: false,
    });
  }
  const bbqYordaniaImg =
    '/assets/aistudio/Penyaluran_BBQ_di_Camp_Gaza_Yordania_16_Juli_2025.jpg';
  const bbqYordaniaCaption = 'Penyaluran BBQ di Camp Gaza Yordania, 16 Juli 2025';
  if (
    Array.isArray(parsed.activities) &&
    !parsed.activities.some((a) => a.id === 'act-bbq-yordania-2025')
  ) {
    parsed.activities.push({
      id: 'act-bbq-yordania-2025',
      title: bbqYordaniaCaption,
      category: 'BBQ',
      date: '2025-07-16',
      year: 2025,
      location: 'Camp Gaza, Yordania',
      coverImage: bbqYordaniaImg,
      description: bbqYordaniaCaption,
      objective:
        'Menyalurkan amanah program Bagi-Bagi Qurban (BBQ) secara langsung kepada keluarga pengungsi Palestina di Camp Gaza, Yordania.',
      impact:
        'Menghadirkan kebahagiaan dan manfaat pangan bergizi bagi para penerima manfaat qurban kemanusiaan.',
      galleryImages: [bbqYordaniaImg],
      videoUrl: '',
      isDummy: false,
    });
  }
  if (
    Array.isArray(parsed.documents) &&
    !parsed.documents.some((d) => d.id === 'doc-bbq-yordania-2025')
  ) {
    parsed.documents.push({
      id: 'doc-bbq-yordania-2025',
      title: bbqYordaniaCaption,
      category: 'Galeri Foto',
      subCategory: 'Foto Penyaluran Bantuan',
      year: 2025,
      fileUrl: bbqYordaniaImg,
      thumbnailUrl: bbqYordaniaImg,
      description: bbqYordaniaCaption,
      isPublic: true,
      allowDownload: true,
      uploadedAt: '2025-07-16',
      isDummy: false,
    });
  }
  const miladKe8Img = '/assets/aistudio/Milad_ke8_KPA_Mesjid_Nurul_Iman_13_September_2026.jpg';
  const miladKe8Caption =
    'Milad ke8 KPA, Mesjid Nurul Iman Komplek Keuangan Karang Tengah, Ahad, 13 September 2026';
  if (
    Array.isArray(parsed.activities) &&
    !parsed.activities.some((a) => a.id === 'act-milad-ke8-kpa-2026')
  ) {
    parsed.activities.push({
      id: 'act-milad-ke8-kpa-2026',
      title: miladKe8Caption,
      category: 'Milad KPA',
      date: '2026-09-13',
      year: 2026,
      location: 'Masjid Nurul Iman, Komplek Keuangan, Karang Tengah, Kota Tangerang',
      coverImage: miladKe8Img,
      description: miladKe8Caption,
      objective:
        'Memperingati Milad ke-8 KPA Kota Tangerang melalui Seminar Health for Gaza dan Training for Trainer (TFT) Kepalestinaan bertema Cinta Rasul, Cinta Al-Aqsha.',
      impact:
        'Menguatkan ruhiyah, meningkatkan kompetensi kepalestinaan, serta memperkokoh solidaritas untuk Al-Aqsha dan Gaza.',
      galleryImages: [miladKe8Img],
      videoUrl: '',
      isDummy: false,
    });
  }
  if (
    Array.isArray(parsed.documents) &&
    !parsed.documents.some((d) => d.id === 'doc-milad-ke8-kpa-2026')
  ) {
    parsed.documents.push({
      id: 'doc-milad-ke8-kpa-2026',
      title: miladKe8Caption,
      category: 'Galeri Foto',
      subCategory: 'Foto Kegiatan',
      year: 2026,
      fileUrl: miladKe8Img,
      thumbnailUrl: miladKe8Img,
      description: miladKe8Caption,
      isPublic: true,
      allowDownload: true,
      uploadedAt: '2026-09-13',
      isDummy: false,
    });
  }
  const wakafOrbitCoverImg = '/assets/aistudio/cover_program_Wakaf_Orbit_19346166.jpg';
  const yordaniaImg =
    '/assets/aistudio/Penyaluran_bantuan_HHR_Wakaf_Orbit_untuk_anak-anak_Palestina_di_pengungsian_Palestina_Yordania__2025_3_f354bb77.jpg';
  const yordaniaCaption =
    'Penyaluran bantuan HHR Wakaf Orbit untuk anak-anak Palestina di pengungsian Palestina Yordania, 2025';
  if (parsed.wakafOrbit) {
    if (
      parsed.wakafOrbit.heroImage === '/src/assets/images/sinergi_wakaf_orbit_1796451598769.jpg' ||
      parsed.wakafOrbit.heroImage === yordaniaImg
    ) {
      parsed.wakafOrbit.heroImage = wakafOrbitCoverImg;
    }
    const aiWakafImages = new Set([
      '/src/assets/images/sinergi_wakaf_orbit_1796451598769.jpg',
      '/src/assets/images/program_ota_alquran_1796451599790.jpg',
    ]);
    const cleanedGallery = (parsed.wakafOrbit.galleryImages || []).filter(
      (img) => !aiWakafImages.has(img) && img !== wakafOrbitCoverImg
    );
    parsed.wakafOrbit.galleryImages = [
      yordaniaImg,
      ...cleanedGallery.filter((img) => img !== yordaniaImg),
    ];
  }
  if (
    Array.isArray(parsed.activities) &&
    !parsed.activities.some((a) => a.id === 'act-wakaf-orbit-yordania-2025')
  ) {
    parsed.activities.unshift({
      id: 'act-wakaf-orbit-yordania-2025',
      title: yordaniaCaption,
      category: 'Penyaluran Langsung Musim Dingin',
      date: '2025-12-01',
      year: 2025,
      location: 'Pengungsian Palestina, Yordania',
      coverImage: yordaniaImg,
      description: yordaniaCaption,
      objective:
        'Menyalurkan amanah program HHR Sinergi Wakaf Orbit secara langsung untuk membantu anak-anak Palestina di pengungsian Yordania.',
      impact:
        'Bantuan kebutuhan pakaian dan perlengkapan anak tersalurkan langsung kepada anak-anak pengungsi Palestina di Yordania bersama tim penyalur.',
      galleryImages: [yordaniaImg],
      videoUrl: '',
      isDummy: false,
    });
  }
  if (
    Array.isArray(parsed.documents) &&
    !parsed.documents.some((d) => d.id === 'doc-wakaf-orbit-yordania-2025')
  ) {
    parsed.documents.unshift({
      id: 'doc-wakaf-orbit-yordania-2025',
      title: yordaniaCaption,
      category: 'Galeri Foto',
      subCategory: 'Foto Penyaluran Bantuan',
      year: 2025,
      fileUrl: yordaniaImg,
      thumbnailUrl: yordaniaImg,
      description: yordaniaCaption,
      isPublic: true,
      allowDownload: true,
      uploadedAt: '2025-12-01',
      isDummy: false,
    });
  }
  const bbqLebanonImg =
    '/assets/aistudio/Penyaluran_Bagi-Bagi_Qurban_2024_di_Lebanon_4bd184c6.jpg';
  const bbqLebanonCaption = 'Penyaluran Bagi-Bagi Qurban di Lebanon 2024';
  if (
    Array.isArray(parsed.activities) &&
    !parsed.activities.some((a) => a.id === 'act-bbq-lebanon-2024')
  ) {
    parsed.activities.unshift({
      id: 'act-bbq-lebanon-2024',
      title: bbqLebanonCaption,
      category: 'BBQ',
      date: '2024-06-17',
      year: 2024,
      location: 'Pengungsian Palestina, Lebanon',
      coverImage: bbqLebanonImg,
      description: bbqLebanonCaption,
      objective:
        'Menyalurkan amanah hewan qurban dari sahabat KPA Kota Tangerang bersama Adara Relief International untuk pengungsi Palestina di Lebanon.',
      impact:
        'Amanah qurban masyarakat Kota Tangerang tersalurkan langsung kepada keluarga pengungsi Palestina di Lebanon.',
      galleryImages: [bbqLebanonImg],
      videoUrl: '',
      isDummy: false,
    });
  }
  if (
    Array.isArray(parsed.documents) &&
    !parsed.documents.some((d) => d.id === 'doc-bbq-lebanon-2024')
  ) {
    parsed.documents.unshift({
      id: 'doc-bbq-lebanon-2024',
      title: bbqLebanonCaption,
      category: 'Galeri Foto',
      subCategory: 'Foto Penyaluran Bantuan',
      year: 2024,
      fileUrl: bbqLebanonImg,
      thumbnailUrl: bbqLebanonImg,
      description: bbqLebanonCaption,
      isPublic: true,
      allowDownload: true,
      uploadedAt: '2024-06-17',
      isDummy: false,
    });
  }
  const acehTamiangImg = '/assets/aistudio/Penyaluran_Bantuan_Bencana_Aceh_Tamiang.jpg';
  const acehTamiangCaption = 'Penyaluran Bantuan Bencana Aceh Tamiang';
  if (
    Array.isArray(parsed.activities) &&
    !parsed.activities.some((a) => a.id === 'act-aceh-tamiang-2026')
  ) {
    parsed.activities.unshift({
      id: 'act-aceh-tamiang-2026',
      title: acehTamiangCaption,
      category: 'Penyaluran Langsung Sumur Bor Aceh Tamiang',
      date: '2026-02-15',
      year: 2026,
      location: 'Kabupaten Aceh Tamiang, Aceh',
      coverImage: acehTamiangImg,
      description: acehTamiangCaption,
      objective:
        'Menyalurkan bantuan kemanusiaan bagi masyarakat terdampak bencana di Aceh Tamiang bersama kolaborasi lembaga kepalestinaan.',
      impact:
        'Bantuan kemanusiaan dan logistik darurat tersalurkan kepada warga terdampak bencana di Aceh Tamiang.',
      galleryImages: [acehTamiangImg],
      videoUrl: '',
      isDummy: false,
    });
  }
  if (Array.isArray(parsed.documents)) {
    parsed.documents = parsed.documents.filter((d) => d.id !== 'doc-4' && d.id !== 'doc-5');
    if (!parsed.documents.some((d) => d.id === 'doc-aceh-tamiang-2026')) {
      parsed.documents.push({
        id: 'doc-aceh-tamiang-2026',
        title: acehTamiangCaption,
        category: 'Galeri Foto',
        subCategory: 'Foto Penyaluran Bantuan',
        year: 2026,
        fileUrl: acehTamiangImg,
        thumbnailUrl: acehTamiangImg,
        description: acehTamiangCaption,
        isPublic: true,
        allowDownload: true,
        uploadedAt: '2026-02-15',
        isDummy: false,
      });
    }
  }
  const workshopImg = '/assets/aistudio/Workshop_Jurnalistik_KPA_2e515de9.jpg';
  const workshopCaption = 'Workshop Jurnalistik KPA';
  if (
    Array.isArray(parsed.activities) &&
    !parsed.activities.some((a) => a.id === 'act-workshop-jurnalistik')
  ) {
    parsed.activities.push({
      id: 'act-workshop-jurnalistik',
      title: workshopCaption,
      category: 'Raker KPA',
      date: '2025-11-10',
      year: 2025,
      location: 'Kota Tangerang',
      coverImage: workshopImg,
      description: workshopCaption,
      objective:
        'Membekali relawan, pelajar, dan sahabat KPA keterampilan jurnalistik serta penulisan konten dakwah kemanusiaan.',
      impact:
        'Peserta mampu menyusun liputan dan konten edukasi publik mengenai Palestina dan Al-Aqsha secara terstruktur.',
      galleryImages: [workshopImg],
      videoUrl: '',
      isDummy: false,
    });
  }
  if (
    Array.isArray(parsed.documents) &&
    !parsed.documents.some((d) => d.id === 'doc-workshop-jurnalistik')
  ) {
    parsed.documents.push({
      id: 'doc-workshop-jurnalistik',
      title: workshopCaption,
      category: 'Galeri Foto',
      subCategory: 'Foto Kegiatan',
      year: 2025,
      fileUrl: workshopImg,
      thumbnailUrl: workshopImg,
      description: workshopCaption,
      isPublic: true,
      allowDownload: true,
      uploadedAt: '2025-11-10',
      isDummy: false,
    });
  }
  const aksiSolidaritasImg = '/assets/aistudio/Aksi_Solidaritas_Palestina_8_Januari_2024.jpg';
  const aksiSolidaritasCaption =
    'Membawa rombongan masyarakat Tangerang pada Aksi Solidaritas Palestina, 8 Januari 2024';
  if (
    Array.isArray(parsed.activities) &&
    !parsed.activities.some((a) => a.id === 'act-aksi-solidaritas-2024')
  ) {
    parsed.activities.push({
      id: 'act-aksi-solidaritas-2024',
      title: aksiSolidaritasCaption,
      category: 'Aksi Solidaritas Palestina',
      date: '2024-01-08',
      year: 2024,
      location: 'Jakarta & Kota Tangerang',
      coverImage: aksiSolidaritasImg,
      description: aksiSolidaritasCaption,
      objective:
        'Menggerakkan dan mendampingi rombongan masyarakat Kota Tangerang dalam aksi solidaritas bersama untuk Palestina.',
      impact:
        'Partisipasi aktif warga Kota Tangerang menyuarakan dukungan kemanusiaan bagi kemerdekaan Palestina.',
      galleryImages: [aksiSolidaritasImg],
      videoUrl: '',
      isDummy: false,
    });
  }
  if (
    Array.isArray(parsed.documents) &&
    !parsed.documents.some((d) => d.id === 'doc-aksi-solidaritas-2024')
  ) {
    parsed.documents.push({
      id: 'doc-aksi-solidaritas-2024',
      title: aksiSolidaritasCaption,
      category: 'Galeri Foto',
      subCategory: 'Foto Kegiatan',
      year: 2024,
      fileUrl: aksiSolidaritasImg,
      thumbnailUrl: aksiSolidaritasImg,
      description: aksiSolidaritasCaption,
      isPublic: true,
      allowDownload: true,
      uploadedAt: '2024-01-08',
      isDummy: false,
    });
  }
  const rewardRakorImg =
    '/assets/aistudio/Reward_KPA_di_Rakor_Komunitas-_Adara__13_Januari_2025_03d317a6.jpeg';
  const rewardRakorCaption = 'Reward KPA di Rakor Komunitas- Adara, 13 Januari 2025';
  if (
    Array.isArray(parsed.activities) &&
    !parsed.activities.some((a) => a.id === 'act-reward-rakor-adara-2025')
  ) {
    parsed.activities.push({
      id: 'act-reward-rakor-adara-2025',
      title: rewardRakorCaption,
      category: 'Raker Komunitas Adara',
      date: '2025-01-13',
      year: 2025,
      location: 'Jakarta',
      coverImage: rewardRakorImg,
      description: rewardRakorCaption,
      objective:
        'Menghadiri Rapat Koordinasi Komunitas Adara sekaligus menerima apresiasi subsidi biaya konferensi dan voucher gerai.',
      impact:
        'Penguatan peran KPA Kota Tangerang sebagai komunitas aktif dalam jejaring Adara Relief International.',
      galleryImages: [rewardRakorImg],
      videoUrl: '',
      isDummy: false,
    });
  }
  if (
    Array.isArray(parsed.documents) &&
    !parsed.documents.some((d) => d.id === 'doc-reward-rakor-adara-2025')
  ) {
    parsed.documents.push({
      id: 'doc-reward-rakor-adara-2025',
      title: rewardRakorCaption,
      category: 'Galeri Foto',
      subCategory: 'Foto Kegiatan',
      year: 2025,
      fileUrl: rewardRakorImg,
      thumbnailUrl: rewardRakorImg,
      description: rewardRakorCaption,
      isPublic: true,
      allowDownload: true,
      uploadedAt: '2025-01-13',
      isDummy: false,
    });
  }
  if (
    Array.isArray(parsed.adaraActivities) &&
    !parsed.adaraActivities.some((a) => a.id === 'adara-reward-2025')
  ) {
    parsed.adaraActivities.unshift({
      id: 'adara-reward-2025',
      title: rewardRakorCaption,
      category: 'Raker Komunitas Adara',
      date: '2025-01-13',
      location: 'Jakarta',
      coverImage: rewardRakorImg,
      summary: rewardRakorCaption,
      content: rewardRakorCaption,
      galleryImages: [rewardRakorImg],
      externalUrl: 'https://adararelief.com',
      isDummy: false,
    });
  }
  const tabunganQurbanImg = '/assets/aistudio/Program_Tabungan_Qurban_BBQ_KPA_2027.jpg';
  const tabunganQurbanCaption = 'Program Tabungan Qurban BBQ KPA 2027';
  if (
    Array.isArray(parsed.activities) &&
    !parsed.activities.some((a) => a.id === 'act-tabungan-qurban-bbq-2027')
  ) {
    parsed.activities.unshift({
      id: 'act-tabungan-qurban-bbq-2027',
      title: tabunganQurbanCaption,
      category: 'BBQ',
      date: '2026-03-01',
      year: 2026,
      location: 'Kota Tangerang',
      coverImage: tabunganQurbanImg,
      description: tabunganQurbanCaption,
      objective:
        'Memudahkan sahabat KPA Kota Tangerang mempersiapkan qurban kemanusiaan untuk Palestina secara terencana melalui Program Tabungan Qurban BBQ KPA 2027.',
      impact:
        'Partisipasi aktif masyarakat Kota Tangerang dalam menabung qurban bersama KPA dan Adara Relief International.',
      galleryImages: [tabunganQurbanImg],
      videoUrl: '',
      isDummy: false,
    });
  }
  if (
    Array.isArray(parsed.documents) &&
    !parsed.documents.some((d) => d.id === 'doc-tabungan-qurban-bbq-2027')
  ) {
    parsed.documents.unshift({
      id: 'doc-tabungan-qurban-bbq-2027',
      title: tabunganQurbanCaption,
      category: 'Galeri Foto',
      subCategory: 'Foto Kegiatan',
      year: 2026,
      fileUrl: tabunganQurbanImg,
      thumbnailUrl: tabunganQurbanImg,
      description: tabunganQurbanCaption,
      isPublic: true,
      allowDownload: true,
      uploadedAt: '2026-03-01',
      isDummy: false,
    });
  }
  const winterReliefImg =
    '/assets/aistudio/Penyaluran_Winter_Relief__2-5_Desember_2026_a1adb3e5.jpg';
  const winterReliefCaption = 'Penyaluran Winter Relief, 2-5 Desember 2026';
  if (
    Array.isArray(parsed.activities) &&
    !parsed.activities.some((a) => a.id === 'act-winter-relief-2026')
  ) {
    parsed.activities.unshift({
      id: 'act-winter-relief-2026',
      title: winterReliefCaption,
      category: 'Penyaluran Langsung Musim Dingin',
      date: '2026-12-05',
      year: 2026,
      location: 'Pengungsian Palestina, Suriah',
      coverImage: winterReliefImg,
      description: winterReliefCaption,
      objective:
        'Menyalurkan bantuan musim dingin (Winter Relief) dan pakaian hangat dari masyarakat Indonesia bersama KPA Kota Tangerang dan Adara Relief International bagi pengungsi Palestina di Suriah.',
      impact:
        'Paket perlengkapan hangat tersalurkan langsung kepada anak-anak dan keluarga pengungsi Palestina di Suriah pada 2-5 Desember 2026.',
      galleryImages: [winterReliefImg],
      videoUrl: '',
      isDummy: false,
    });
  }
  if (
    Array.isArray(parsed.documents) &&
    !parsed.documents.some((d) => d.id === 'doc-winter-relief-2026')
  ) {
    parsed.documents.unshift({
      id: 'doc-winter-relief-2026',
      title: winterReliefCaption,
      category: 'Galeri Foto',
      subCategory: 'Foto Penyaluran Bantuan',
      year: 2026,
      fileUrl: winterReliefImg,
      thumbnailUrl: winterReliefImg,
      description: winterReliefCaption,
      isPublic: true,
      allowDownload: true,
      uploadedAt: '2026-12-05',
      isDummy: false,
    });
  }
  if (Array.isArray(parsed.activities)) {
    const removedPreviewActivityIds = new Set(['act-1', 'act-2', 'act-3', 'act-4', 'act-5']);
    parsed.activities = parsed.activities.filter((a) => !removedPreviewActivityIds.has(a.id));
  }
  if (Array.isArray(parsed.documents)) {
    const removedPreviewPhotoIds = new Set(['doc-1', 'doc-2', 'doc-3']);
    parsed.documents = parsed.documents.filter((d) => !removedPreviewPhotoIds.has(d.id));
  }
  const dypCoverImg = '/assets/aistudio/Cover_program_DYP_2_98dbc711.jpg';
  if (Array.isArray(parsed.fundraisingPrograms)) {
    parsed.fundraisingPrograms = parsed.fundraisingPrograms.map((p) =>
      p.id === 'prog-2' &&
      (p.coverImage === '/src/assets/images/program_ota_alquran_1796451599790.jpg' ||
        p.coverImage === '/assets/aistudio/Cover_program_DYP_ed166830.jpg')
        ? { ...p, coverImage: dypCoverImg }
        : p
    );
  }
  if (Array.isArray(parsed.successStories)) {
    const removedStoryIds = new Set(['story-1', 'story-2']);
    parsed.successStories = parsed.successStories.filter((s) => !removedStoryIds.has(s.id));
  }
  const sumatraCertImg = '/assets/aistudio/sertifikat_fc50b378.jpeg';
  const sumatraCertCaption = 'Penghargaan Kontribusi pada Banjir Bandang Sumatra';
  if (
    Array.isArray(parsed.awards) &&
    !parsed.awards.some((a) => a.id === 'award-adara-wtp-6-2026')
  ) {
    parsed.awards.unshift({
      id: 'award-adara-wtp-6-2026',
      title: 'Adara Raih Opini WTP untuk Keenam Kalinya (Laporan Keuangan 2025)',
      issuer: 'Auditor Independen · Adara Relief International',
      year: '2026',
      description:
        'Yayasan Adara Relief Internasional kembali meraih Opini Wajar Tanpa Pengecualian (WTP) atas laporan keuangan tahun 2025 — menandai enam tahun berturut-turut mempertahankan opini audit terbaik sebagai bukti komitmen amanah, transparansi, dan integritas pengelolaan donasi.',
      imageUrl: '/assets/aistudio/adara_wtp_6_2026.png',
      isDummy: false,
    });
  }
  if (
    Array.isArray(parsed.awards) &&
    !parsed.awards.some((a) => a.id === 'award-banjir-sumatra-2026')
  ) {
    parsed.awards.unshift({
      id: 'award-banjir-sumatra-2026',
      title: sumatraCertCaption,
      issuer: 'Adara Relief International',
      year: '2026',
      description: sumatraCertCaption,
      imageUrl: sumatraCertImg,
      isDummy: false,
    });
  }
  const flotillaCertImg = '/assets/aistudio/sertifikat_2_b25dacd0.jpeg';
  const flotillaCertCaption = 'Penghargaan Kontribusi pada Kapal Global Sumud Flotilla';
  if (
    Array.isArray(parsed.awards) &&
    !parsed.awards.some((a) => a.id === 'award-global-sumud-flotilla-2025')
  ) {
    parsed.awards.push({
      id: 'award-global-sumud-flotilla-2025',
      title: flotillaCertCaption,
      issuer: 'Adara Relief International',
      year: '2025',
      description: flotillaCertCaption,
      imageUrl: flotillaCertImg,
      isDummy: false,
    });
  }
  const plaqueImg =
    '/assets/aistudio/DONASI_TERBANYAK_KETIGA_DARI_DELAPAN_BELAS_KOMUNITAS_28d51cd2.jfif';
  if (
    Array.isArray(parsed.awards) &&
    !parsed.awards.some((a) => a.id === 'award-jejaring-kemitraan-terkuat')
  ) {
    parsed.awards.push({
      id: 'award-jejaring-kemitraan-terkuat',
      title: 'Terkuat dalam Jejaring dan Kemitraan Strategis (Donasi Terbanyak Ke-3 dari 18 Komunitas)',
      issuer: 'Adara Relief International',
      year: '2025',
      description:
        'Penghargaan atas dedikasi serta kontribusi luar biasa dalam membersamai perjuangan Ibu dan Anak Palestina.',
      imageUrl: plaqueImg,
      isDummy: false,
    });
  }
  const subsidiKonfImg = '/assets/aistudio/WhatsApp_Image_2026-12-16_at_06.41.16_f60e502f.jpeg';
  if (
    Array.isArray(parsed.awards) &&
    !parsed.awards.some((a) => a.id === 'award-apresiasi-subsidi-konferensi-2026')
  ) {
    parsed.awards.push({
      id: 'award-apresiasi-subsidi-konferensi-2026',
      title: 'Apresiasi untuk Komunitas · Dukungan Subsidi Perjalanan Konferensi Rp 10.000.000',
      issuer: 'Adara Relief International',
      year: '2026',
      description:
        'Dukungan subsidi perjalanan konferensi senilai Rp 10.000.000 untuk Komunitas Pecinta Al Aqsha Kota Tangerang (berlaku hingga 31 Desember 2026).',
      imageUrl: subsidiKonfImg,
      isDummy: false,
    });
  }
  const programTerbanyakImg = '/assets/aistudio/Apresiasi_Program_Terbanyak_a3b7fee0.jpeg';
  if (
    Array.isArray(parsed.awards) &&
    !parsed.awards.some((a) => a.id === 'award-program-terbanyak')
  ) {
    parsed.awards.push({
      id: 'award-program-terbanyak',
      title: 'Penghargaan Komunitas: Program Terbanyak',
      issuer: 'Adara Relief International',
      year: '2025',
      description:
        'Penghargaan Komunitas Program Terbanyak kepada Komunitas Pecinta Al-Aqsa oleh Hj. Nurjanah Hulwani, S.Ag., M.E.',
      imageUrl: programTerbanyakImg,
      isDummy: false,
    });
  }
  if (Array.isArray(parsed.awards)) {
    const removedPreviewAwardIds = new Set(['award-1', 'award-2']);
    parsed.awards = parsed.awards.filter((a) => !removedPreviewAwardIds.has(a.id));
  }
  return parsed;
}

export function createSeedDatabase(): KpaDatabaseSchema {
  return {
    profile: {
      name: 'KPA (Komunitas Pecinta Al Aqsha) Kota Tangerang',
      vision: OFFICIAL_VISION,
      mission: [
        'Membangun jejaring kolaborasi lintas pemerintahan, pengusaha, DKM, MT, sekolah/kampus, komunitas, lembaga, dan mitra kemanusiaan di Kota Tangerang dan sekitarnya.',
        'Menyelenggarakan program edukasi sejarah Al-Aqsha, kajian kemanusiaan, dan aksi solidaritas Palestina secara terstruktur serta berkelanjutan.',
        'Memfasilitasi penyaluran amanah donasi masyarakat secara transparan, akuntabel, dan mudah diakses melalui kanal digital resmi.',
        'Membina relawan dan Duta KPA yang berkarakter amanah, komunikatif, dan berdedikasi bagi gerakan kecintaan kemanusiaan.',
      ],
      aboutHeadline: 'Bersama dalam Kecintaan, Bergerak dalam Kebaikan.',
      aboutSummary:
        'Komunitas Pecinta Al Aqsha (KPA) Kota Tangerang adalah ruang kolaborasi kemanusiaan dan edukasi publik yang berfokus pada penguatan kecintaan masyarakat terhadap Masjid Al-Aqsha dan rakyat Palestina.',
      history: `SEJARAH LAUNCHING KPA KOTA TANGERANG

Berawal dari Kecintaan, Bertumbuh Menjadi Gerakan Solidaritas Palestina

Jauh sebelum Komunitas Pecinta Al Aqsha (KPA) Kota Tangerang resmi diluncurkan, semangat kecintaan dan solidaritas terhadap Palestina telah tumbuh melalui berbagai kegiatan edukasi dan aksi kemanusiaan.

Selama kurang lebih tiga tahun, kegiatan kecintaan terhadap Palestina secara konsisten dilaksanakan dua kali dalam setahun, dengan TPA Abatatsa, Masjid Al Muhajirin, Buana Gardenia, sebagai pusat kegiatan.

Berbagai program diselenggarakan untuk membangun kesadaran dan kecintaan masyarakat terhadap Palestina, di antaranya seminar, kajian, pelatihan berkisah, kegiatan daur ulang, hingga perlombaan antartaman pendidikan Al-Qur'an (TPA).

Kegiatan ini mendapat sambutan positif dari para santri, walisantri, serta masyarakat sekitar yang antusias berpartisipasi dalam setiap agenda.

Tonggak Pembentukan KPA Kota Tangerang
Pada Juni 2018, Ketua Adara Relief International memberikan amanah sekaligus mandat kepada Ibu Nieke Pangeran, S.Kom untuk membentuk komunitas ke-6 Adara Relief International, yaitu Komunitas Pecinta Al Aqsha (KPA) Kota Tangerang.

Dalam proses pembentukannya, terdapat beberapa elemen utama yang perlu dipersiapkan, meliputi:
• Pembentukan Badan Pengurus Harian (BPH).
• Penyusunan struktur dan komposisi kepengurusan.
• Penyiapan sekretariat komunitas.
• Perancangan identitas visual berupa logo.
• Perumusan visi dan misi komunitas sebagai landasan gerak organisasi.

Alhamdulillah, atas pertolongan dan kemudahan dari Allah SWT, seluruh tahapan persiapan dapat dilalui dengan baik.

Launching dan Pelantikan Pengurus
Puncak dari proses pembentukan tersebut adalah terselenggaranya kegiatan Launching, Training for Trainers (TFT), dan Pelantikan Pengurus KPA Kota Tangerang.

Kegiatan bersejarah ini dilaksanakan pada:
Hari/Tanggal: Ahad, 5 Agustus 2018
Tempat: Masjid Al Muhajirin, Buana Gardenia, Kota Tangerang
Pelaksana pelantikan: Sekretaris Jenderal Adara Relief International, Ustadzah Sri Vira Chandra, S.S., M.A

Momentum ini menjadi tonggak resmi berdirinya KPA Kota Tangerang sebagai bagian dari jaringan komunitas Adara Relief International.

Sejak saat itu, kecintaan yang sebelumnya tumbuh melalui kegiatan edukasi dan aksi solidaritas mulai dihimpun dalam sebuah wadah komunitas yang lebih terstruktur, dengan semangat membangun kesadaran, menguatkan kecintaan, serta menggerakkan kontribusi nyata untuk Palestina dan pembebasan Al Aqsha.

KPA Kota Tangerang: Berawal dari Kecintaan, Bergerak dalam Barisan, dan Bertumbuh dalam Perjuangan.`,
      objectives: [
        'Menghadirkan informasi terpercaya mengenai kondisi Palestina dan kemuliaan Masjid Al-Aqsha.',
        'Menggerakkan partisipasi aktif masyarakat Kota Tangerang dalam program bantuan darurat maupun pemberdayaan berkelanjutan.',
        'Menjaga akuntabilitas pengelolaan amanah donatur melalui pelaporan dan dokumentasi terbuka.',
      ],
      values: [
        {
          title: 'Amanah & Transparan',
          description:
            'Setiap kontribusi dan program dipertanggungjawabkan secara jelas melalui dokumentasi penyaluran dan laporan terbuka.',
        },
        {
          title: 'Kolaboratif',
          description:
            'Memperluas jaringan bersama Pemerintahan, Pengusaha, DKM, MT, Sekolah/Kampus, Komunitas, lembaga sosial, dan mitra kemanusiaan.',
        },
        {
          title: 'Responsif & Berkelanjutan',
          description:
            'Mengoptimalkan gerak relawan baik untuk respons kemanusiaan darurat maupun program jangka panjang.',
        },
        {
          title: 'Inklusif & Memudahkan',
          description:
            'Menghadirkan akses informasi, edukasi, relawan, dan donasi yang ramah bagi seluruh lapisan masyarakat.',
        },
      ],
      secretariatAddress:
        'Buana Gardenia Blok F1 No. 16 RT 03/RW 04, Kelurahan Pinang, Kota Tangerang, Banten 15145',
      whatsappNumber: '085214138900',
      instagramUrl: 'https://www.instagram.com/kpakotatangerang/',
      facebookUrl: 'https://www.facebook.com/KPAKotaTangerang',
      wakafOrbitUrl: 'https://wakaforbit.org/',
      adaraWebsiteUrl: 'https://adararelief.com',
      email: 'kpakotatangerang@gmail.com',
      paymentInfo: createDefaultAdaraPaymentInfo(''),
      baselineStats: {
        extraActivities: 0,
        extraVolunteers: 0,
        extraDonors: 0,
        extraPartners: 0,
        extraProgramsCompleted: 0,
      },
    },
    orgMembers: createDefaultOrgMembers(),
    programCoordinators: createDefaultProgramCoordinators(),
    activities: [
      {
        id: 'act-bbq-lebanon-2024',
        title: 'Penyaluran Bagi-Bagi Qurban di Lebanon 2024',
        category: 'BBQ',
        date: '2024-06-17',
        year: 2024,
        location: 'Pengungsian Palestina, Lebanon',
        coverImage:
          '/assets/aistudio/Penyaluran_Bagi-Bagi_Qurban_2024_di_Lebanon_4bd184c6.jpg',
        description: 'Penyaluran Bagi-Bagi Qurban di Lebanon 2024',
        objective:
          'Menyalurkan amanah hewan qurban dari sahabat KPA Kota Tangerang bersama Adara Relief International untuk pengungsi Palestina di Lebanon.',
        impact:
          'Amanah qurban masyarakat Kota Tangerang tersalurkan langsung kepada keluarga pengungsi Palestina di Lebanon.',
        galleryImages: [
          '/assets/aistudio/Penyaluran_Bagi-Bagi_Qurban_2024_di_Lebanon_4bd184c6.jpg',
        ],
        videoUrl: '',
        isDummy: false,
      },
      {
        id: 'act-wakaf-orbit-yordania-2025',
        title:
          'Penyaluran bantuan HHR Wakaf Orbit untuk anak-anak Palestina di pengungsian Palestina Yordania, 2025',
        category: 'Penyaluran Langsung Musim Dingin',
        date: '2025-12-01',
        year: 2025,
        location: 'Pengungsian Palestina, Yordania',
        coverImage:
          '/assets/aistudio/Penyaluran_bantuan_HHR_Wakaf_Orbit_untuk_anak-anak_Palestina_di_pengungsian_Palestina_Yordania__2025_3_f354bb77.jpg',
        description:
          'Penyaluran bantuan HHR Wakaf Orbit untuk anak-anak Palestina di pengungsian Palestina Yordania, 2025',
        objective:
          'Menyalurkan amanah program HHR Sinergi Wakaf Orbit secara langsung untuk membantu anak-anak Palestina di pengungsian Yordania.',
        impact:
          'Bantuan kebutuhan pakaian dan perlengkapan anak tersalurkan langsung kepada anak-anak pengungsi Palestina di Yordania bersama tim penyalur.',
        galleryImages: [
          '/assets/aistudio/Penyaluran_bantuan_HHR_Wakaf_Orbit_untuk_anak-anak_Palestina_di_pengungsian_Palestina_Yordania__2025_3_f354bb77.jpg',
        ],
        videoUrl: '',
        isDummy: false,
      },
      {
        id: 'act-istanbul-2024',
        title:
          'Delegasi Indonesia untuk Konferensi Internasional Al Quds dan Palestina, Istanbul, Turki, 18-20 Mei 2024',
        category: 'Raker Komunitas Adara',
        date: '2024-05-18',
        year: 2024,
        location: 'Istanbul, Turki',
        coverImage:
          '/assets/aistudio/Delegasi_Indonesia_untuk_konferensi_internasional_Al_Quds_dan_Palestina__Istanbul__Turki__18-20_Mei_2024_ba59aff8.jpg',
        description:
          'Delegasi Indonesia untuk Konferensi Internasional Al Quds dan Palestina, Istanbul, Turki, 18-20 Mei 2024',
        objective:
          'Memperkuat jejaring solidaritas internasional serta kolaborasi gerakan kemanusiaan untuk Al-Quds dan Palestina bersama delegasi Indonesia.',
        impact:
          'Terjalinnya sinergi lintas lembaga kemanusiaan Indonesia (KPIPA, Adara, Al Aqsha, Harum Care) pada forum internasional di Istanbul.',
        galleryImages: [
          '/assets/aistudio/Delegasi_Indonesia_untuk_konferensi_internasional_Al_Quds_dan_Palestina__Istanbul__Turki__18-20_Mei_2024_ba59aff8.jpg',
        ],
        videoUrl: '',
        isDummy: false,
      },
      {
        id: 'act-ruwad-xii-2021',
        title: 'Delegasi KPA di acara Ruwad XII September 2021 di Turki',
        category: 'Ruwad',
        date: '2021-09-01',
        year: 2021,
        location: 'Turki',
        coverImage:
          '/assets/aistudio/Delegasi_KPA_di_acara_Ruwad_XII_September_2021_di_Turki_dbd1dfe5.jpeg',
        description: 'Delegasi KPA di acara Ruwad XII September 2021 di Turki',
        objective:
          'Menghadiri forum internasional Ruwad XII di Turki untuk memperkuat kiprah, wawasan, dan jejaring solidaritas Al-Quds serta Palestina.',
        impact:
          'Keterwakilan delegasi KPA dalam kolaborasi dan penguatan gerakan kepalestinaan lintas negara.',
        galleryImages: [
          '/assets/aistudio/Delegasi_KPA_di_acara_Ruwad_XII_September_2021_di_Turki_dbd1dfe5.jpeg',
        ],
        videoUrl: '',
        isDummy: false,
      },
      {
        id: 'act-aksi-monas-2024',
        title:
          'Aksi Solidaritas Palestina bersama warga Buana Gardenia sekitarnya di Monas, 25 Agustus 2024',
        category: 'Aksi Solidaritas Palestina',
        date: '2024-08-25',
        year: 2024,
        location: 'Monas, Jakarta Pusat',
        coverImage:
          '/assets/aistudio/Aksi_Solidaritas_Palestina_bersama_warga_Buana_Gardenia_sekitarnya_di_Monas_25_Agustus_2024_c12d1de7.jpeg',
        description:
          'Aksi Solidaritas Palestina bersama warga Buana Gardenia sekitarnya di Monas, 25 Agustus 2024',
        objective:
          'Menggerakkan solidaritas kemanusiaan dan menyuarakan dukungan bagi rakyat Palestina bersama warga Buana Gardenia dan sekitarnya.',
        impact:
          'Terbangunnya kebersamaan lintas warga serta penguatan kepedulian publik terhadap perjuangan Palestina.',
        galleryImages: [
          '/assets/aistudio/Aksi_Solidaritas_Palestina_bersama_warga_Buana_Gardenia_sekitarnya_di_Monas_25_Agustus_2024_c12d1de7.jpeg',
        ],
        videoUrl: '',
        isDummy: false,
      },
      {
        id: 'act-aksi-kedutaan-as-2024',
        title: 'Aksi Solidaritas Palestina di Kedutaan Amerika, 2024',
        category: 'Aksi Solidaritas Palestina',
        date: '2024-06-01',
        year: 2024,
        location: 'Kedutaan Besar Amerika Serikat, Jakarta Pusat',
        coverImage:
          '/assets/aistudio/Aksi_Solidaritas_Palestina_di_Kedutaan_Amerika__2024_bd180c3e.jpeg',
        description: 'Aksi Solidaritas Palestina di Kedutaan Amerika, 2024',
        objective:
          'Menyuarakan solidaritas kemanusiaan dan dukungan bagi rakyat Palestina melalui aksi bersama di depan Kedutaan Besar Amerika Serikat.',
        impact:
          'Menguatkan barisan solidaritas pengurus dan relawan KPA Kota Tangerang dalam memperjuangkan kemerdekaan Palestina.',
        galleryImages: [
          '/assets/aistudio/Aksi_Solidaritas_Palestina_di_Kedutaan_Amerika__2024_bd180c3e.jpeg',
        ],
        videoUrl: '',
        isDummy: false,
      },
      {
        id: 'act-aksi-rw04-buana-gardenia',
        title: 'Aksi Solidaritas Palestina KPA bersama warga RW 04 Buana Gardenia',
        category: 'Aksi Solidaritas Palestina',
        date: '2024-08-01',
        year: 2024,
        location: 'RW 04 Buana Gardenia, Kota Tangerang',
        coverImage:
          '/assets/aistudio/Aksi_Solidaritas_Palestina_KPA_bersama_warga_RW_04_Buana_Gardenia_ce7c5df3.jpeg',
        description: 'Aksi Solidaritas Palestina KPA bersama warga RW 04 Buana Gardenia',
        objective:
          'Mengedukasi masyarakat dan menumbuhkan kepedulian lintas generasi terhadap perjuangan kemanusiaan Palestina bersama warga RW 04 Buana Gardenia.',
        impact:
          'Menguatkan solidaritas warga serta menanamkan nilai kecintaan terhadap Palestina sejak usia dini.',
        galleryImages: [
          '/assets/aistudio/Aksi_Solidaritas_Palestina_KPA_bersama_warga_RW_04_Buana_Gardenia_ce7c5df3.jpeg',
        ],
        videoUrl: '',
        isDummy: false,
      },
      {
        id: 'act-bbq-yordania-2025',
        title: 'Penyaluran BBQ di Camp Gaza Yordania, 16 Juli 2025',
        category: 'BBQ',
        date: '2025-07-16',
        year: 2025,
        location: 'Camp Gaza, Yordania',
        coverImage:
          '/assets/aistudio/Penyaluran_BBQ_di_Camp_Gaza_Yordania_16_Juli_2025.jpg',
        description: 'Penyaluran BBQ di Camp Gaza Yordania, 16 Juli 2025',
        objective:
          'Menyalurkan amanah program Bagi-Bagi Qurban (BBQ) secara langsung kepada keluarga pengungsi Palestina di Camp Gaza, Yordania.',
        impact:
          'Menghadirkan kebahagiaan dan manfaat pangan bergizi bagi para penerima manfaat qurban kemanusiaan.',
        galleryImages: [
          '/assets/aistudio/Penyaluran_BBQ_di_Camp_Gaza_Yordania_16_Juli_2025.jpg',
        ],
        videoUrl: '',
        isDummy: false,
      },
      {
        id: 'act-milad-ke8-kpa-2026',
        title:
          'Milad ke8 KPA, Mesjid Nurul Iman Komplek Keuangan Karang Tengah, Ahad, 13 September 2026',
        category: 'Milad KPA',
        date: '2026-09-13',
        year: 2026,
        location: 'Masjid Nurul Iman, Komplek Keuangan, Karang Tengah, Kota Tangerang',
        coverImage: '/assets/aistudio/Milad_ke8_KPA_Mesjid_Nurul_Iman_13_September_2026.jpg',
        description:
          'Milad ke8 KPA, Mesjid Nurul Iman Komplek Keuangan Karang Tengah, Ahad, 13 September 2026',
        objective:
          'Memperingati Milad ke-8 KPA Kota Tangerang melalui Seminar Health for Gaza dan Training for Trainer (TFT) Kepalestinaan bertema Cinta Rasul, Cinta Al-Aqsha.',
        impact:
          'Menguatkan ruhiyah, meningkatkan kompetensi kepalestinaan, serta memperkokoh solidaritas untuk Al-Aqsha dan Gaza.',
        galleryImages: ['/assets/aistudio/Milad_ke8_KPA_Mesjid_Nurul_Iman_13_September_2026.jpg'],
        videoUrl: '',
        isDummy: false,
      },
      {
        id: 'act-aceh-tamiang-2026',
        title: 'Penyaluran Bantuan Bencana Aceh Tamiang',
        category: 'Penyaluran Langsung Sumur Bor Aceh Tamiang',
        date: '2026-02-15',
        year: 2026,
        location: 'Kabupaten Aceh Tamiang, Aceh',
        coverImage: '/assets/aistudio/Penyaluran_Bantuan_Bencana_Aceh_Tamiang.jpg',
        description: 'Penyaluran Bantuan Bencana Aceh Tamiang',
        objective:
          'Menyalurkan bantuan kemanusiaan bagi masyarakat terdampak bencana di Aceh Tamiang bersama kolaborasi lembaga kepalestinaan.',
        impact:
          'Bantuan kemanusiaan dan logistik darurat tersalurkan kepada warga terdampak bencana di Aceh Tamiang.',
        galleryImages: ['/assets/aistudio/Penyaluran_Bantuan_Bencana_Aceh_Tamiang.jpg'],
        videoUrl: '',
        isDummy: false,
      },
      {
        id: 'act-workshop-jurnalistik',
        title: 'Workshop Jurnalistik KPA',
        category: 'Raker KPA',
        date: '2025-11-10',
        year: 2025,
        location: 'Kota Tangerang',
        coverImage: '/assets/aistudio/Workshop_Jurnalistik_KPA_2e515de9.jpg',
        description: 'Workshop Jurnalistik KPA',
        objective:
          'Membekali relawan, pelajar, dan sahabat KPA keterampilan jurnalistik serta penulisan konten dakwah kemanusiaan.',
        impact:
          'Peserta mampu menyusun liputan dan konten edukasi publik mengenai Palestina dan Al-Aqsha secara terstruktur.',
        galleryImages: ['/assets/aistudio/Workshop_Jurnalistik_KPA_2e515de9.jpg'],
        videoUrl: '',
        isDummy: false,
      },
      {
        id: 'act-aksi-solidaritas-2024',
        title:
          'Membawa rombongan masyarakat Tangerang pada Aksi Solidaritas Palestina, 8 Januari 2024',
        category: 'Aksi Solidaritas Palestina',
        date: '2024-01-08',
        year: 2024,
        location: 'Jakarta & Kota Tangerang',
        coverImage: '/assets/aistudio/Aksi_Solidaritas_Palestina_8_Januari_2024.jpg',
        description:
          'Membawa rombongan masyarakat Tangerang pada Aksi Solidaritas Palestina, 8 Januari 2024',
        objective:
          'Menggerakkan dan mendampingi rombongan masyarakat Kota Tangerang dalam aksi solidaritas bersama untuk Palestina.',
        impact:
          'Partisipasi aktif warga Kota Tangerang menyuarakan dukungan kemanusiaan bagi kemerdekaan Palestina.',
        galleryImages: ['/assets/aistudio/Aksi_Solidaritas_Palestina_8_Januari_2024.jpg'],
        videoUrl: '',
        isDummy: false,
      },
      {
        id: 'act-reward-rakor-adara-2025',
        title: 'Reward KPA di Rakor Komunitas- Adara, 13 Januari 2025',
        category: 'Raker Komunitas Adara',
        date: '2025-01-13',
        year: 2025,
        location: 'Jakarta',
        coverImage:
          '/assets/aistudio/Reward_KPA_di_Rakor_Komunitas-_Adara__13_Januari_2025_03d317a6.jpeg',
        description: 'Reward KPA di Rakor Komunitas- Adara, 13 Januari 2025',
        objective:
          'Menghadiri Rapat Koordinasi Komunitas Adara sekaligus menerima apresiasi subsidi biaya konferensi dan voucher gerai.',
        impact:
          'Penguatan peran KPA Kota Tangerang sebagai komunitas aktif dalam jejaring Adara Relief International.',
        galleryImages: [
          '/assets/aistudio/Reward_KPA_di_Rakor_Komunitas-_Adara__13_Januari_2025_03d317a6.jpeg',
        ],
        videoUrl: '',
        isDummy: false,
      },
      {
        id: 'act-tabungan-qurban-bbq-2027',
        title: 'Program Tabungan Qurban BBQ KPA 2027',
        category: 'BBQ',
        date: '2026-03-01',
        year: 2026,
        location: 'Kota Tangerang',
        coverImage: '/assets/aistudio/Program_Tabungan_Qurban_BBQ_KPA_2027.jpg',
        description: 'Program Tabungan Qurban BBQ KPA 2027',
        objective:
          'Memudahkan sahabat KPA Kota Tangerang mempersiapkan qurban kemanusiaan untuk Palestina secara terencana melalui Program Tabungan Qurban BBQ KPA 2027.',
        impact:
          'Partisipasi aktif masyarakat Kota Tangerang dalam menabung qurban bersama KPA dan Adara Relief International.',
        galleryImages: ['/assets/aistudio/Program_Tabungan_Qurban_BBQ_KPA_2027.jpg'],
        videoUrl: '',
        isDummy: false,
      },
      {
        id: 'act-winter-relief-2026',
        title: 'Penyaluran Winter Relief, 2-5 Desember 2026',
        category: 'Penyaluran Langsung Musim Dingin',
        date: '2026-12-05',
        year: 2026,
        location: 'Pengungsian Palestina, Suriah',
        coverImage:
          '/assets/aistudio/Penyaluran_Winter_Relief__2-5_Desember_2026_a1adb3e5.jpg',
        description: 'Penyaluran Winter Relief, 2-5 Desember 2026',
        objective:
          'Menyalurkan bantuan musim dingin (Winter Relief) dan pakaian hangat dari masyarakat Indonesia bersama KPA Kota Tangerang dan Adara Relief International bagi pengungsi Palestina di Suriah.',
        impact:
          'Paket perlengkapan hangat tersalurkan langsung kepada anak-anak dan keluarga pengungsi Palestina di Suriah pada 2-5 Desember 2026.',
        galleryImages: [
          '/assets/aistudio/Penyaluran_Winter_Relief__2-5_Desember_2026_a1adb3e5.jpg',
        ],
        videoUrl: '',
        isDummy: false,
      },
    ],
    adaraActivities: [
      {
        id: 'adara-reward-2025',
        title: 'Reward KPA di Rakor Komunitas- Adara, 13 Januari 2025',
        category: 'Raker Komunitas Adara',
        date: '2025-01-13',
        location: 'Jakarta',
        coverImage:
          '/assets/aistudio/Reward_KPA_di_Rakor_Komunitas-_Adara__13_Januari_2025_03d317a6.jpeg',
        summary: 'Reward KPA di Rakor Komunitas- Adara, 13 Januari 2025',
        content: 'Reward KPA di Rakor Komunitas- Adara, 13 Januari 2025',
        galleryImages: [
          '/assets/aistudio/Reward_KPA_di_Rakor_Komunitas-_Adara__13_Januari_2025_03d317a6.jpeg',
        ],
        externalUrl: 'https://adararelief.com',
        isDummy: false,
      },
      {
        id: 'adara-1',
        title: 'Kolaborasi Komunitas Adara untuk Ketahanan Keluarga & Anak Palestina',
        category: 'Kolaborasi Strategis',
        date: '2025-11-02',
        location: 'Tangerang Raya',
        coverImage: '/src/assets/images/success_story_impact_1796451599292.jpg',
        summary:
          'Sinergi KPA Kota Tangerang bersama Adara Relief International dalam menggalang kecintaan publik untuk perlindungan perempuan dan anak di Palestina.',
        content:
          'Melalui jejaring Komunitas Sahabat Adara, KPA Kota Tangerang memfasilitasi penyaluran bantuan terverifikasi yang berfokus pada kebutuhan dasar keluarga, pendidikan anak yatim, dan layanan kesehatan darurat di Palestina.',
        galleryImages: ['/src/assets/images/success_story_impact_1796451599292.jpg'],
        externalUrl: 'https://adararelief.com',
        isDummy: true,
      },
      {
        id: 'adara-2',
        title: 'Rapat Kerja & Pelatihan Penggerak Komunitas Adara',
        category: 'Penguatan Kapasitas',
        date: '2025-08-22',
        location: 'Jakarta & Kota Tangerang',
        coverImage: '/src/assets/images/sinergi_wakaf_orbit_1796451598769.jpg',
        summary:
          'Forum penyelarasan standar pelaporan, transparansi donasi, serta komunikasi kemanusiaan antara KPA daerah dan tim Adara.',
        content:
          'Pertemuan strategis ini memastikan setiap program yang digulirkan di tingkat kota memiliki alur pertanggungjawaban yang rapi dan dokumentasi yang mudah diakses masyarakat.',
        galleryImages: ['/src/assets/images/sinergi_wakaf_orbit_1796451598769.jpg'],
        externalUrl: 'https://adararelief.com',
        isDummy: true,
      },
    ],
    fundraisingPrograms: [
      {
        id: 'prog-1',
        title: 'Paket Pangan & Medis Darurat Keluarga Gaza',
        slug: 'paket-pangan-medis-gaza',
        summary:
          'Penyaluran sembako keluarga, air bersih layak minum, dan perlengkapan medis esensial bagi warga terdampak krisis kemanusiaan.',
        description:
          'Program prioritas KPA Kota Tangerang untuk memudahkan masyarakat mengirimkan bantuan pangan darurat dan obat-obatan. Seluruh donasi dicatat dalam sistem dan disalurkan melalui jalur kemanusiaan resmi.',
        coverImage: '/src/assets/images/success_story_impact_1796451599292.jpg',
        targetAmount: 250000000,
        collectedAmount: 162500000,
        status: 'Aktif',
        deadline: '2026-12-31',
        category: 'Bantuan Kemanusiaan',
        beneficiaries: '500+ Keluarga di Gaza & Pengungsian',
        isDummy: true,
      },
      {
        id: 'prog-2',
        title: 'Orang Tua Asuh (OTA HAQ & OTA DYP) Anak Palestina',
        slug: 'orang-tua-asuh-palestina',
        summary:
          'Program pendampingan berkelanjutan bagi anak yatim dan pelajar penghafal Al-Quran serta pemenuhan kebutuhan hidup dasar.',
        description:
          'Menghubungkan kecintaan keluarga di Tangerang dengan kebutuhan pendidikan dan nafkah anak-anak Palestina melalui skema donasi berkala yang terukur.',
        coverImage: '/assets/aistudio/Cover_program_DYP_2_98dbc711.jpg',
        targetAmount: 150000000,
        collectedAmount: 114000000,
        status: 'Aktif',
        deadline: '2026-12-31',
        category: 'Pendidikan & Santunan',
        beneficiaries: '120 Anak Yatim & Pelajar',
        isDummy: true,
      },
      {
        id: 'prog-3',
        title: 'Sumur Bor Air Bersih & Infrastruktur Kemanusiaan',
        slug: 'sumur-bor-air-bersih',
        summary:
          'Penyediaan akses air bersih permanen melalui pembangunan sumur bor di titik krisis air, termasuk penyaluran Aceh Tamiang.',
        description:
          'Menghadirkan solusi air bersih jangka panjang bagi komunitas yang kesulitan air layak konsumsi dan sanitasi.',
        coverImage: '/assets/aistudio/cover_sumur_bor_af6a08b9.jpg',
        targetAmount: 120000000,
        collectedAmount: 120000000,
        status: 'Tercapai',
        deadline: '2025-11-30',
        category: 'Infrastruktur Air Bersih',
        beneficiaries: '120+ Kepala Keluarga Aceh Tamiang',
        isDummy: true,
      },
    ],
    successStories: [],
    awards: [
      {
        id: 'award-adara-wtp-6-2026',
        title: 'Adara Raih Opini WTP untuk Keenam Kalinya (Laporan Keuangan 2025)',
        issuer: 'Auditor Independen · Adara Relief International',
        year: '2026',
        description:
          'Yayasan Adara Relief Internasional kembali meraih Opini Wajar Tanpa Pengecualian (WTP) atas laporan keuangan tahun 2025 — menandai enam tahun berturut-turut mempertahankan opini audit terbaik sebagai bukti komitmen amanah, transparansi, dan integritas pengelolaan donasi.',
        imageUrl: '/assets/aistudio/adara_wtp_6_2026.png',
        isDummy: false,
      },
      {
        id: 'award-banjir-sumatra-2026',
        title: 'Penghargaan Kontribusi pada Banjir Bandang Sumatra',
        issuer: 'Adara Relief International',
        year: '2026',
        description: 'Penghargaan Kontribusi pada Banjir Bandang Sumatra',
        imageUrl: '/assets/aistudio/sertifikat_fc50b378.jpeg',
        isDummy: false,
      },
      {
        id: 'award-global-sumud-flotilla-2025',
        title: 'Penghargaan Kontribusi pada Kapal Global Sumud Flotilla',
        issuer: 'Adara Relief International',
        year: '2025',
        description: 'Penghargaan Kontribusi pada Kapal Global Sumud Flotilla',
        imageUrl: '/assets/aistudio/sertifikat_2_b25dacd0.jpeg',
        isDummy: false,
      },
      {
        id: 'award-jejaring-kemitraan-terkuat',
        title:
          'Terkuat dalam Jejaring dan Kemitraan Strategis (Donasi Terbanyak Ke-3 dari 18 Komunitas)',
        issuer: 'Adara Relief International',
        year: '2025',
        description:
          'Penghargaan atas dedikasi serta kontribusi luar biasa dalam membersamai perjuangan Ibu dan Anak Palestina.',
        imageUrl:
          '/assets/aistudio/DONASI_TERBANYAK_KETIGA_DARI_DELAPAN_BELAS_KOMUNITAS_28d51cd2.jfif',
        isDummy: false,
      },
      {
        id: 'award-apresiasi-subsidi-konferensi-2026',
        title:
          'Apresiasi untuk Komunitas · Dukungan Subsidi Perjalanan Konferensi Rp 10.000.000',
        issuer: 'Adara Relief International',
        year: '2026',
        description:
          'Dukungan subsidi perjalanan konferensi senilai Rp 10.000.000 untuk Komunitas Pecinta Al Aqsha Kota Tangerang (berlaku hingga 31 Desember 2026).',
        imageUrl: '/assets/aistudio/WhatsApp_Image_2026-12-16_at_06.41.16_f60e502f.jpeg',
        isDummy: false,
      },
      {
        id: 'award-program-terbanyak',
        title: 'Penghargaan Komunitas: Program Terbanyak',
        issuer: 'Adara Relief International',
        year: '2025',
        description:
          'Penghargaan Komunitas Program Terbanyak kepada Komunitas Pecinta Al-Aqsa oleh Hj. Nurjanah Hulwani, S.Ag., M.E.',
        imageUrl: '/assets/aistudio/Apresiasi_Program_Terbanyak_a3b7fee0.jpeg',
        isDummy: false,
      },
    ],
    donors: [
      {
        id: 'don-1',
        name: 'Majelis Taklim Al-Ikhlas Pinang',
        entityType: 'Mitra Masjid/Sekolah',
        phone: '081200000001',
        email: 'contoh-mitra1@example.com',
        contributionHistory: 'Dukungan rutin program pangan Gaza & sumur bor',
        programSupported: 'Paket Pangan & Medis Darurat Keluarga Gaza',
        totalAmount: 25000000,
        joinedDate: '2025-02-10',
        publicConsent: true,
        notes: '',
        isDummy: true,
      },
      {
        id: 'don-2',
        name: 'Komunitas Sahabat Kebaikan Tangerang',
        entityType: 'Donatur Komunitas',
        phone: '081200000002',
        email: 'contoh-mitra2@example.com',
        contributionHistory: 'Penggalangan solidaritas Ramadhan & Musim Dingin',
        programSupported: 'Orang Tua Asuh (OTA HAQ & OTA DYP) Anak Palestina',
        totalAmount: 18500000,
        joinedDate: '2025-04-05',
        publicConsent: true,
        notes: '',
        isDummy: true,
      },
      {
        id: 'don-3',
        name: 'Hamba Allah (Donatur Privat)',
        entityType: 'Donatur Individu',
        phone: '081200000003',
        email: 'contoh-privat@example.com',
        contributionHistory: 'Wakaf Sumur Bor Aceh Tamiang',
        programSupported: 'Sumur Bor Air Bersih & Infrastruktur Kemanusiaan',
        totalAmount: 15000000,
        joinedDate: '2025-07-19',
        publicConsent: false,
        notes: 'Tidak dipublikasikan ke umum',
        isDummy: true,
      },
    ],
    volunteers: [
      {
        id: 'vol-1',
        fullName: 'Contoh Pendaftar Relawan (Preview)',
        whatsapp: '081300000001',
        email: 'relawan-preview@example.com',
        domicile: 'Pinang, Kota Tangerang',
        contributionType: 'Relawan Kegiatan',
        reason: 'Ingin berkontribusi aktif dalam kegiatan edukasi dan penyaluran KPA.',
        orgExperience: 'Aktif di organisasi pemuda masjid',
        privacyConsent: true,
        status: 'Aktif',
        submittedAt: '2025-10-12T09:30:00.000Z',
        isDummy: true,
      },
    ],
    wakafOrbit: {
      headline: 'Sinergi Wakaf Orbit KPA',
      subheadline:
        'Mengubah Kecintaan Menjadi Keberkahan Produktif dan Berkelanjutan untuk Palestina.',
      description:
        'Sinergi Wakaf Orbit KPA adalah inisiatif kolaborasi wakaf produktif dan pemberdayaan ekonomi umat yang hasilnya dialirkan secara berkelanjutan untuk menopang operasional dakwah Al-Aqsha, edukasi masyarakat, serta bantuan kemanusiaan Palestina.',
      objectives: [
        'Membangun kemandirian dukungan program kemanusiaan melalui aset wakaf yang produktif.',
        'Memudahkan masyarakat Kota Tangerang berpartisipasi dalam amal jariyah yang terkelola profesional.',
        'Memperluas ekosistem kolaborasi antara wakif, komunitas, dan pelaku usaha lokal.',
      ],
      benefits: [
        'Pahala jariyah berkelanjutan yang terus mengalir selama aset produktif memberikan manfaat.',
        'Dukungan terstruktur bagi program edukasi Masjid Al-Aqsha dan bantuan rakyat Palestina.',
        'Pelaporan pengelolaan berkala yang dapat dipantau secara transparan.',
      ],
      participationSteps: [
        {
          step: '01',
          title: 'Konsultasi Program',
          detail:
            'Hubungi admin KPA Kota Tangerang melalui WhatsApp untuk memahami skema dan fokus penyaluran Wakaf Orbit.',
        },
        {
          step: '02',
          title: 'Niat & Akad Wakaf',
          detail:
            'Tentukan bentuk partisipasi wakaf (perorangan, keluarga, maupun kolektif komunitas) dengan dokumentasi akad yang jelas.',
        },
        {
          step: '03',
          title: 'Penyaluran & Laporan Berkala',
          detail:
            'Dana wakaf dikelola dalam program sinergi dan laporan perkembangan dibagikan kepada para wakif.',
        },
      ],
      heroImage: '/assets/aistudio/cover_program_Wakaf_Orbit_19346166.jpg',
      galleryImages: [
        '/assets/aistudio/Penyaluran_bantuan_HHR_Wakaf_Orbit_untuk_anak-anak_Palestina_di_pengungsian_Palestina_Yordania__2025_3_f354bb77.jpg',
      ],
      whatsappConsultMessage:
        'Halo PJ Wakaf Orbit KPA Kota Tangerang, saya ingin berkonsultasi mengenai program Sinergi Wakaf Orbit KPA.',
      contactPerson: 'Nieke Pangeran (+62 852-1413-8900) & Julfa Atikah (+62 812-9666-7280)',
      isDummy: true,
    },
    documents: [
      {
        id: 'doc-bbq-lebanon-2024',
        title: 'Penyaluran Bagi-Bagi Qurban di Lebanon 2024',
        category: 'Galeri Foto',
        subCategory: 'Foto Penyaluran Bantuan',
        year: 2024,
        fileUrl:
          '/assets/aistudio/Penyaluran_Bagi-Bagi_Qurban_2024_di_Lebanon_4bd184c6.jpg',
        thumbnailUrl:
          '/assets/aistudio/Penyaluran_Bagi-Bagi_Qurban_2024_di_Lebanon_4bd184c6.jpg',
        description: 'Penyaluran Bagi-Bagi Qurban di Lebanon 2024',
        isPublic: true,
        allowDownload: true,
        uploadedAt: '2024-06-17',
        isDummy: false,
      },
      {
        id: 'doc-wakaf-orbit-yordania-2025',
        title:
          'Penyaluran bantuan HHR Wakaf Orbit untuk anak-anak Palestina di pengungsian Palestina Yordania, 2025',
        category: 'Galeri Foto',
        subCategory: 'Foto Penyaluran Bantuan',
        year: 2025,
        fileUrl:
          '/assets/aistudio/Penyaluran_bantuan_HHR_Wakaf_Orbit_untuk_anak-anak_Palestina_di_pengungsian_Palestina_Yordania__2025_3_f354bb77.jpg',
        thumbnailUrl:
          '/assets/aistudio/Penyaluran_bantuan_HHR_Wakaf_Orbit_untuk_anak-anak_Palestina_di_pengungsian_Palestina_Yordania__2025_3_f354bb77.jpg',
        description:
          'Penyaluran bantuan HHR Wakaf Orbit untuk anak-anak Palestina di pengungsian Palestina Yordania, 2025',
        isPublic: true,
        allowDownload: true,
        uploadedAt: '2025-12-01',
        isDummy: false,
      },
      {
        id: 'doc-istanbul-2024',
        title:
          'Delegasi Indonesia untuk Konferensi Internasional Al Quds dan Palestina, Istanbul, Turki, 18-20 Mei 2024',
        category: 'Galeri Foto',
        subCategory: 'Foto Kegiatan',
        year: 2024,
        fileUrl:
          '/assets/aistudio/Delegasi_Indonesia_untuk_konferensi_internasional_Al_Quds_dan_Palestina__Istanbul__Turki__18-20_Mei_2024_ba59aff8.jpg',
        thumbnailUrl:
          '/assets/aistudio/Delegasi_Indonesia_untuk_konferensi_internasional_Al_Quds_dan_Palestina__Istanbul__Turki__18-20_Mei_2024_ba59aff8.jpg',
        description:
          'Delegasi Indonesia untuk Konferensi Internasional Al Quds dan Palestina, Istanbul, Turki, 18-20 Mei 2024',
        isPublic: true,
        allowDownload: true,
        uploadedAt: '2024-05-20',
        isDummy: false,
      },
      {
        id: 'doc-ruwad-xii-2021',
        title: 'Delegasi KPA di acara Ruwad XII September 2021 di Turki',
        category: 'Galeri Foto',
        subCategory: 'Foto Kegiatan',
        year: 2021,
        fileUrl:
          '/assets/aistudio/Delegasi_KPA_di_acara_Ruwad_XII_September_2021_di_Turki_dbd1dfe5.jpeg',
        thumbnailUrl:
          '/assets/aistudio/Delegasi_KPA_di_acara_Ruwad_XII_September_2021_di_Turki_dbd1dfe5.jpeg',
        description: 'Delegasi KPA di acara Ruwad XII September 2021 di Turki',
        isPublic: true,
        allowDownload: true,
        uploadedAt: '2021-09-01',
        isDummy: false,
      },
      {
        id: 'doc-aksi-monas-2024',
        title:
          'Aksi Solidaritas Palestina bersama warga Buana Gardenia sekitarnya di Monas, 25 Agustus 2024',
        category: 'Galeri Foto',
        subCategory: 'Foto Kegiatan',
        year: 2024,
        fileUrl:
          '/assets/aistudio/Aksi_Solidaritas_Palestina_bersama_warga_Buana_Gardenia_sekitarnya_di_Monas_25_Agustus_2024_c12d1de7.jpeg',
        thumbnailUrl:
          '/assets/aistudio/Aksi_Solidaritas_Palestina_bersama_warga_Buana_Gardenia_sekitarnya_di_Monas_25_Agustus_2024_c12d1de7.jpeg',
        description:
          'Aksi Solidaritas Palestina bersama warga Buana Gardenia sekitarnya di Monas, 25 Agustus 2024',
        isPublic: true,
        allowDownload: true,
        uploadedAt: '2024-08-25',
        isDummy: false,
      },
      {
        id: 'doc-aksi-kedutaan-as-2024',
        title: 'Aksi Solidaritas Palestina di Kedutaan Amerika, 2024',
        category: 'Galeri Foto',
        subCategory: 'Foto Kegiatan',
        year: 2024,
        fileUrl:
          '/assets/aistudio/Aksi_Solidaritas_Palestina_di_Kedutaan_Amerika__2024_bd180c3e.jpeg',
        thumbnailUrl:
          '/assets/aistudio/Aksi_Solidaritas_Palestina_di_Kedutaan_Amerika__2024_bd180c3e.jpeg',
        description: 'Aksi Solidaritas Palestina di Kedutaan Amerika, 2024',
        isPublic: true,
        allowDownload: true,
        uploadedAt: '2024-06-01',
        isDummy: false,
      },
      {
        id: 'doc-aksi-rw04-buana-gardenia',
        title: 'Aksi Solidaritas Palestina KPA bersama warga RW 04 Buana Gardenia',
        category: 'Galeri Foto',
        subCategory: 'Foto Kegiatan',
        year: 2024,
        fileUrl:
          '/assets/aistudio/Aksi_Solidaritas_Palestina_KPA_bersama_warga_RW_04_Buana_Gardenia_ce7c5df3.jpeg',
        thumbnailUrl:
          '/assets/aistudio/Aksi_Solidaritas_Palestina_KPA_bersama_warga_RW_04_Buana_Gardenia_ce7c5df3.jpeg',
        description: 'Aksi Solidaritas Palestina KPA bersama warga RW 04 Buana Gardenia',
        isPublic: true,
        allowDownload: true,
        uploadedAt: '2024-08-01',
        isDummy: false,
      },
      {
        id: 'doc-bbq-yordania-2025',
        title: 'Penyaluran BBQ di Camp Gaza Yordania, 16 Juli 2025',
        category: 'Galeri Foto',
        subCategory: 'Foto Penyaluran Bantuan',
        year: 2025,
        fileUrl:
          '/assets/aistudio/Penyaluran_BBQ_di_Camp_Gaza_Yordania_16_Juli_2025.jpg',
        thumbnailUrl:
          '/assets/aistudio/Penyaluran_BBQ_di_Camp_Gaza_Yordania_16_Juli_2025.jpg',
        description: 'Penyaluran BBQ di Camp Gaza Yordania, 16 Juli 2025',
        isPublic: true,
        allowDownload: true,
        uploadedAt: '2025-07-16',
        isDummy: false,
      },
      {
        id: 'doc-milad-ke8-kpa-2026',
        title:
          'Milad ke8 KPA, Mesjid Nurul Iman Komplek Keuangan Karang Tengah, Ahad, 13 September 2026',
        category: 'Galeri Foto',
        subCategory: 'Foto Kegiatan',
        year: 2026,
        fileUrl: '/assets/aistudio/Milad_ke8_KPA_Mesjid_Nurul_Iman_13_September_2026.jpg',
        thumbnailUrl: '/assets/aistudio/Milad_ke8_KPA_Mesjid_Nurul_Iman_13_September_2026.jpg',
        description:
          'Milad ke8 KPA, Mesjid Nurul Iman Komplek Keuangan Karang Tengah, Ahad, 13 September 2026',
        isPublic: true,
        allowDownload: true,
        uploadedAt: '2026-09-13',
        isDummy: false,
      },
      {
        id: 'doc-aceh-tamiang-2026',
        title: 'Penyaluran Bantuan Bencana Aceh Tamiang',
        category: 'Galeri Foto',
        subCategory: 'Foto Penyaluran Bantuan',
        year: 2026,
        fileUrl: '/assets/aistudio/Penyaluran_Bantuan_Bencana_Aceh_Tamiang.jpg',
        thumbnailUrl: '/assets/aistudio/Penyaluran_Bantuan_Bencana_Aceh_Tamiang.jpg',
        description: 'Penyaluran Bantuan Bencana Aceh Tamiang',
        isPublic: true,
        allowDownload: true,
        uploadedAt: '2026-02-15',
        isDummy: false,
      },
      {
        id: 'doc-workshop-jurnalistik',
        title: 'Workshop Jurnalistik KPA',
        category: 'Galeri Foto',
        subCategory: 'Foto Kegiatan',
        year: 2025,
        fileUrl: '/assets/aistudio/Workshop_Jurnalistik_KPA_2e515de9.jpg',
        thumbnailUrl: '/assets/aistudio/Workshop_Jurnalistik_KPA_2e515de9.jpg',
        description: 'Workshop Jurnalistik KPA',
        isPublic: true,
        allowDownload: true,
        uploadedAt: '2025-11-10',
        isDummy: false,
      },
      {
        id: 'doc-aksi-solidaritas-2024',
        title:
          'Membawa rombongan masyarakat Tangerang pada Aksi Solidaritas Palestina, 8 Januari 2024',
        category: 'Galeri Foto',
        subCategory: 'Foto Kegiatan',
        year: 2024,
        fileUrl: '/assets/aistudio/Aksi_Solidaritas_Palestina_8_Januari_2024.jpg',
        thumbnailUrl: '/assets/aistudio/Aksi_Solidaritas_Palestina_8_Januari_2024.jpg',
        description:
          'Membawa rombongan masyarakat Tangerang pada Aksi Solidaritas Palestina, 8 Januari 2024',
        isPublic: true,
        allowDownload: true,
        uploadedAt: '2024-01-08',
        isDummy: false,
      },
      {
        id: 'doc-reward-rakor-adara-2025',
        title: 'Reward KPA di Rakor Komunitas- Adara, 13 Januari 2025',
        category: 'Galeri Foto',
        subCategory: 'Foto Kegiatan',
        year: 2025,
        fileUrl:
          '/assets/aistudio/Reward_KPA_di_Rakor_Komunitas-_Adara__13_Januari_2025_03d317a6.jpeg',
        thumbnailUrl:
          '/assets/aistudio/Reward_KPA_di_Rakor_Komunitas-_Adara__13_Januari_2025_03d317a6.jpeg',
        description: 'Reward KPA di Rakor Komunitas- Adara, 13 Januari 2025',
        isPublic: true,
        allowDownload: true,
        uploadedAt: '2025-01-13',
        isDummy: false,
      },
      {
        id: 'doc-tabungan-qurban-bbq-2027',
        title: 'Program Tabungan Qurban BBQ KPA 2027',
        category: 'Galeri Foto',
        subCategory: 'Foto Kegiatan',
        year: 2026,
        fileUrl: '/assets/aistudio/Program_Tabungan_Qurban_BBQ_KPA_2027.jpg',
        thumbnailUrl: '/assets/aistudio/Program_Tabungan_Qurban_BBQ_KPA_2027.jpg',
        description: 'Program Tabungan Qurban BBQ KPA 2027',
        isPublic: true,
        allowDownload: true,
        uploadedAt: '2026-03-01',
        isDummy: false,
      },
      {
        id: 'doc-winter-relief-2026',
        title: 'Penyaluran Winter Relief, 2-5 Desember 2026',
        category: 'Galeri Foto',
        subCategory: 'Foto Penyaluran Bantuan',
        year: 2026,
        fileUrl:
          '/assets/aistudio/Penyaluran_Winter_Relief__2-5_Desember_2026_a1adb3e5.jpg',
        thumbnailUrl:
          '/assets/aistudio/Penyaluran_Winter_Relief__2-5_Desember_2026_a1adb3e5.jpg',
        description: 'Penyaluran Winter Relief, 2-5 Desember 2026',
        isPublic: true,
        allowDownload: true,
        uploadedAt: '2026-12-05',
        isDummy: false,
      },
      {
        id: 'doc-6',
        title: 'Notulensi Internal Raker KPA (Dokumen Terbatas Admin)',
        category: 'Laporan Pertanggungjawaban',
        subCategory: 'Dokumen Internal',
        year: 2025,
        fileUrl: '/api/public/sample-pdf/internal-raker',
        thumbnailUrl: '',
        description:
          'Dokumen internal organisasi yang hanya dapat diakses melalui Dashboard Admin.',
        isPublic: false,
        allowDownload: false,
        uploadedAt: '2025-08-25',
        isDummy: true,
      },
    ],
    instagramPosts: [
      {
        id: 'ig-1',
        postUrl: 'https://www.instagram.com/kpakotatangerang/',
        mediaType: 'photo',
        mediaUrl: '/src/assets/images/hero_alaqsha_tangerang_1796451597494.jpg',
        caption:
          'Luaskan Jaringan, Optimalkan Gerak, Mudahkan Masyarakat Bantu Palestina. Mari bersinergi bersama KPA Kota Tangerang.',
        postedAt: '2025-11-25',
        isDummy: true,
      },
      {
        id: 'ig-2',
        postUrl: 'https://www.instagram.com/kpakotatangerang/',
        mediaType: 'photo',
        mediaUrl: '/src/assets/images/kegiatan_sumur_bor_1796451597603.jpg',
        caption:
          'Alhamdulillah, penyaluran langsung sumur bor air bersih di Aceh Tamiang telah mengalir dan dimanfaatkan warga.',
        postedAt: '2025-11-18',
        isDummy: true,
      },
      {
        id: 'ig-3',
        postUrl: 'https://www.instagram.com/kpakotatangerang/',
        mediaType: 'photo',
        mediaUrl: '/src/assets/images/program_ota_alquran_1796451599790.jpg',
        caption:
          'Hangatnya kolaborasi edukasi bersama komunitas sahabat dan penggerak OTA HAQ di Kota Tangerang.',
        postedAt: '2025-10-06',
        isDummy: true,
      },
      {
        id: 'ig-4',
        postUrl: 'https://www.instagram.com/kpakotatangerang/',
        mediaType: 'photo',
        mediaUrl: '/src/assets/images/success_story_impact_1796451599292.jpg',
        caption:
          'Amanah kecintaan dari warga Tangerang dikemas rapi untuk saudara-saudara kita di Palestina.',
        postedAt: '2025-09-14',
        isDummy: true,
      },
    ],
    facebookPosts: createDefaultFacebookPosts(),
    newsArticles: createDefaultNewsArticles(),
    users: [],
  };
}

let writeQueue: Promise<void> = Promise.resolve();
let initInFlight: Promise<void> | null = null;

async function ensureLocalJsonInitialized(): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.mkdir(UPLOADS_DIR, { recursive: true });
  try {
    await fs.access(DB_FILE);
  } catch {
    const seed = createSeedDatabase();
    await fs.writeFile(DB_FILE, JSON.stringify(seed, null, 2), 'utf8');
  }
}

async function readFileIfExists(filePath: string): Promise<string | null> {
  try {
    return await fs.readFile(filePath, 'utf8');
  } catch (error) {
    const err = error as NodeJS.ErrnoException;
    if (err && err.code === 'ENOENT') {
      return null;
    }
    throw new Error(
      `Gagal membaca file data lama (${path.basename(filePath)}): ${err?.message || 'Kesalahan I/O tidak diketahui'}`
    );
  }
}

export async function loadLegacyJsonDatabaseIfAvailable(
  targetFilePath?: string
): Promise<KpaDatabaseSchema | null> {
  let resolvedPath = targetFilePath ?? DB_FILE;
  let raw = await readFileIfExists(resolvedPath);

  if (raw === null && !targetFilePath && MODULE_LEGACY_DB_FILE !== DB_FILE) {
    resolvedPath = MODULE_LEGACY_DB_FILE;
    raw = await readFileIfExists(resolvedPath);
  }

  if (raw === null) {
    return null;
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Format JSON tidak valid';
    throw new Error(
      `File data lama (${path.basename(resolvedPath)}) ditemukan tetapi JSON tidak valid: ${message}`
    );
  }

  const candidate = parsed as Partial<KpaDatabaseSchema> | null;
  if (
    !candidate ||
    typeof candidate !== 'object' ||
    Array.isArray(candidate) ||
    !candidate.profile ||
    typeof candidate.profile !== 'object' ||
    !Array.isArray(candidate.orgMembers) ||
    !Array.isArray(candidate.activities) ||
    !Array.isArray(candidate.adaraActivities) ||
    !Array.isArray(candidate.fundraisingPrograms) ||
    !Array.isArray(candidate.successStories) ||
    !Array.isArray(candidate.awards) ||
    !Array.isArray(candidate.donors) ||
    !Array.isArray(candidate.volunteers) ||
    !candidate.wakafOrbit ||
    typeof candidate.wakafOrbit !== 'object' ||
    !Array.isArray(candidate.documents) ||
    !Array.isArray(candidate.instagramPosts) ||
    !Array.isArray(candidate.users)
  ) {
    throw new Error(
      `File data lama (${path.basename(resolvedPath)}) ditemukan tetapi struktur skema KpaDatabaseSchema tidak valid.`
    );
  }

  return normalizeDatabase(candidate as KpaDatabaseSchema);
}

async function ensurePostgresInitialized(): Promise<void> {
  const pool = getPool();
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS kpa_app_state (
        id TEXT PRIMARY KEY,
        data JSONB NOT NULL,
        updated_at TIMESTAMPTZ DEFAULT NOW()
      )
    `);

    const existing = await pool.query<{ id: string }>(
      'SELECT id FROM kpa_app_state WHERE id = $1 LIMIT 1',
      [APP_STATE_ID]
    );

    if (existing.rowCount && existing.rowCount > 0) {
      if (!hasLoggedExistingState) {
        hasLoggedExistingState = true;
        console.info(
          `[DB] Record utama '${APP_STATE_ID}' pada tabel kpa_app_state sudah tersedia; mempertahankan data Neon tanpa menimpa.`
        );
      }
      return;
    }

    const legacyData = await loadLegacyJsonDatabaseIfAvailable();
    const initialData = legacyData ?? createSeedDatabase();

    const insertResult = await pool.query(
      `INSERT INTO kpa_app_state (id, data, updated_at)
       VALUES ($1, $2::jsonb, NOW())
       ON CONFLICT (id) DO NOTHING`,
      [APP_STATE_ID, JSON.stringify(initialData)]
    );

    if (insertResult.rowCount && insertResult.rowCount > 0) {
      hasLoggedExistingState = true;
      if (legacyData) {
        console.info(
          `[DB] Record utama '${APP_STATE_ID}' di Neon PostgreSQL berhasil diinisialisasi dari data lama (data/kpa-database.json).`
        );
      } else {
        console.info(
          `[DB] Record utama '${APP_STATE_ID}' di Neon PostgreSQL diinisialisasi menggunakan data seed awal (data/kpa-database.json tidak ditemukan).`
        );
      }
    } else {
      console.info(
        `[DB] Record utama '${APP_STATE_ID}' pada tabel kpa_app_state sudah tersedia (konflik diabaikan tanpa menimpa data).`
      );
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Kesalahan koneksi tidak diketahui';
    throw new Error(`Inisialisasi Neon PostgreSQL gagal: ${message}`);
  }
}

export async function ensureDatabaseInitialized(): Promise<void> {
  if (initInFlight) {
    return initInFlight;
  }

  const runInit = async (): Promise<void> => {
    if (shouldUsePostgres()) {
      await ensurePostgresInitialized();
    } else {
      await ensureLocalJsonInitialized();
    }
  };

  initInFlight = runInit().finally(() => {
    initInFlight = null;
  });

  return initInFlight;
}

export async function readDatabase(): Promise<KpaDatabaseSchema> {
  await ensureDatabaseInitialized();

  if (shouldUsePostgres()) {
    try {
      const result = await getPool().query<{ data: KpaDatabaseSchema | string }>(
        'SELECT data FROM kpa_app_state WHERE id = $1 LIMIT 1',
        [APP_STATE_ID]
      );
      const row = result.rows[0];
      if (!row) {
        throw new Error('Data utama KPA pada tabel kpa_app_state tidak ditemukan.');
      }
      const parsed = (
        typeof row.data === 'string' ? JSON.parse(row.data) : row.data
      ) as KpaDatabaseSchema;
      return normalizeDatabase(parsed);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Kesalahan koneksi tidak diketahui';
      console.error('Gagal membaca data dari Neon PostgreSQL:', message);
      throw error;
    }
  }

  const raw = await fs.readFile(DB_FILE, 'utf8');
  const parsed = JSON.parse(raw) as KpaDatabaseSchema;
  return normalizeDatabase(parsed);
}

export async function mutateDatabase<T>(
  mutator: (db: KpaDatabaseSchema) => Promise<T> | T
): Promise<T> {
  await ensureDatabaseInitialized();

  if (shouldUsePostgres()) {
    let client: PoolClient;
    try {
      client = await getPool().connect();
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Kesalahan koneksi tidak diketahui';
      console.error('Gagal membuka koneksi transaksi Neon PostgreSQL:', message);
      throw new Error(`Koneksi transaksi Neon PostgreSQL gagal: ${message}`);
    }

    let destroyClient = false;
    try {
      await client.query('BEGIN');
      const selectResult = await client.query<{ data: KpaDatabaseSchema | string }>(
        'SELECT data FROM kpa_app_state WHERE id = $1 FOR UPDATE',
        [APP_STATE_ID]
      );
      const row = selectResult.rows[0];
      if (!row) {
        throw new Error('Record utama KPA pada tabel kpa_app_state tidak ditemukan.');
      }

      const rawData =
        typeof row.data === 'string' ? JSON.parse(row.data) : row.data;
      const db = normalizeDatabase(rawData as KpaDatabaseSchema);
      const result = await mutator(db);
      normalizeDatabase(db);

      await client.query(
        'UPDATE kpa_app_state SET data = $2::jsonb, updated_at = NOW() WHERE id = $1',
        [APP_STATE_ID, JSON.stringify(db)]
      );
      await client.query('COMMIT');
      return result;
    } catch (error) {
      try {
        await client.query('ROLLBACK');
      } catch {
        destroyClient = true;
      }
      throw error;
    } finally {
      client.release(destroyClient);
    }
  }

  let result!: T;
  const run = async (): Promise<void> => {
    const raw = await fs.readFile(DB_FILE, 'utf8');
    const db = normalizeDatabase(JSON.parse(raw) as KpaDatabaseSchema);
    result = await mutator(db);
    normalizeDatabase(db);
    const tmpFile = `${DB_FILE}.${Date.now()}.tmp`;
    await fs.writeFile(tmpFile, JSON.stringify(db, null, 2), 'utf8');
    await fs.rename(tmpFile, DB_FILE);
  };
  writeQueue = writeQueue.then(run, run);
  await writeQueue;
  return result;
}

export function computeMovementStats(db: KpaDatabaseSchema): MovementStats {
  const base = db.profile.baselineStats;
  const donorsOnly = db.donors.filter((d) => d.entityType.startsWith('Donatur')).length;
  const partnersOnly = db.donors.filter((d) => d.entityType.startsWith('Mitra')).length;
  const completedPrograms = db.fundraisingPrograms.filter(
    (p) => p.status === 'Tercapai' || p.status === 'Selesai'
  ).length;
  const activeOrAcceptedVolunteers = db.volunteers.filter(
    (v) => v.status !== 'Arsip'
  ).length;

  return {
    totalActivities: db.activities.length + db.adaraActivities.length + (base.extraActivities || 0),
    totalVolunteers: activeOrAcceptedVolunteers + (base.extraVolunteers || 0),
    totalDonors: donorsOnly + (base.extraDonors || 0),
    totalPartners: partnersOnly + (base.extraPartners || 0),
    totalProgramsCompleted: completedPrograms + (base.extraProgramsCompleted || 0),
  };
}

export function buildPublicPayload(db: KpaDatabaseSchema): PublicSitePayload {
  const publicSupporters: PublicSupporter[] = db.donors
    .filter((d) => d.publicConsent === true)
    .map((d) => ({
      id: d.id,
      name: d.name,
      entityType: d.entityType,
      programSupported: d.programSupported,
      joinedDate: d.joinedDate,
      isDummy: d.isDummy,
    }));

  const publicDocs = db.documents.filter((doc) => doc.isPublic === true);

  return {
    profile: db.profile,
    orgMembers: [...db.orgMembers].sort((a, b) => a.order - b.order),
    programCoordinators: [...(db.programCoordinators || [])].sort((a, b) => a.order - b.order),
    activities: [...db.activities].sort((a, b) => b.date.localeCompare(a.date)),
    adaraActivities: [...db.adaraActivities].sort((a, b) => b.date.localeCompare(a.date)),
    fundraisingPrograms: db.fundraisingPrograms,
    successStories: [...db.successStories].sort((a, b) => b.date.localeCompare(a.date)),
    awards: db.awards,
    publicSupporters,
    wakafOrbit: db.wakafOrbit,
    documents: publicDocs,
    instagramPosts: [...db.instagramPosts].sort((a, b) => b.postedAt.localeCompare(a.postedAt)),
    facebookPosts: [...(db.facebookPosts || [])].sort((a, b) =>
      b.postedAt.localeCompare(a.postedAt)
    ),
    newsArticles: [...(db.newsArticles || [])].sort((a, b) =>
      b.publishedAt.localeCompare(a.publishedAt)
    ),
    stats: computeMovementStats(db),
  };
}
