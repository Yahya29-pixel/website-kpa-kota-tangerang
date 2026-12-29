import { useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  Facebook,
  Instagram,
  Landmark,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  UserCheck,
} from 'lucide-react';
import type { PublicSitePayload } from '../types.ts';
import { DonationAccountsCard } from '../components/DonationAccountsCard.tsx';
import { ProgramCoordinatorCard } from '../components/ProgramCoordinatorCard.tsx';
import { submitVisitorContact } from '../lib/api.ts';
import { buildWhatsAppUrl, formatBuGreeting, sanitizeExternalUrl } from '../lib/format.ts';
import { useLanguage } from '../lib/i18n.tsx';

interface ContactPageProps {
  data: PublicSitePayload;
}

export function ContactPage({ data }: ContactPageProps) {
  const { lang, tx } = useLanguage();
  const { profile, programCoordinators = [] } = data;
  const [name, setName] = useState('');
  const [visitorWa, setVisitorWa] = useState('');
  const [selectedTarget, setSelectedTarget] = useState('admin-utama');
  const [topic, setTopic] = useState('Informasi Program & Donasi');
  const [message, setMessage] = useState('');

  // Buku Tamu state
  const [guestName, setGuestName] = useState('');
  const [guestWa, setGuestWa] = useState('');
  const [guestMsg, setGuestMsg] = useState('');
  const [guestSaving, setGuestSaving] = useState(false);
  const [guestSaved, setGuestSaved] = useState(false);
  const [guestError, setGuestError] = useState('');

  const l = {
    eyebrow: {
      id: 'Sekretariat & Layanan Publik',
      en: 'Secretariat & Public Services',
      ar: 'الأمانة العامة والخدمات العامة',
    },
    title: {
      id: 'Hubungi KPA Kota Tangerang',
      en: 'Contact KPA Kota Tangerang',
      ar: 'تواصل مع KPA مدينة تانغيرانغ',
    },
    subtitle: {
      id: 'Kami terbuka untuk silaturahmi, konsultasi donasi, kolaborasi acara edukasi, dan kemitraan lembaga.',
      en: 'We welcome community greetings, donation consultations, educational event collaborations, and institutional partnerships.',
      ar: 'نرحّب بالتواصل والاستشارات حول التبرعات والتعاون في الفعاليات التوعوية والشراكات المؤسسية.',
    },
    channelsTitle: {
      id: 'Kanal Resmi Organisasi',
      en: 'Official Organization Channels',
      ar: 'القنوات الرسمية للمؤسسة',
    },
    address: { id: 'Alamat Sekretariat', en: 'Secretariat Address', ar: 'عنوان الأمانة العامة' },
    waOfficial: { id: 'WhatsApp Resmi', en: 'Official WhatsApp', ar: 'واتساب الرسمي' },
    emailLabel: { id: 'Email Sekretariat', en: 'Secretariat Email', ar: 'البريد الإلكتروني' },
    igLabel: { id: 'Instagram Resmi', en: 'Official Instagram', ar: 'إنستغرام الرسمي' },
    fbLabel: { id: 'Facebook Fanpage Resmi', en: 'Official Facebook Page', ar: 'صفحة فيسبوك الرسمية' },
    wakafLabel: { id: 'Website Wakaf Orbit', en: 'Wakaf Orbit Website', ar: 'موقع وقف أوربت' },
    quickWaTitle: {
      id: 'Kirim Pesan Cepat via WhatsApp PJ / Admin',
      en: 'Send a Quick WhatsApp Message to Coordinator / Admin',
      ar: 'أرسل رسالة سريعة عبر واتساب للمنسقة أو الإدارة',
    },
    quickWaDesc: {
      id: 'Pilih PJ Program atau Admin yang ingin dihubungi, lalu klik tombol di bawah untuk langsung terhubung ke nomor WhatsApp terkait.',
      en: 'Choose a Program Coordinator or Admin below, then click the button to open WhatsApp directly.',
      ar: 'اختر منسقة البرنامج أو الإدارة، ثم اضغط الزر أدناه للانتقال مباشرة إلى واتساب.',
    },
    targetLabel: {
      id: 'Tujuan Kontak (PJ Program / Admin)',
      en: 'Contact Recipient (Coordinator / Admin)',
      ar: 'جهة الاتصال (المنسقة / الإدارة)',
    },
    adminMain: {
      id: 'Admin Sekretariat KPA',
      en: 'KPA Secretariat Admin',
      ar: 'إدارة الأمانة العامة لـ KPA',
    },
    nameLabel: { id: 'Nama Anda', en: 'Your Name', ar: 'الاسم الكامل' },
    namePh: { id: 'Nama lengkap', en: 'Full name', ar: 'الاسم الكامل' },
    waLabel: {
      id: 'No. WhatsApp Anda (Opsional)',
      en: 'Your WhatsApp Number (Optional)',
      ar: 'رقم واتساب (اختياري)',
    },
    topicLabel: { id: 'Topik', en: 'Topic', ar: 'الموضوع' },
    topicPh: { id: 'Topik pesan Anda', en: 'Your message topic', ar: 'موضوع الرسالة' },
    msgLabel: { id: 'Pesan Tambahan', en: 'Additional Message', ar: 'رسالة إضافية' },
    msgPh: {
      id: 'Tuliskan pesan atau rencana kolaborasi Anda...',
      en: 'Write your message or collaboration idea...',
      ar: 'اكتب رسالتك أو مقترح التعاون...',
    },
    targetWaPrefix: { id: 'Tujuan WA:', en: 'WhatsApp Recipient:', ar: 'المستلِم عبر واتساب:' },
    continueWa: {
      id: 'Lanjutkan ke WhatsApp',
      en: 'Continue to WhatsApp',
      ar: 'المتابعة إلى واتساب',
    },
    guestEyebrow: { id: 'Buku Tamu Pengunjung', en: 'Visitor Guestbook', ar: 'سجل الزوار' },
    guestTitle: {
      id: 'Ingin Dihubungi atau Mendapat Info Kegiatan KPA?',
      en: 'Would You Like Updates on KPA Activities?',
      ar: 'هل ترغب في تلقّي أخبار وفعاليات KPA؟',
    },
    guestDesc: {
      id: 'Tinggalkan nomor WhatsApp Anda secara sukarela agar tim KPA Kota Tangerang dapat mengirimkan info kajian, aksi solidaritas, dan laporan penyaluran.',
      en: 'Voluntarily leave your WhatsApp number so the KPA Kota Tangerang team can share upcoming sessions, solidarity events, and distribution reports.',
      ar: 'اترك رقم واتساب الخاص بك اختياريًا ليتمكن فريق KPA من مشاركة مواعيد الفعاليات والتقارير معك.',
    },
    guestSuccess: {
      id: 'Terima kasih! Nomor WhatsApp Anda telah tercatat dengan aman.',
      en: 'Thank you! Your WhatsApp number has been saved securely.',
      ar: 'شكرًا لك! تم تسجيل رقم واتساب الخاص بك بأمان.',
    },
    fillAgain: { id: 'Isi lagi', en: 'Submit again', ar: 'إرسال آخر' },
    guestNamePh: { id: 'Nama lengkap *', en: 'Full name *', ar: 'الاسم الكامل *' },
    guestWaPh: {
      id: 'Nomor WhatsApp * (08xxx)',
      en: 'WhatsApp number * (08xxx)',
      ar: 'رقم واتساب * (08xxx)',
    },
    guestMsgPh: {
      id: 'Keperluan / info yang diminati (opsional)',
      en: 'Interest / inquiry (optional)',
      ar: 'الاهتمام أو الاستفسار (اختياري)',
    },
    saving: { id: 'Menyimpan...', en: 'Saving...', ar: 'جاري الحفظ...' },
    saveBtn: { id: 'Simpan No. WA', en: 'Save WhatsApp', ar: 'حفظ الرقم' },
    saveErr: {
      id: 'Gagal menyimpan data kunjungan.',
      en: 'Failed to save visitor record.',
      ar: 'تعذّر حفظ بيانات الزائر.',
    },
    dirEyebrow: {
      id: 'Kontak Langsung Program',
      en: 'Direct Program Contacts',
      ar: 'التواصل المباشر للبرامج',
    },
    dirHeading: {
      id: 'Direktori WhatsApp PJ Program KPA',
      en: 'KPA Program Coordinator WhatsApp Directory',
      ar: 'دليل واتساب منسقات برامج KPA',
    },
  };

  const handleGuestSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setGuestError('');
    setGuestSaving(true);
    try {
      await submitVisitorContact({
        name: guestName.trim() || 'Pengunjung Website',
        whatsapp: guestWa.trim(),
        source: 'Buku Tamu Website',
        message: guestMsg.trim(),
      });
      setGuestSaved(true);
      setGuestName('');
      setGuestWa('');
      setGuestMsg('');
    } catch (err) {
      setGuestError(err instanceof Error ? err.message : l.saveErr[lang]);
    } finally {
      setGuestSaving(false);
    }
  };

  const handleQuickWaClick = () => {
    const trimmed = visitorWa.trim();
    if (trimmed && /^[0-9+\-\s()]{8,25}$/.test(trimmed)) {
      void submitVisitorContact({
        name: name.trim() || 'Pengunjung Website',
        whatsapp: trimmed,
        source: 'Kontak Cepat WA',
        message: `${topic}${message.trim() ? ` — ${message.trim()}` : ''}`,
      }).catch(() => undefined);
    }
  };

  const pjOptions = programCoordinators.flatMap((pj) =>
    pj.contacts
      .filter((c) => Boolean(c.whatsapp))
      .map((c, idx) => ({
        key: `${pj.id}::${idx}`,
        programName: pj.programName,
        contactName: c.name,
        whatsapp: c.whatsapp,
        label: `${tx(pj.programName)} — ${c.name}`,
      }))
  );

  const activeTarget = pjOptions.find((opt) => opt.key === selectedTarget);
  const targetPhone = activeTarget ? activeTarget.whatsapp : profile.whatsappNumber;
  const targetGreeting = activeTarget
    ? `Assalamu'alaikum ${formatBuGreeting(activeTarget.contactName)} (PJ ${activeTarget.programName}), saya ${
        name || 'Sahabat KPA'
      } ingin menanyakan perihal "${topic}". ${message}`.trim()
    : `Assalamu'alaikum Admin KPA Kota Tangerang, saya ${
        name || 'Sahabat KPA'
      } ingin menanyakan perihal "${topic}". ${message}`.trim();
  const composedWaUrl = buildWhatsAppUrl(targetPhone, targetGreeting);

  return (
    <div className="bg-white min-h-screen">
      <section className="bg-[#171717] text-white py-14 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <p className="text-xs font-semibold tracking-widest uppercase text-[#F9C928]">
            {l.eyebrow[lang]}
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            {l.title[lang]}
          </h1>
          <p className="text-sm sm:text-base text-neutral-300 max-w-2xl">
            {l.subtitle[lang]}
          </p>
        </div>
      </section>

      <section className="py-14 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-5 space-y-6">
              <div className="p-6 rounded-2xl border border-neutral-200 space-y-5">
                <h2 className="text-lg font-bold text-[#171717]">{l.channelsTitle[lang]}</h2>

                <div className="space-y-4 text-sm text-neutral-700">
                  <div className="flex items-start gap-3">
                    <MapPin className="w-5 h-5 text-[#E5242B] shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-[#171717]">{l.address[lang]}</p>
                      <p className="leading-relaxed mt-0.5">{profile.secretariatAddress}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Phone className="w-5 h-5 text-[#009B50] shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-[#171717]">{l.waOfficial[lang]}</p>
                      <a
                        href={buildWhatsAppUrl(
                          profile.whatsappNumber,
                          "Assalamu'alaikum Admin KPA Kota Tangerang, saya ingin menghubungi sekretariat."
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        dir="ltr"
                        className="font-mono tabular-nums mt-0.5 inline-block text-[#009B50] hover:underline"
                      >
                        {profile.whatsappNumber}
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Mail className="w-5 h-5 text-[#171717] shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-[#171717]">{l.emailLabel[lang]}</p>
                      <p className="mt-0.5 font-mono text-xs" dir="ltr">{profile.email}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Instagram className="w-5 h-5 text-[#E5242B] shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-[#171717]">{l.igLabel[lang]}</p>
                      <a
                        href={sanitizeExternalUrl(profile.instagramUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[#009B50] hover:underline mt-0.5"
                      >
                        <span dir="ltr">@kpakotatangerang</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Facebook className="w-5 h-5 text-[#171717] shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-[#171717]">{l.fbLabel[lang]}</p>
                      <a
                        href={sanitizeExternalUrl(profile.facebookUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[#009B50] hover:underline mt-0.5"
                      >
                        <span>KPA Kota Tangerang</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Landmark className="w-5 h-5 text-[#F9C928] shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-[#171717]">{l.wakafLabel[lang]}</p>
                      <a
                        href={sanitizeExternalUrl(profile.wakafOrbitUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[#009B50] hover:underline mt-0.5"
                      >
                        <span dir="ltr">wakaforbit.org</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                </div>
              </div>

              {profile.paymentInfo &&
                ((profile.paymentInfo.accounts && profile.paymentInfo.accounts.length > 0) ||
                  (profile.paymentInfo.bankName && profile.paymentInfo.accountNumber)) && (
                  <DonationAccountsCard paymentInfo={profile.paymentInfo} variant="compact" />
                )}
            </div>

            <div className="lg:col-span-7">
              <div className="p-6 sm:p-8 rounded-2xl border border-neutral-200 bg-neutral-50 space-y-5">
                <div className="space-y-1">
                  <h2 className="text-xl font-bold text-[#171717]">
                    {l.quickWaTitle[lang]}
                  </h2>
                  <p className="text-xs text-neutral-600">
                    {l.quickWaDesc[lang]}
                  </p>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="c-target" className="block text-xs font-semibold text-[#171717]">
                    {l.targetLabel[lang]}
                  </label>
                  <select
                    id="c-target"
                    value={selectedTarget}
                    onChange={(e) => {
                      const val = e.target.value;
                      setSelectedTarget(val);
                      const found = pjOptions.find((o) => o.key === val);
                      if (found) {
                        setTopic(found.programName);
                      }
                    }}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-neutral-300 rounded-md"
                  >
                    <option value="admin-utama">
                      {l.adminMain[lang]}
                    </option>
                    {pjOptions.map((opt) => (
                      <option key={opt.key} value={opt.key}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label htmlFor="c-name" className="block text-xs font-semibold text-[#171717]">
                      {l.nameLabel[lang]}
                    </label>
                    <input
                      id="c-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={l.namePh[lang]}
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-neutral-300 rounded-md"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="c-wa" className="block text-xs font-semibold text-[#171717]">
                      {l.waLabel[lang]}
                    </label>
                    <input
                      id="c-wa"
                      type="tel"
                      dir="ltr"
                      value={visitorWa}
                      onChange={(e) => setVisitorWa(e.target.value)}
                      placeholder="08xxxxxxxxxx"
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-neutral-300 rounded-md font-mono"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="c-topic" className="block text-xs font-semibold text-[#171717]">
                    {l.topicLabel[lang]}
                  </label>
                  <input
                    id="c-topic"
                    type="text"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder={l.topicPh[lang]}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-neutral-300 rounded-md"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="c-msg" className="block text-xs font-semibold text-[#171717]">
                    {l.msgLabel[lang]}
                  </label>
                  <textarea
                    id="c-msg"
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={l.msgPh[lang]}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-neutral-300 rounded-md"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <p className="text-xs text-neutral-600">
                    {l.targetWaPrefix[lang]}{' '}
                    <span className="font-semibold text-[#171717]">
                      {activeTarget
                        ? `${activeTarget.contactName} (${tx(activeTarget.programName)})`
                        : l.adminMain[lang]}
                    </span>
                  </p>
                  <a
                    href={composedWaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={handleQuickWaClick}
                    className="px-6 py-3 rounded-md bg-[#009B50] hover:bg-[#008243] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>{l.continueWa[lang]}</span>
                  </a>
                </div>
              </div>

              {/* Buku Tamu & Tinggalkan No. WA */}
              <div className="mt-6 p-6 sm:p-7 rounded-2xl border border-neutral-200 bg-white space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <p className="text-[11px] font-semibold tracking-widest uppercase text-[#009B50]">
                      {l.guestEyebrow[lang]}
                    </p>
                    <h2 className="text-lg font-bold text-[#171717]">
                      {l.guestTitle[lang]}
                    </h2>
                    <p className="text-xs text-neutral-600">
                      {l.guestDesc[lang]}
                    </p>
                  </div>
                  <UserCheck className="w-5 h-5 text-[#009B50] shrink-0" />
                </div>

                {guestSaved ? (
                  <div className="p-4 rounded-xl bg-[#009B50]/10 border border-[#009B50]/30 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#006b37]">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>{l.guestSuccess[lang]}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setGuestSaved(false)}
                      className="text-xs font-semibold text-[#171717] underline cursor-pointer"
                    >
                      {l.fillAgain[lang]}
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleGuestSubmit} className="space-y-3">
                    {guestError && (
                      <p className="text-xs text-[#b91c22] bg-[#E5242B]/10 border border-[#E5242B]/25 rounded-md px-3 py-2">
                        {guestError}
                      </p>
                    )}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        required
                        minLength={2}
                        maxLength={120}
                        value={guestName}
                        onChange={(e) => setGuestName(e.target.value)}
                        placeholder={l.guestNamePh[lang]}
                        className="px-3.5 py-2.5 text-sm border border-neutral-300 rounded-md"
                      />
                      <input
                        type="tel"
                        required
                        dir="ltr"
                        value={guestWa}
                        onChange={(e) => setGuestWa(e.target.value)}
                        placeholder={l.guestWaPh[lang]}
                        className="px-3.5 py-2.5 text-sm border border-neutral-300 rounded-md font-mono"
                      />
                    </div>
                    <div className="flex flex-col sm:flex-row gap-3">
                      <input
                        type="text"
                        maxLength={400}
                        value={guestMsg}
                        onChange={(e) => setGuestMsg(e.target.value)}
                        placeholder={l.guestMsgPh[lang]}
                        className="flex-1 px-3.5 py-2.5 text-sm border border-neutral-300 rounded-md"
                      />
                      <button
                        type="submit"
                        disabled={guestSaving}
                        className="px-5 py-2.5 rounded-md bg-[#171717] hover:bg-neutral-800 disabled:opacity-60 text-white text-xs font-bold whitespace-nowrap cursor-pointer"
                      >
                        {guestSaving ? l.saving[lang] : l.saveBtn[lang]}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>

          {/* Direktori PJ Program KPA */}
          {programCoordinators.length > 0 && (
            <div className="pt-10 border-t border-neutral-200 space-y-6">
              <div className="space-y-1.5">
                <p className="text-xs font-semibold tracking-widest uppercase text-[#E5242B]">
                  {l.dirEyebrow[lang]}
                </p>
                <h2 className="text-2xl sm:text-3xl font-bold text-[#171717]">
                  {l.dirHeading[lang]}
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {programCoordinators.map((pj, idx) => (
                  <ProgramCoordinatorCard
                    key={pj.id}
                    item={pj}
                    index={idx}
                    messageMode="contact"
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
