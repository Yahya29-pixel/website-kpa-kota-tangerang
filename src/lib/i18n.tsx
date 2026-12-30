import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { CONTENT_TRANSLATIONS } from './contentTranslations.ts';

export type Language = 'id' | 'en' | 'ar';

const STORAGE_KEY = 'kpa_lang';

const TRANSLATIONS = {
  id: {
    // App & Loading
    'app.loading': 'Memuat Digital Hub KPA Kota Tangerang...',
    'app.errorTitle': 'Koneksi ke Server Terputus',
    'app.errorFallback': 'Terjadi gangguan saat memuat informasi organisasi.',
    'app.reload': 'Muat Ulang Halaman',

    // Navbar
    'nav.ariaMain': 'Navigasi Utama',
    'nav.ariaMobileBar': 'Navigasi Bar Mobile',
    'nav.ariaMobileDrawer': 'Navigasi Mobile',
    'nav.home': 'Beranda',
    'nav.about': 'Tentang KPA',
    'nav.activities': 'Kegiatan',
    'nav.programs': 'Program',
    'nav.documentation': 'Dokumentasi',
    'nav.store': 'Store',
    'nav.awards': 'Penghargaan',
    'nav.join': 'Bergabung',
    'nav.cta': 'DUKUNG KPA',
    'nav.adara': 'Kegiatan Adara',
    'nav.wakafOrbit': 'Sinergi Wakaf Orbit',
    'nav.contact': 'Kontak Sekretariat',
    'nav.admin': 'Portal Admin',
    'nav.openMenu': 'Buka menu navigasi',
    'nav.closeMenu': 'Tutup menu navigasi',
    'nav.langGroup': 'Pilihan Bahasa',

    // Welcome Splash
    'splash.aria': 'Sambutan Pembuka KPA Kota Tangerang',
    'splash.greeting': "Assalamu'alaikum Warahmatullahi Wabarakatuh",
    'splash.eyebrow': 'Selamat Datang di Digital Hub Resmi',
    'splash.orgName': 'Komunitas Pecinta Al Aqsha (KPA) Kota Tangerang',
    'splash.tagline': 'Berawal dari Kecintaan, Bergerak dalam Barisan, Bertumbuh dalam Perjuangan.',
    'splash.cta': 'Masuk ke Website KPA',
    'splash.loading': 'Membuka halaman utama...',

    // Floating WhatsApp
    'wa.admin': 'Hubungi Admin',
    'wa.store': 'Hubungi Bu Hesti',
    'wa.ariaAdmin': 'Hubungi Admin KPA Kota Tangerang via WhatsApp',
    'wa.ariaStore': 'Hubungi Bu Hesti (Admin Store KPA Kota Tangerang) via WhatsApp',
    'wa.msgDefault':
      'Halo Admin KPA Kota Tangerang, saya ingin mengetahui informasi lebih lanjut tentang program KPA.',
    'wa.msgFundraising':
      'Halo Admin KPA Kota Tangerang, saya ingin berdonasi dan menanyakan informasi program fundraising KPA.',
    'wa.msgActivities':
      'Halo Admin KPA Kota Tangerang, saya ingin mengetahui informasi lebih lanjut tentang agenda dan kegiatan KPA.',
    'wa.msgAdara':
      'Halo Admin KPA Kota Tangerang, saya ingin menanyakan informasi program kolaborasi KPA bersama Adara.',
    'wa.msgJoin':
      'Halo Admin KPA Kota Tangerang, saya tertarik bergabung menjadi Relawan atau Duta KPA.',
    'wa.msgWakaf':
      'Halo Admin KPA Kota Tangerang, saya ingin berkonsultasi mengenai program Sinergi Wakaf Orbit KPA.',
    'wa.msgDocs':
      'Halo Admin KPA Kota Tangerang, saya ingin menanyakan informasi terkait dokumentasi dan laporan KPA.',
    'wa.msgStore':
      "Assalamu'alaikum Bu Hesti, saya ingin menanyakan pemesanan produk di Store KPA Kota Tangerang.",

    // Donation Accounts Card
    'donation.officialDark': 'Rekening Resmi Donasi Adara',
    'donation.official': 'Rekening Resmi Donasi',
    'donation.cardTitle': 'Salurkan Donasi Melalui Rekening Adara Relief International',
    'donation.holderPrefix': 'a.n.',
    'donation.copy': 'Salin',
    'donation.copyNumber': 'Salin Nomor',
    'donation.copied': 'Tersalin',
    'donation.confirmShort': 'Konfirmasi',
    'donation.confirmWa': 'Konfirmasi WA',
    'donation.confirmViaWa': 'Konfirmasi via WA',
    'donation.msgPrefix': "Assalamu'alaikum",
    'donation.msgGeneral': 'saya ingin konfirmasi donasi melalui rekening a.n.',
    'donation.msgProgram': 'saya ingin konfirmasi donasi untuk program',

    // Common UI Labels
    'common.zoom': 'Perbesar',
    'common.close': 'Tutup',
    'common.closePreview': 'Tutup pratinjau poster',
    'common.closeNews': 'Tutup detail berita',
    'common.openSource': 'Buka Sumber Berita',
    'common.watchYoutube': 'Tonton di YouTube',
    'common.chatWa': 'Chat WA',
    'common.pjWhatsapp': 'PJ & Kontak WhatsApp',
    'common.videoChannel': 'Video Channel',
    'common.officialYoutube': 'YouTube Resmi @kpakotatangerang',
    'common.all': 'Semua',
    'common.search': 'Cari...',
    'common.noData': 'Belum ada data untuk ditampilkan.',
    'common.learnMore': 'Pelajari Selengkapnya',
    'common.playVideo': 'Putar video',
    'common.prevBanner': 'Banner sebelumnya',
    'common.nextBanner': 'Banner berikutnya',

    // Footer
    'footer.desc':
      'Komunitas Pecinta Al Aqsha Kota Tangerang, bergerak memperluas jaringan, mengoptimalkan gerak, dan memudahkan masyarakat membantu Palestina.',
    'footer.missionLabel': 'Misi Kami',
    'footer.navHeading': 'Navigasi',
    'footer.archiveHeading': 'Program & Arsip',
    'footer.contactHeading': 'Sekretariat & Kontak',
    'footer.linkActivitiesKpa': 'Kegiatan KPA',
    'footer.linkJoinVolunteer': 'Bergabung Relawan',
    'footer.linkFeaturedPrograms': 'Program Unggulan',
    'footer.linkGalleryPdf': 'Galeri & Materi PDF',
    'footer.linkStore': 'Store KPA',
    'footer.linkAdmin': 'Dashboard Admin',
    'footer.wakafPortal': 'Portal Wakaf: wakaforbit.org',
    'footer.adaraPartner': 'Mitra Kolaborasi: Website Adara',
    'footer.copyright': '© KPA Kota Tangerang. All Rights Reserved.',
    'footer.subtitle': 'Komunitas Pecinta Al Aqsha — Kota Tangerang, Banten',
    'footer.liveVisitorTitle': 'Live Pengunjung Website',
    'footer.liveOnline': 'Online Sekarang',
    'footer.liveToday': 'Hari Ini',
    'footer.liveUnique': 'Pengunjung Unik',
    'footer.liveTotal': 'Total Kunjungan',

    // Home Page
    'home.heroEyebrow': 'Komunitas Pecinta Al Aqsha · Kota Tangerang',
    'home.heroDesc':
      'KPA Kota Tangerang hadir sebagai ruang kolaborasi, edukasi, dan gerakan kecintaan untuk memudahkan masyarakat berkontribusi nyata bagi Palestina.',
    'home.heroCtaPrimary': 'Dukung Gerakan KPA',
    'home.heroCtaSecondary': 'Lihat Program Kami',
    'home.heroCtaLink': 'Kenali KPA',

    'home.videoEyebrow': 'Video Profil Resmi',
    'home.videoTitle': 'Mengenal Lebih Dekat KPA Kota Tangerang',
    'home.videoDesc':
      'Saksikan profil singkat Komunitas Pecinta Al Aqsha (KPA) Kota Tangerang dalam menggerakkan edukasi publik, kolaborasi komunitas, dan aksi kemanusiaan untuk Palestina.',
    'home.videoCta': 'Tonton di YouTube',

    'home.pillarsEyebrow': 'Misi Pergerakan KPA',
    'home.pillarsTitle': '3 Pilar yang Menggerakkan Setiap Langkah Kami',
    'home.pillar1Title': 'Luaskan Jaringan',
    'home.pillar1Desc':
      'Memperluas kolaborasi kebaikan dan sinergi dengan pemerintahan, berbagai komunitas, lembaga, mitra, dan masyarakat luas.',
    'home.pillar2Title': 'Optimalkan Gerak',
    'home.pillar2Desc':
      'Mengoptimalkan potensi yang Allah titipkan kepada kita dalam membersamai perjuangan pembebasan Palestina.',
    'home.pillar3Title': 'Mudahkan Masyarakat',
    'home.pillar3Desc':
      'Memudahkan Masyarakat dalam membantu Palestina dalam edukasi, sosialisasi, dan pengumpulan donasi.',

    'home.bphLabel': 'Badan Pengurus Harian (BPH) KPA',
    'home.bphCaption':
      'Siti Masyita (Bendahara), Nieke Pangeran, S.Kom (Ketua KPA), Mutia Rusliana, S.Pd (Sekretaris)',
    'home.aboutEyebrow': 'Tentang KPA Kota Tangerang',
    'home.adaraBadge': 'Komunitas ke-6 Adara Relief International',
    'home.profileCta': 'Profil & Struktur KPA',
    'home.launchCaption':
      'Dokumentasi Launching, Training for Trainers (TFT), dan Pelantikan Pengurus KPA Kota Tangerang bersama Adara Relief International (Ahad, 5 Agustus 2018).',
    'home.milestoneEyebrow': 'Tonggak Sejarah Resmi',
    'home.m1Date': 'Juni 2018',
    'home.m1Title': 'Mandat Pembentukan Komunitas ke-6',
    'home.m1Desc':
      'Amanah dari Ketua Adara Relief International kepada Ibu Nieke Pangeran, S.Kom untuk membentuk KPA Kota Tangerang.',
    'home.m2Date': 'Ahad, 5 Agustus 2018',
    'home.m2Title': 'Launching, TFT & Pelantikan Pengurus',
    'home.m2Desc':
      'Bertempat di Masjid Al Muhajirin, Buana Gardenia, Kota Tangerang, dilantik oleh Ustadzah Sri Vira Chandra, S.S., M.A.',

    'home.statsEyebrow': 'Statistik Pergerakan',
    'home.statsTitle': 'Rekam Jejak Gerakan Terpadu di Database KPA',
    'home.statsNote':
      'Seluruh angka mencerminkan capaian kegiatan, donatur, dan mitra kolaborasi KPA Kota Tangerang.',
    'home.stat1Label': 'Jumlah Kegiatan',
    'home.stat1Unit': 'Agenda',
    'home.stat2Label': 'Jumlah Donatur',
    'home.stat2Unit': 'Tercatat',
    'home.stat3Label': 'Jumlah Mitra',
    'home.stat3Unit': 'Kolaborator',

    'home.programsEyebrow': 'Program Unggulan KPA',
    'home.programsTitle': 'Salurkan Kecintaan Melalui Program Terverifikasi',
    'home.wakafEyebrow': 'Program Strategis Berkelanjutan',
    'home.wakafCaption': 'Wakaf Orbit · Melangkah Bersama untuk Masa Depan Umat',
    'home.wakafLearn': 'Pelajari Wakaf Orbit',
    'home.wakafWeb': 'Website Wakaf Orbit',
    'home.latestActivities': 'Kegiatan Terbaru',
    'home.docCountLabel': 'Dokumentasi Kegiatan',
    'home.openActivities': 'Buka Portal Kegiatan KPA',

    'home.newsEyebrow': 'Publikasi Adara Relief & Media Nasional',
    'home.newsTitle': 'Berita & Liputan KPA Kota Tangerang',
    'home.newsPortal': 'Portal Berita Adara',
    'home.newsWatchRead': 'Tonton & Baca Liputan',
    'home.newsReadMore': 'Baca Berita Selengkapnya',

    'home.partnersEyebrow': 'Jejaring Sinergi Komunitas & Lembaga',
    'home.partnersTitle': 'Mitra Kolaborasi Kebaikan',
    'home.partnersDesc':
      'Bersama masjid, lembaga pendidikan, media komunitas, dan mitra kebaikan yang terus membersamai gerakan kemanusiaan KPA Kota Tangerang.',

    'home.testimonialsTitle': 'Testimoni',
    'home.testimonialPrev': 'Testimoni sebelumnya',
    'home.testimonialNext': 'Testimoni berikutnya',

    'home.ctaEyebrow': 'Ajakan Berkolaborasi',
    'home.ctaTitle': 'Palestina Membutuhkan Kecintaan Kita.',
    'home.ctaDesc':
      'Jadilah bagian dari gerakan kebaikan. Bersama KPA, mari perluas jaringan, optimalkan gerak, dan mudahkan masyarakat membantu Palestina.',
    'home.ctaVolunteer': 'Jadi Relawan',
    'home.ctaPrograms': 'Lihat Program',
    'home.ctaContact': 'Hubungi KPA',

    // Subpage Headers
    'about.eyebrow': 'Profil Resmi Organisasi',
    'about.title': 'Tentang KPA Kota Tangerang',
    'about.structureTitle': 'Struktur Pengurus KPA',
    'about.valuesTitle': 'Nilai & Prinsip Gerakan',
    'activities.eyebrow': 'Agenda & Jejak Aksi',
    'activities.title': 'Kegiatan KPA Kota Tangerang',
    'activities.subtitle': 'Dokumentasi aksi solidaritas, penyaluran bantuan, edukasi, dan rapat kerja KPA Kota Tangerang.',
    'adara.eyebrow': 'Mitra Strategis Resmi',
    'adara.title': 'Kolaborasi KPA & Adara Relief International',
    'adara.latestNews': 'Berita Terbaru dari Adara Relief',
    'adara.visitSite': 'Kunjungi adararelief.com',
    'programs.eyebrow': 'Program & Kemanusiaan',
    'programs.title': 'Program Unggulan KPA Kota Tangerang',
    'docs.eyebrow': 'Arsip & Transparansi',
    'docs.title': 'Dokumentasi, Galeri & Liputan',
    'store.eyebrow': 'Dukung Gerakan Melalui Belanja Kebaikan',
    'store.title': 'KPA Store Kota Tangerang',
    'awards.eyebrow': 'Apresiasi & Jejaring',
    'awards.title': 'Penghargaan & Mitra KPA',
    'join.eyebrow': 'Jadilah Bagian dari Barisan Kebaikan',
    'join.title': 'Bergabung Menjadi Relawan KPA',
    'wakaf.eyebrow': 'Wakaf Produktif Berkelanjutan',
    'wakaf.title': 'Sinergi Wakaf Orbit KPA',
    'contact.eyebrow': 'Sekretariat & Konfirmasi',
    'contact.title': 'Hubungi KPA Kota Tangerang',
  },
  en: {
    // App & Loading
    'app.loading': 'Loading KPA Kota Tangerang Digital Hub...',
    'app.errorTitle': 'Connection to Server Lost',
    'app.errorFallback': 'An error occurred while loading organization information.',
    'app.reload': 'Reload Page',

    // Navbar
    'nav.ariaMain': 'Main Navigation',
    'nav.ariaMobileBar': 'Mobile Bar Navigation',
    'nav.ariaMobileDrawer': 'Mobile Navigation',
    'nav.home': 'Home',
    'nav.about': 'About KPA',
    'nav.activities': 'Activities',
    'nav.programs': 'Programs',
    'nav.documentation': 'Documentation',
    'nav.store': 'Store',
    'nav.awards': 'Awards',
    'nav.join': 'Join Us',
    'nav.cta': 'SUPPORT KPA',
    'nav.adara': 'Adara Activities',
    'nav.wakafOrbit': 'Wakaf Orbit Synergy',
    'nav.contact': 'Secretariat Contact',
    'nav.admin': 'Admin Portal',
    'nav.openMenu': 'Open navigation menu',
    'nav.closeMenu': 'Close navigation menu',
    'nav.langGroup': 'Language Selection',

    // Welcome Splash
    'splash.aria': 'KPA Kota Tangerang Welcome Greeting',
    'splash.greeting': "Assalamu'alaikum Warahmatullahi Wabarakatuh",
    'splash.eyebrow': 'Welcome to the Official Digital Hub',
    'splash.orgName': 'Al-Aqsha Lovers Community (KPA) Tangerang City',
    'splash.tagline': 'Born from Love, Moving in Unity, Growing in the Struggle.',
    'splash.cta': 'Enter KPA Website',
    'splash.loading': 'Opening homepage...',

    // Floating WhatsApp
    'wa.admin': 'Contact Admin',
    'wa.store': 'Contact Ms. Hesti',
    'wa.ariaAdmin': 'Contact KPA Kota Tangerang Admin via WhatsApp',
    'wa.ariaStore': 'Contact Ms. Hesti (KPA Kota Tangerang Store Admin) via WhatsApp',
    'wa.msgDefault':
      'Hello KPA Kota Tangerang Admin, I would like to learn more about KPA programs.',
    'wa.msgFundraising':
      'Hello KPA Kota Tangerang Admin, I would like to donate and ask about KPA fundraising programs.',
    'wa.msgActivities':
      'Hello KPA Kota Tangerang Admin, I would like to learn more about KPA events and activities.',
    'wa.msgAdara':
      'Hello KPA Kota Tangerang Admin, I would like to inquire about KPA collaboration programs with Adara.',
    'wa.msgJoin':
      'Hello KPA Kota Tangerang Admin, I am interested in joining as a Volunteer or KPA Ambassador.',
    'wa.msgWakaf':
      'Hello KPA Kota Tangerang Admin, I would like to consult about the KPA Wakaf Orbit Synergy program.',
    'wa.msgDocs':
      'Hello KPA Kota Tangerang Admin, I would like to ask about KPA documentation and reports.',
    'wa.msgStore':
      "Assalamu'alaikum Ms. Hesti, I would like to inquire about ordering products from KPA Kota Tangerang Store.",

    // Donation Accounts Card
    'donation.officialDark': 'Official Adara Donation Accounts',
    'donation.official': 'Official Donation Accounts',
    'donation.cardTitle': 'Send Your Donation via Adara Relief International Accounts',
    'donation.holderPrefix': 'Account of',
    'donation.copy': 'Copy',
    'donation.copyNumber': 'Copy Number',
    'donation.copied': 'Copied',
    'donation.confirmShort': 'Confirm',
    'donation.confirmWa': 'Confirm WA',
    'donation.confirmViaWa': 'Confirm via WA',
    'donation.msgPrefix': "Assalamu'alaikum",
    'donation.msgGeneral': 'I would like to confirm my donation via account under',
    'donation.msgProgram': 'I would like to confirm my donation for program',

    // Common UI Labels
    'common.zoom': 'Zoom',
    'common.close': 'Close',
    'common.closePreview': 'Close poster preview',
    'common.closeNews': 'Close news detail',
    'common.openSource': 'Open News Source',
    'common.watchYoutube': 'Watch on YouTube',
    'common.chatWa': 'Chat WA',
    'common.pjWhatsapp': 'Coordinator & WhatsApp Contact',
    'common.videoChannel': 'Video Channel',
    'common.officialYoutube': 'Official YouTube @kpakotatangerang',
    'common.all': 'All',
    'common.search': 'Search...',
    'common.noData': 'No records available to display.',
    'common.learnMore': 'Learn More',
    'common.playVideo': 'Play video',
    'common.prevBanner': 'Previous banner',
    'common.nextBanner': 'Next banner',

    // Footer
    'footer.desc':
      'Al-Aqsha Lovers Community of Tangerang City, working to expand networks, optimize action, and make it easier for the community to support Palestine.',
    'footer.missionLabel': 'Our Mission',
    'footer.navHeading': 'Navigation',
    'footer.archiveHeading': 'Programs & Archive',
    'footer.contactHeading': 'Secretariat & Contact',
    'footer.linkActivitiesKpa': 'KPA Activities',
    'footer.linkJoinVolunteer': 'Join as Volunteer',
    'footer.linkFeaturedPrograms': 'Featured Programs',
    'footer.linkGalleryPdf': 'Gallery & PDF Materials',
    'footer.linkStore': 'KPA Store',
    'footer.linkAdmin': 'Admin Dashboard',
    'footer.wakafPortal': 'Wakaf Portal: wakaforbit.org',
    'footer.adaraPartner': 'Partner: Adara Website',
    'footer.copyright': '© KPA Kota Tangerang. All Rights Reserved.',
    'footer.subtitle': 'Al-Aqsha Lovers Community — Tangerang City, Banten',
    'footer.liveVisitorTitle': 'Live Website Visitors',
    'footer.liveOnline': 'Online Now',
    'footer.liveToday': 'Today',
    'footer.liveUnique': 'Unique Visitors',
    'footer.liveTotal': 'Total Visits',

    // Home Page
    'home.heroEyebrow': 'Al-Aqsha Lovers Community · Tangerang City',
    'home.heroDesc':
      'KPA Kota Tangerang serves as a space for collaboration, education, and compassionate action to help the community make a real contribution for Palestine.',
    'home.heroCtaPrimary': 'Support KPA Movement',
    'home.heroCtaSecondary': 'Explore Our Programs',
    'home.heroCtaLink': 'About KPA',

    'home.videoEyebrow': 'Official Profile Video',
    'home.videoTitle': 'Get to Know KPA Kota Tangerang',
    'home.videoDesc':
      'Watch a brief profile of the Al-Aqsha Lovers Community (KPA) Tangerang City advancing public education, community collaboration, and humanitarian action for Palestine.',
    'home.videoCta': 'Watch on YouTube',

    'home.pillarsEyebrow': 'KPA Movement Mission',
    'home.pillarsTitle': '3 Pillars Driving Every Step We Take',
    'home.pillar1Title': 'Expand Networks',
    'home.pillar1Desc':
      'Expanding positive collaboration and synergy with government, communities, institutions, partners, and the wider public.',
    'home.pillar2Title': 'Optimize Action',
    'home.pillar2Desc':
      'Optimizing the potential Allah has entrusted to us in standing alongside the struggle for Palestine.',
    'home.pillar3Title': 'Empower Community',
    'home.pillar3Desc':
      'Making it easier for the community to help Palestine through education, outreach, and donation collection.',

    'home.bphLabel': 'Executive Board (BPH) of KPA',
    'home.bphCaption':
      'Siti Masyita (Treasurer), Nieke Pangeran, S.Kom (Chairperson), Mutia Rusliana, S.Pd (Secretary)',
    'home.aboutEyebrow': 'About KPA Kota Tangerang',
    'home.adaraBadge': '6th Community of Adara Relief International',
    'home.profileCta': 'Profile & Structure',
    'home.launchCaption':
      'Documentation of the Launching, Training for Trainers (TFT), and Inauguration of KPA Kota Tangerang Board with Adara Relief International (Sunday, August 5, 2018).',
    'home.milestoneEyebrow': 'Official Milestones',
    'home.m1Date': 'June 2018',
    'home.m1Title': 'Mandate to Establish the 6th Community',
    'home.m1Desc':
      'Mandate from the Chair of Adara Relief International to Mrs. Nieke Pangeran, S.Kom to establish KPA Kota Tangerang.',
    'home.m2Date': 'Sunday, August 5, 2018',
    'home.m2Title': 'Launching, TFT & Board Inauguration',
    'home.m2Desc':
      'Held at Al Muhajirin Mosque, Buana Gardenia, Tangerang City, inaugurated by Ustadzah Sri Vira Chandra, S.S., M.A.',

    'home.statsEyebrow': 'Movement Statistics',
    'home.statsTitle': 'Integrated Movement Track Record in KPA Database',
    'home.statsNote':
      'All figures reflect the activities, donors, and collaboration partners of KPA Kota Tangerang.',
    'home.stat1Label': 'Total Activities',
    'home.stat1Unit': 'Events',
    'home.stat2Label': 'Total Donors',
    'home.stat2Unit': 'Recorded',
    'home.stat3Label': 'Total Partners',
    'home.stat3Unit': 'Collaborators',

    'home.programsEyebrow': 'Featured KPA Programs',
    'home.programsTitle': 'Channel Your Love Through Verified Programs',
    'home.wakafEyebrow': 'Sustainable Strategic Program',
    'home.wakafCaption': 'Wakaf Orbit · Stepping Together for the Future of the Ummah',
    'home.wakafLearn': 'Learn About Wakaf Orbit',
    'home.wakafWeb': 'Wakaf Orbit Website',
    'home.latestActivities': 'Latest Activities',
    'home.docCountLabel': 'Activity Photos',
    'home.openActivities': 'Open KPA Activities Portal',

    'home.newsEyebrow': 'Adara Relief & National Media Publications',
    'home.newsTitle': 'News & Media Coverage of KPA Kota Tangerang',
    'home.newsPortal': 'Adara News Portal',
    'home.newsWatchRead': 'Watch & Read Report',
    'home.newsReadMore': 'Read Full Article',

    'home.partnersEyebrow': 'Community & Institutional Synergy Network',
    'home.partnersTitle': 'Goodness Collaboration Partners',
    'home.partnersDesc':
      'Together with mosques, educational institutions, community media, and partner organizations supporting KPA Kota Tangerang’s humanitarian movement.',

    'home.testimonialsTitle': 'Testimonials',
    'home.testimonialPrev': 'Previous testimonial',
    'home.testimonialNext': 'Next testimonial',

    'home.ctaEyebrow': 'Call to Collaborate',
    'home.ctaTitle': 'Palestine Needs Our Love.',
    'home.ctaDesc':
      'Be part of this movement of goodness. Together with KPA, let us expand networks, optimize action, and make it easier for everyone to help Palestine.',
    'home.ctaVolunteer': 'Become a Volunteer',
    'home.ctaPrograms': 'View Programs',
    'home.ctaContact': 'Contact KPA',

    // Subpage Headers
    'about.eyebrow': 'Official Organization Profile',
    'about.title': 'About KPA Kota Tangerang',
    'about.structureTitle': 'KPA Organizational Structure',
    'about.valuesTitle': 'Movement Values & Principles',
    'activities.eyebrow': 'Agenda & Action Archive',
    'activities.title': 'KPA Kota Tangerang Activities',
    'activities.subtitle': 'Documentation of solidarity actions, aid distribution, education, and working meetings.',
    'adara.eyebrow': 'Official Strategic Partner',
    'adara.title': 'KPA & Adara Relief International Collaboration',
    'adara.latestNews': 'Latest News from Adara Relief',
    'adara.visitSite': 'Visit adararelief.com',
    'programs.eyebrow': 'Programs & Humanitarian Action',
    'programs.title': 'Featured KPA Kota Tangerang Programs',
    'docs.eyebrow': 'Archive & Transparency',
    'docs.title': 'Documentation, Gallery & Media Coverage',
    'store.eyebrow': 'Support the Movement Through Meaningful Shopping',
    'store.title': 'KPA Store Tangerang City',
    'awards.eyebrow': 'Appreciation & Networks',
    'awards.title': 'Awards & KPA Partners',
    'join.eyebrow': 'Become Part of the Movement of Goodness',
    'join.title': 'Join as a KPA Volunteer',
    'wakaf.eyebrow': 'Sustainable Productive Waqf',
    'wakaf.title': 'KPA Wakaf Orbit Synergy',
    'contact.eyebrow': 'Secretariat & Confirmation',
    'contact.title': 'Contact KPA Kota Tangerang',
  },
  ar: {
    // App & Loading
    'app.loading': 'جاري تحميل المنصة الرقمية لجمعية محبي الأقصى...',
    'app.errorTitle': 'انقطع الاتصال بالخادم',
    'app.errorFallback': 'حدث خطأ أثناء تحميل بيانات المؤسسة.',
    'app.reload': 'إعادة تحميل الصفحة',

    // Navbar
    'nav.ariaMain': 'التنقل الرئيسي',
    'nav.ariaMobileBar': 'شريط التنقل للهاتف',
    'nav.ariaMobileDrawer': 'قائمة الهاتف',
    'nav.home': 'الرئيسية',
    'nav.about': 'عن الجمعية',
    'nav.activities': 'الأنشطة',
    'nav.programs': 'البرامج',
    'nav.documentation': 'التوثيق',
    'nav.store': 'المتجر',
    'nav.awards': 'التكريمات',
    'nav.join': 'انضم إلينا',
    'nav.cta': 'ادعم KPA',
    'nav.adara': 'أنشطة أدارا',
    'nav.wakafOrbit': 'تكامل وقف أوربت',
    'nav.contact': 'تواصل الأمانة',
    'nav.admin': 'بوابة الإدارة',
    'nav.openMenu': 'فتح قائمة التنقل',
    'nav.closeMenu': 'إغلاق قائمة التنقل',
    'nav.langGroup': 'اختيار اللغة',

    // Welcome Splash
    'splash.aria': 'ترحيب جمعية محبي الأقصى تانغيرانغ',
    'splash.greeting': 'السلام عليكم ورحمة الله وبركاته',
    'splash.eyebrow': 'مرحبًا بكم في المنصة الرقمية الرسمية',
    'splash.orgName': 'مجتمع محبي الأقصى (KPA) مدينة تانغيرانغ',
    'splash.tagline': 'انطلاقًا من المحبة، نتحرك صفًا واحدًا، وننمو في درب العطاء.',
    'splash.cta': 'الدخول إلى الموقع',
    'splash.loading': 'جاري فتح الصفحة الرئيسية...',

    // Floating WhatsApp
    'wa.admin': 'تواصل مع الإدارة',
    'wa.store': 'تواصل مع أ. هيستي',
    'wa.ariaAdmin': 'تواصل مع إدارة KPA مدينة تانغيرانغ عبر واتساب',
    'wa.ariaStore': 'تواصل مع أ. هيستي (إدارة متجر KPA) عبر واتساب',
    'wa.msgDefault':
      'السلام عليكم إدارة KPA مدينة تانغيرانغ، أود معرفة المزيد عن برامج الجمعية.',
    'wa.msgFundraising':
      'السلام عليكم إدارة KPA مدينة تانغيرانغ، أرغب في التبرع والاستفسار عن برامج جمع التبرعات.',
    'wa.msgActivities':
      'السلام عليكم إدارة KPA مدينة تانغيرانغ، أود الاستفسار عن الفعاليات والأنشطة القادمة.',
    'wa.msgAdara':
      'السلام عليكم إدارة KPA مدينة تانغيرانغ، أود الاستفسار عن البرامج المشتركة مع مؤسسة أدارا.',
    'wa.msgJoin':
      'السلام عليكم إدارة KPA مدينة تانغيرانغ، أرغب في الانضمام كمتطوع أو سفير للجمعية.',
    'wa.msgWakaf':
      'السلام عليكم إدارة KPA مدينة تانغيرانغ، أود الاستفسار عن برنامج تكامل وقف أوربت.',
    'wa.msgDocs':
      'السلام عليكم إدارة KPA مدينة تانغيرانغ، أود الاستفسار عن التقارير والمواد التوثيقية.',
    'wa.msgStore':
      'السلام عليكم أ. هيستي، أود الاستفسار عن طلب منتجات من متجر KPA مدينة تانغيرانغ.',

    // Donation Accounts Card
    'donation.officialDark': 'الحسابات الرسمية للتبرع — أدارا',
    'donation.official': 'الحسابات الرسمية للتبرع',
    'donation.cardTitle': 'قدّم تبرعك عبر حسابات مؤسسة أدارا للإغاثة الدولية',
    'donation.holderPrefix': 'باسم',
    'donation.copy': 'نسخ',
    'donation.copyNumber': 'نسخ الرقم',
    'donation.copied': 'تم النسخ',
    'donation.confirmShort': 'تأكيد',
    'donation.confirmWa': 'تأكيد عبر واتساب',
    'donation.confirmViaWa': 'تأكيد عبر واتساب',
    'donation.msgPrefix': 'السلام عليكم',
    'donation.msgGeneral': 'أود تأكيد تحويلي للتبرع عبر الحساب باسم',
    'donation.msgProgram': 'أود تأكيد تبرعي لبرنامج',

    // Common UI Labels
    'common.zoom': 'تكبير',
    'common.close': 'إغلاق',
    'common.closePreview': 'إغلاق معاينة الصورة',
    'common.closeNews': 'إغلاق تفاصيل الخبر',
    'common.openSource': 'فتح مصدر الخبر',
    'common.watchYoutube': 'شاهد على يوتيوب',
    'common.chatWa': 'محادثة واتساب',
    'common.pjWhatsapp': 'المنسّقة والتواصل عبر واتساب',
    'common.videoChannel': 'قناة الفيديو',
    'common.officialYoutube': 'يوتيوب الرسمي @kpakotatangerang',
    'common.all': 'الكل',
    'common.search': 'بحث...',
    'common.noData': 'لا توجد بيانات لعرضها حاليًا.',
    'common.learnMore': 'اعرف المزيد',
    'common.playVideo': 'تشغيل الفيديو',
    'common.prevBanner': 'اللافتة السابقة',
    'common.nextBanner': 'اللافتة التالية',

    // Footer
    'footer.desc':
      'مجتمع محبي الأقصى في مدينة تانغيرانغ، نعمل على توسيع الشبكات وتعظيم الأثر وتسهيل دعم المجتمع لفلسطين.',
    'footer.missionLabel': 'رسالتنا',
    'footer.navHeading': 'التنقل',
    'footer.archiveHeading': 'البرامج والأرشيف',
    'footer.contactHeading': 'الأمانة والتواصل',
    'footer.linkActivitiesKpa': 'أنشطة الجمعية',
    'footer.linkJoinVolunteer': 'انضم كمتطوع',
    'footer.linkFeaturedPrograms': 'البرامج المميزة',
    'footer.linkGalleryPdf': 'المعرض وملفات PDF',
    'footer.linkStore': 'متجر KPA',
    'footer.linkAdmin': 'لوحة الإدارة',
    'footer.wakafPortal': 'بوابة الوقف: wakaforbit.org',
    'footer.adaraPartner': 'الشريك: موقع أدارا',
    'footer.copyright': '© KPA Kota Tangerang. جميع الحقوق محفوظة.',
    'footer.subtitle': 'مجتمع محبي الأقصى — مدينة تانغيرانغ، بانتين',
    'footer.liveVisitorTitle': 'الزوار المباشرون للموقع',
    'footer.liveOnline': 'متصلون الآن',
    'footer.liveToday': 'اليوم',
    'footer.liveUnique': 'زوار فريدون',
    'footer.liveTotal': 'إجمالي الزيارات',

    // Home Page
    'home.heroEyebrow': 'مجتمع محبي الأقصى · مدينة تانغيرانغ',
    'home.heroDesc':
      'تشكّل KPA مدينة تانغيرانغ مساحة للتعاون والتوعية والعمل الخيري لتيسير مساهمة المجتمع الفاعلة في نصرة فلسطين.',
    'home.heroCtaPrimary': 'ادعم مسيرة KPA',
    'home.heroCtaSecondary': 'تعرّف على برامجنا',
    'home.heroCtaLink': 'عن الجمعية',

    'home.videoEyebrow': 'الفيديو التعريفي الرسمي',
    'home.videoTitle': 'تعرّف عن قرب على KPA مدينة تانغيرانغ',
    'home.videoDesc':
      'شاهد لمحة موجزة عن مجتمع محبي الأقصى في مدينة تانغيرانغ ودوره في التوعية المجتمعية والشراكات والعمل الإنساني لأجل فلسطين.',
    'home.videoCta': 'شاهد على يوتيوب',

    'home.pillarsEyebrow': 'رسالة الحركة',
    'home.pillarsTitle': 'ثلاث ركائز تقود كل خطوة نخطوها',
    'home.pillar1Title': 'توسيع الشبكات',
    'home.pillar1Desc':
      'توسيع آفاق التعاون والتكامل مع الجهات الحكومية والمجتمعات والمؤسسات والشركاء وعامة الناس.',
    'home.pillar2Title': 'تعظيم الأثر',
    'home.pillar2Desc':
      'استثمار الطاقات والقدرات التي وهبنا الله إياها في مساندة قضية فلسطين والقدس.',
    'home.pillar3Title': 'تيسير العطاء للمجتمع',
    'home.pillar3Desc':
      'تسهيل مشاركة المجتمع في دعم فلسطين عبر التوعية والتعريف وجمع التبرعات.',

    'home.bphLabel': 'الهيئة الإدارية التنفيذية لـ KPA',
    'home.bphCaption':
      'سيتي ماسيتا (أمينة الصندوق)، نيكي بانغيران (رئيسة KPA)، موتيا روسليانا (الأمينة العامة)',
    'home.aboutEyebrow': 'عن KPA مدينة تانغيرانغ',
    'home.adaraBadge': 'المجتمع السادس التابع لمؤسسة أدارا للإغاثة الدولية',
    'home.profileCta': 'الملف والهيكل الإداري',
    'home.launchCaption':
      'توثيق حفل الإطلاق وتدريب المدربين وتنصيب هيئة KPA مدينة تانغيرانغ بالتعاون مع أدارا للإغاثة الدولية (الأحد، 5 أغسطس 2018).',
    'home.milestoneEyebrow': 'المحطات التاريخية الرسمية',
    'home.m1Date': 'يونيو 2018',
    'home.m1Title': 'تكليف تأسيس المجتمع السادس',
    'home.m1Desc':
      'تكليف من رئيسة مؤسسة أدارا للإغاثة الدولية للسيدة نيكي بانغيران بتأسيس KPA مدينة تانغيرانغ.',
    'home.m2Date': 'الأحد، 5 أغسطس 2018',
    'home.m2Title': 'الإطلاق والتدريب وتنصيب الهيئة الإدارية',
    'home.m2Desc':
      'أُقيم في مسجد المهاجرين ببوانا غاردينيا في مدينة تانغيرانغ برعاية الأستاذة سري فيرا تشاندرا.',

    'home.statsEyebrow': 'إحصائيات الحركة',
    'home.statsTitle': 'سجل الإنجازات الموثّق في قاعدة بيانات KPA',
    'home.statsNote':
      'تعكس جميع الأرقام حصيلة الأنشطة والمتبرعين وشركاء التعاون مع KPA مدينة تانغيرانغ.',
    'home.stat1Label': 'إجمالي الأنشطة',
    'home.stat1Unit': 'فعالية',
    'home.stat2Label': 'إجمالي المتبرعين',
    'home.stat2Unit': 'مسجّل',
    'home.stat3Label': 'إجمالي الشركاء',
    'home.stat3Unit': 'شريك تعاون',

    'home.programsEyebrow': 'برامج KPA المميزة',
    'home.programsTitle': 'وجّه محبتك عبر برامج موثّقة ومعتمدة',
    'home.wakafEyebrow': 'برنامج استراتيجي مستدام',
    'home.wakafCaption': 'وقف أوربت · نمضي معًا لمستقبل الأمة',
    'home.wakafLearn': 'تعرّف على وقف أوربت',
    'home.wakafWeb': 'موقع وقف أوربت',
    'home.latestActivities': 'أحدث الأنشطة',
    'home.docCountLabel': 'صور توثيقية',
    'home.openActivities': 'فتح بوابة الأنشطة',

    'home.newsEyebrow': 'منشورات أدارا للإغاثة والإعلام الوطني',
    'home.newsTitle': 'الأخبار والتغطيات الإعلامية لـ KPA',
    'home.newsPortal': 'بوابة أخبار أدارا',
    'home.newsWatchRead': 'شاهد واقرأ التغطية',
    'home.newsReadMore': 'اقرأ الخبر كاملًا',

    'home.partnersEyebrow': 'شبكة التعاون المجتمعي والمؤسسي',
    'home.partnersTitle': 'شركاء الخير والتعاون',
    'home.partnersDesc':
      'معًا جنبًا إلى جنب مع المساجد والمؤسسات التعليمية والإعلام المجتمعي وشركاء الخير الداعمين لمسيرة KPA الإنسانية.',

    'home.testimonialsTitle': 'الشهادات',
    'home.testimonialPrev': 'الشهادة السابقة',
    'home.testimonialNext': 'الشهادة التالية',

    'home.ctaEyebrow': 'دعوة للتعاون',
    'home.ctaTitle': 'فلسطين بحاجة إلى محبتنا وعطائنا.',
    'home.ctaDesc':
      'كن جزءًا من مسيرة الخير. معًا نوسّع الشبكات ونعظّم الأثر ونيسّر للمجتمع مساندة فلسطين.',
    'home.ctaVolunteer': 'كن متطوعًا',
    'home.ctaPrograms': 'تصفح البرامج',
    'home.ctaContact': 'تواصل مع KPA',

    // Subpage Headers
    'about.eyebrow': 'الملف الرسمي للمؤسسة',
    'about.title': 'عن مجتمع محبي الأقصى تانغيرانغ',
    'about.structureTitle': 'الهيكل التنظيمي لـ KPA',
    'about.valuesTitle': 'قيم ومبادئ الحركة',
    'activities.eyebrow': 'الأجندة وأرشيف الأنشطة',
    'activities.title': 'أنشطة مجتمع KPA تانغيرانغ',
    'activities.subtitle': 'توثيق فعاليات التضامن وتوزيع المساعدات والتوعية والاجتماعات السنوية.',
    'adara.eyebrow': 'الشريك الاستراتيجي الرسمي',
    'adara.title': 'التعاون بين KPA ومؤسسة أدارا للإغاثة الدولية',
    'adara.latestNews': 'أحدث الأخبار من أدارا للإغاثة',
    'adara.visitSite': 'زيارة موقع adararelief.com',
    'programs.eyebrow': 'البرامج والعمل الإنساني',
    'programs.title': 'البرامج المميزة لـ KPA تانغيرانغ',
    'docs.eyebrow': 'الأرشيف والشفافية',
    'docs.title': 'التوثيق والمعرض والتغطيات الإعلامية',
    'store.eyebrow': 'ادعم المسيرة عبر التسوق الخيري',
    'store.title': 'متجر KPA مدينة تانغيرانغ',
    'awards.eyebrow': 'التكريمات والشبكات',
    'awards.title': 'الجوائز وشركاء KPA',
    'join.eyebrow': 'كن جزءًا من مسيرة الخير',
    'join.title': 'انضم كمتطوع في KPA',
    'wakaf.eyebrow': 'وقف إنتاجي مستدام',
    'wakaf.title': 'تكامل وقف أوربت — KPA',
    'contact.eyebrow': 'الأمانة والتأكيد',
    'contact.title': 'تواصل مع KPA مدينة تانغيرانغ',
  },
} as const;

export type TranslationKey = keyof typeof TRANSLATIONS.id;

interface LanguageContextValue {
  lang: Language;
  dir: 'ltr' | 'rtl';
  setLang: (lang: Language) => void;
  t: (key: TranslationKey) => string;
  tx: (text: string) => string;
  formatDate: (dateStr?: string) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

function readInitialLanguage(): Language {
  if (typeof window === 'undefined') return 'id';
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'id' || saved === 'en' || saved === 'ar') return saved;
  } catch {
    // ignore storage errors
  }
  return 'id';
}

function normalizeLookupKey(text: string): string {
  return text.replace(/\r\n/g, '\n').trim();
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Language>(readInitialLanguage);
  const dir: 'ltr' | 'rtl' = lang === 'ar' ? 'rtl' : 'ltr';

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
    try {
      window.localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // ignore storage errors
    }
  }, [lang, dir]);

  const setLang = useCallback((next: Language) => {
    setLangState(next);
  }, []);

  const t = useCallback(
    (key: TranslationKey): string => {
      return TRANSLATIONS[lang][key] ?? TRANSLATIONS.id[key] ?? key;
    },
    [lang]
  );

  const tx = useCallback(
    (text: string): string => {
      if (lang === 'id' || !text) return text;
      const key = normalizeLookupKey(text);
      const mapped = CONTENT_TRANSLATIONS[key];
      if (mapped) return mapped[lang];
      // Try case-insensitive fallback for single short tags/labels
      const stripped = key.replace(/\s+/g, ' ');
      const mappedStripped = CONTENT_TRANSLATIONS[stripped];
      if (mappedStripped) return mappedStripped[lang];
      return text;
    },
    [lang]
  );

  const formatDate = useCallback(
    (dateStr?: string): string => {
      if (!dateStr) return '';
      const parsed = new Date(`${dateStr}T00:00:00`);
      if (Number.isNaN(parsed.getTime())) {
        const direct = new Date(dateStr);
        if (Number.isNaN(direct.getTime())) return dateStr;
        const locale = lang === 'ar' ? 'ar-SA-u-ca-gregory' : lang === 'en' ? 'en-US' : 'id-ID';
        return new Intl.DateTimeFormat(locale, {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        }).format(direct);
      }
      const locale = lang === 'ar' ? 'ar-SA-u-ca-gregory' : lang === 'en' ? 'en-US' : 'id-ID';
      return new Intl.DateTimeFormat(locale, {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }).format(parsed);
    },
    [lang]
  );

  const value = useMemo<LanguageContextValue>(
    () => ({ lang, dir, setLang, t, tx, formatDate }),
    [lang, dir, setLang, t, tx, formatDate]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return ctx;
}
