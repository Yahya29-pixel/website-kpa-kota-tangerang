import { useState, type FormEvent } from 'react';
import { CheckCircle2, Handshake, MessageCircle, Shield, Users } from 'lucide-react';
import type { PublicSitePayload, VolunteerContributionType } from '../types.ts';
import { submitVolunteerApplication } from '../lib/api.ts';
import { buildWhatsAppUrl } from '../lib/format.ts';
import { useLanguage, type Language } from '../lib/i18n.tsx';

const SECRETARY_NAME = 'Mutia';
const SECRETARY_WHATSAPP = '+62 838-7060-1869';

interface VolunteerJoinPageProps {
  data: PublicSitePayload;
}

const CONTRIBUTION_ROLES: {
  type: VolunteerContributionType;
  label: Record<Language, string>;
  description: Record<Language, string>;
}[] = [
  {
    type: 'Relawan Kegiatan',
    label: { id: 'Relawan Kegiatan', en: 'Event Volunteer', ar: 'متطوع فعاليات' },
    description: {
      id: 'Mendukung persiapan teknis, logistik, dan pelaksanaan agenda kemanusiaan di lapangan.',
      en: 'Support technical preparation, logistics, and on-ground execution of humanitarian events.',
      ar: 'دعم التحضيرات الفنية واللوجستية وتنفيذ الفعاليات الإنسانية ميدانيًا.',
    },
  },
  {
    type: 'Duta KPA',
    label: { id: 'Duta KPA', en: 'KPA Ambassador', ar: 'سفير KPA' },
    description: {
      id: 'Menjadi penyampai pesan kecintaan Al-Aqsha di lingkungan sekolah, kampus, majelis, atau kantor.',
      en: 'Share messages of love for Al-Aqsha across schools, campuses, study circles, or workplaces.',
      ar: 'نشر رسالة محبة المسجد الأقصى في المدارس والجامعات والمجالس وبيئات العمل.',
    },
  },
  {
    type: 'Penggerak Komunitas',
    label: { id: 'Penggerak Komunitas', en: 'Community Mobilizer', ar: 'مبادر مجتمعي' },
    description: {
      id: 'Menginisiasi kegiatan edukasi dan aksi solidaritas bersama komunitas di wilayah masing-masing.',
      en: 'Initiate educational programs and solidarity actions within your local community.',
      ar: 'إطلاق أنشطة توعوية ومبادرات تضامن مع المجتمع المحلي.',
    },
  },
  {
    type: 'Kolaborator Program',
    label: { id: 'Kolaborator Program', en: 'Program Collaborator', ar: 'مساهم تخصصي' },
    description: {
      id: 'Berkontribusi melalui keahlian media, desain, penulisan, IT, atau manajemen acara.',
      en: 'Contribute skills in media, design, writing, IT, or event management.',
      ar: 'المساهمة بمهارات الإعلام والتصميم والكتابة وتقنية المعلومات وإدارة الفعاليات.',
    },
  },
  {
    type: 'Mitra Organisasi',
    label: { id: 'Mitra Organisasi', en: 'Organizational Partner', ar: 'شريك مؤسسي' },
    description: {
      id: 'Menjalin sinergi kelembagaan antara DKM masjid, sekolah, komunitas, atau lembaga sosial dengan KPA.',
      en: 'Build institutional synergy between mosque boards, schools, communities, or NGOs and KPA.',
      ar: 'بناء شراكات مؤسسية بين إدارات المساجد والمدارس والمجتمعات والجمعيات مع KPA.',
    },
  },
];

export function VolunteerJoinPage({ data: _data }: VolunteerJoinPageProps) {
  const { lang } = useLanguage();
  const [fullName, setFullName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [domicile, setDomicile] = useState('');
  const [contributionType, setContributionType] =
    useState<VolunteerContributionType>('Relawan Kegiatan');
  const [reason, setReason] = useState('');
  const [orgExperience, setOrgExperience] = useState('');
  const [privacyConsent, setPrivacyConsent] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedResult, setSubmittedResult] = useState<{
    id: string;
    fullName: string;
    whatsapp: string;
    email: string;
    domicile: string;
    contributionType: string;
    reason: string;
    orgExperience: string;
  } | null>(null);

  const l = {
    eyebrow: {
      id: 'Rekrutmen Relawan & Duta KPA Kota Tangerang',
      en: 'Volunteer & Ambassador Recruitment — KPA Kota Tangerang',
      ar: 'استقطاب المتطوعين وسفراء KPA مدينة تانغيرانغ',
    },
    title: {
      id: 'Jadilah Bagian dari Gerakan Kebaikan.',
      en: 'Be Part of the Movement of Goodness.',
      ar: 'كن جزءًا من مسيرة الخير والعطاء.',
    },
    subtitle: {
      id: 'Luaskan Jaringan, Optimalkan Gerak, Mudahkan Masyarakat Bantu Palestina. Pilih peran kontribusi terbaik Anda bersama KPA Kota Tangerang.',
      en: 'Expand Networks, Optimize Action, Empower the Community to Help Palestine. Choose the role that fits you best.',
      ar: 'وسّع الشبكات، عظّم الأثر، ويسّر للمجتمع مساندة فلسطين. اختر الدور الذي يناسبك معنا.',
    },
    rolesHeading: {
      id: 'Pilihan Peran Kontribusi',
      en: 'Available Contribution Roles',
      ar: 'أدوار المساهمة المتاحة',
    },
    rolesDesc: {
      id: 'Setiap peran memiliki ruang kontribusi nyata untuk menguatkan edukasi dan penyaluran kecintaan Palestina.',
      en: 'Every role provides a meaningful path to strengthen education and humanitarian support for Palestine.',
      ar: 'كل دور يتيح مساحة مساهمة حقيقية لتعزيز التوعية ودعم فلسطين.',
    },
    selected: { id: 'Dipilih', en: 'Selected', ar: 'مُختار' },
    privacyNote: {
      id: 'Data pendaftar disimpan aman di server database KPA dan diteruskan kepada',
      en: 'Registrant details are stored securely in the KPA database and forwarded to the',
      ar: 'تُحفظ بيانات المتقدم بأمان في قاعدة بيانات KPA وتُحال إلى',
    },
    secLabel: {
      id: `Sekretaris KPA (${SECRETARY_NAME}, ${SECRETARY_WHATSAPP})`,
      en: `KPA Secretary (${SECRETARY_NAME}, ${SECRETARY_WHATSAPP})`,
      ar: `أمينة سر KPA (${SECRETARY_NAME}، ${SECRETARY_WHATSAPP})`,
    },
    privacyEnd: {
      id: 'untuk verifikasi serta koordinasi relawan/pengurus.',
      en: 'for verification and volunteer/board coordination.',
      ar: 'للتحقق وتنسيق شؤون المتطوعين والإدارة.',
    },
    successTitle: {
      id: 'Pendaftaran Berhasil Tersimpan',
      en: 'Registration Saved Successfully',
      ar: 'تم حفظ التسجيل بنجاح',
    },
    sendSecWa: {
      id: `Kirim ke WA Sekretaris (${SECRETARY_NAME})`,
      en: `Send to Secretary WA (${SECRETARY_NAME})`,
      ar: `إرسال إلى واتساب الأمينة (${SECRETARY_NAME})`,
    },
    registerAnother: {
      id: 'Daftarkan Orang Lain',
      en: 'Register Another Person',
      ar: 'تسجيل شخص آخر',
    },
    formTitle: {
      id: 'Formulir Pendaftaran Relawan & Pengurus KPA',
      en: 'KPA Volunteer & Board Registration Form',
      ar: 'استمارة تسجيل المتطوعين والإدارة في KPA',
    },
    formHint: {
      id: `Kolom bertanda * wajib diisi. Konfirmasi dikirim ke WA Sekretaris KPA (${SECRETARY_NAME}, ${SECRETARY_WHATSAPP}).`,
      en: `Fields marked * are required. Confirmation goes to KPA Secretary WA (${SECRETARY_NAME}, ${SECRETARY_WHATSAPP}).`,
      ar: `الحقول المعلّمة بـ * إلزامية. يُرسل التأكيد إلى واتساب أمينة سر KPA (${SECRETARY_NAME}، ${SECRETARY_WHATSAPP}).`,
    },
    fullName: { id: 'Nama Lengkap *', en: 'Full Name *', ar: 'الاسم الكامل *' },
    fullNamePh: { id: 'Nama lengkap Anda', en: 'Your full name', ar: 'اسمك الكامل' },
    waField: { id: 'Nomor WhatsApp *', en: 'WhatsApp Number *', ar: 'رقم واتساب *' },
    emailField: { id: 'Email *', en: 'Email *', ar: 'البريد الإلكتروني *' },
    domicileField: {
      id: 'Domisili (Kecamatan / Kota) *',
      en: 'Location (District / City) *',
      ar: 'مكان الإقامة (الحي / المدينة) *',
    },
    domicilePh: {
      id: 'Contoh: Pinang, Kota Tangerang',
      en: 'e.g., Pinang, Tangerang City',
      ar: 'مثال: بينانغ، مدينة تانغيرانغ',
    },
    roleField: { id: 'Pilihan Kontribusi *', en: 'Preferred Role *', ar: 'الدور المختار *' },
    reasonField: {
      id: 'Alasan Bergabung & Harapan Kontribusi *',
      en: 'Reason for Joining & Expected Contribution *',
      ar: 'سبب الانضمام والمساهمة المرجوّة *',
    },
    reasonPh: {
      id: 'Ceritakan motivasi Anda bergabung bersama KPA Kota Tangerang...',
      en: 'Share your motivation for joining KPA Kota Tangerang...',
      ar: 'حدثنا عن دافعك للانضمام إلى مجتمع KPA تانغيرانغ...',
    },
    expField: {
      id: 'Pengalaman Organisasi / Komunitas (Opsional)',
      en: 'Organization / Community Experience (Optional)',
      ar: 'الخبرات التنظيمية أو المجتمعية (اختياري)',
    },
    expPh: {
      id: 'Contoh: Relawan kemanusiaan, pengurus DKM, organisasi kampus',
      en: 'e.g., Humanitarian volunteer, mosque board, campus club',
      ar: 'مثال: متطوع إنساني، لجنة مسجد، نشاط طلابي',
    },
    consent: {
      id: 'Saya menyetujui penggunaan data pribadi ini oleh pengurus KPA Kota Tangerang untuk keperluan verifikasi, koordinasi relawan, dan kegiatan kemanusiaan. *',
      en: 'I consent to KPA Kota Tangerang using this personal information for verification, volunteer coordination, and humanitarian activities. *',
      ar: 'أوافق على استخدام هذه البيانات من قِبل إدارة KPA مدينة تانغيرانغ لأغراض التحقق وتنسيق المتطوعين والأنشطة الإنسانية. *',
    },
    submitting: {
      id: 'Menyimpan Pendaftaran...',
      en: 'Saving Registration...',
      ar: 'جاري حفظ التسجيل...',
    },
    submitBtn: {
      id: 'Kirim Pendaftaran Relawan / Duta KPA',
      en: 'Submit Volunteer / Ambassador Application',
      ar: 'إرسال طلب التطوع / السفير',
    },
    submitErr: {
      id: 'Gagal mengirim pendaftaran.',
      en: 'Failed to submit registration.',
      ar: 'تعذّر إرسال الطلب.',
    },
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    const snapshot = {
      fullName: fullName.trim(),
      whatsapp: whatsapp.trim(),
      email: email.trim(),
      domicile: domicile.trim(),
      contributionType,
      reason: reason.trim(),
      orgExperience: orgExperience.trim(),
    };
    try {
      const res = await submitVolunteerApplication({
        ...snapshot,
        privacyConsent,
      });
      setSubmittedResult({
        id: res.id,
        ...snapshot,
        fullName: res.fullName,
        contributionType: res.contributionType,
      });
      setFullName('');
      setWhatsapp('');
      setEmail('');
      setDomicile('');
      setReason('');
      setOrgExperience('');
      setPrivacyConsent(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : l.submitErr[lang]);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white min-h-screen">
      {/* Hero */}
      <section className="bg-[#171717] text-white py-14 sm:py-18">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <p className="text-xs font-semibold tracking-widest uppercase text-[#F9C928]">
            {l.eyebrow[lang]}
          </p>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight max-w-3xl">
            {l.title[lang]}
          </h1>
          <p className="text-sm sm:text-base text-neutral-300 max-w-2xl leading-relaxed">
            {l.subtitle[lang]}
          </p>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-14 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Left: Contribution Roles */}
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-2">
              <h2 className="text-2xl font-bold text-[#171717]">
                {l.rolesHeading[lang]}
              </h2>
              <p className="text-sm text-neutral-600">
                {l.rolesDesc[lang]}
              </p>
            </div>

            <div className="space-y-3">
              {CONTRIBUTION_ROLES.map((item) => (
                <button
                  key={item.type}
                  type="button"
                  onClick={() => setContributionType(item.type)}
                  className={`w-full p-4 rounded-xl border transition-colors cursor-pointer ${
                    lang === 'ar' ? 'text-right' : 'text-left'
                  } ${
                    contributionType === item.type
                      ? 'border-[#171717] bg-neutral-50'
                      : 'border-neutral-200 bg-white hover:border-neutral-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-[#171717]">{item.label[lang]}</span>
                    {contributionType === item.type && (
                      <span className="text-xs font-semibold text-[#009B50]">{l.selected[lang]}</span>
                    )}
                  </div>
                  <p className="text-xs text-neutral-600 mt-1 leading-relaxed">
                    {item.description[lang]}
                  </p>
                </button>
              ))}
            </div>

            <div className="p-5 rounded-xl bg-neutral-50 border border-neutral-200 flex items-start gap-3">
              <Shield className="w-5 h-5 text-[#009B50] shrink-0 mt-0.5" />
              <p className="text-xs text-neutral-600 leading-relaxed">
                {l.privacyNote[lang]}{' '}
                <strong dir="ltr">{l.secLabel[lang]}</strong>{' '}
                {l.privacyEnd[lang]}
              </p>
            </div>
          </div>

          {/* Right: Registration Form */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-neutral-200 bg-white p-6 sm:p-8 shadow-xs">
              {submittedResult ? (
                <div className="py-6 space-y-5">
                  <div className="w-12 h-12 rounded-full bg-[#009B50]/15 text-[#009B50] flex items-center justify-center">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-2xl font-bold text-[#171717]">
                      {l.successTitle[lang]}
                    </h3>
                    <p className="text-sm text-neutral-600 leading-relaxed">
                      {lang === 'ar'
                        ? `شكرًا لك، ${submittedResult.fullName}. تم تسجيل طلبك كـ ${submittedResult.contributionType} بنجاح (ID: ${submittedResult.id}). اضغط الزر أدناه لإرسال البيانات مباشرة إلى واتساب أمينة السر.`
                        : lang === 'en'
                          ? `Thank you, ${submittedResult.fullName}. Your registration as ${submittedResult.contributionType} has been saved (ID: ${submittedResult.id}). Click the button below to send your details directly to Secretary ${SECRETARY_NAME} (${SECRETARY_WHATSAPP}).`
                          : `Terima kasih, ${submittedResult.fullName}. Data pendaftaran Anda sebagai ${submittedResult.contributionType} telah tercatat di sistem database KPA Kota Tangerang (ID: ${submittedResult.id}). Klik tombol di bawah untuk mengirimkan data pendaftaran langsung ke WhatsApp Sekretaris KPA (${SECRETARY_NAME} · ${SECRETARY_WHATSAPP}).`}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <a
                      href={buildWhatsAppUrl(
                        SECRETARY_WHATSAPP,
                        [
                          `Assalamu'alaikum Bu ${SECRETARY_NAME} (Sekretaris KPA Kota Tangerang),`,
                          `Saya baru saja mendaftar sebagai calon relawan/pengurus melalui website resmi KPA:`,
                          `• ID Pendaftaran: ${submittedResult.id}`,
                          `• Nama Lengkap: ${submittedResult.fullName}`,
                          `• No. WhatsApp: ${submittedResult.whatsapp}`,
                          `• Email: ${submittedResult.email}`,
                          `• Domisili: ${submittedResult.domicile}`,
                          `• Pilihan Kontribusi: ${submittedResult.contributionType}`,
                          `• Alasan Bergabung: ${submittedResult.reason}`,
                          ...(submittedResult.orgExperience
                            ? [`• Pengalaman: ${submittedResult.orgExperience}`]
                            : []),
                          `Mohon arahan selanjutnya. Terima kasih.`,
                        ].join('\n')
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-5 py-3 rounded-md bg-[#009B50] hover:bg-[#008243] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>{l.sendSecWa[lang]}</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => setSubmittedResult(null)}
                      className="px-4 py-3 rounded-md border border-neutral-300 text-xs font-semibold text-[#171717] hover:bg-neutral-50 cursor-pointer"
                    >
                      {l.registerAnother[lang]}
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="flex items-center justify-between border-b border-neutral-200 pb-4">
                    <div>
                      <h2 className="text-xl font-bold text-[#171717]">
                        {l.formTitle[lang]}
                      </h2>
                      <p className="text-xs text-neutral-500 mt-0.5">
                        {l.formHint[lang]}
                      </p>
                    </div>
                    <Users className="w-5 h-5 text-[#009B50] shrink-0" />
                  </div>

                  {error && (
                    <div
                      role="alert"
                      className="p-3.5 rounded-lg bg-[#E5242B]/10 border border-[#E5242B]/30 text-xs sm:text-sm text-[#b91c22]"
                    >
                      {error}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="vol-name"
                        className="block text-xs font-semibold text-[#171717]"
                      >
                        {l.fullName[lang]}
                      </label>
                      <input
                        id="vol-name"
                        type="text"
                        required
                        minLength={2}
                        maxLength={120}
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder={l.fullNamePh[lang]}
                        className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#171717]"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="vol-wa"
                        className="block text-xs font-semibold text-[#171717]"
                      >
                        {l.waField[lang]}
                      </label>
                      <input
                        id="vol-wa"
                        type="tel"
                        dir="ltr"
                        required
                        value={whatsapp}
                        onChange={(e) => setWhatsapp(e.target.value)}
                        placeholder="08xxxxxxxxxx"
                        className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-md font-mono focus:outline-none focus:ring-2 focus:ring-[#171717]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="vol-email"
                        className="block text-xs font-semibold text-[#171717]"
                      >
                        {l.emailField[lang]}
                      </label>
                      <input
                        id="vol-email"
                        type="email"
                        dir="ltr"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="nama@email.com"
                        className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#171717]"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="vol-domicile"
                        className="block text-xs font-semibold text-[#171717]"
                      >
                        {l.domicileField[lang]}
                      </label>
                      <input
                        id="vol-domicile"
                        type="text"
                        required
                        minLength={3}
                        value={domicile}
                        onChange={(e) => setDomicile(e.target.value)}
                        placeholder={l.domicilePh[lang]}
                        className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#171717]"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="vol-role"
                      className="block text-xs font-semibold text-[#171717]"
                    >
                      {l.roleField[lang]}
                    </label>
                    <select
                      id="vol-role"
                      value={contributionType}
                      onChange={(e) =>
                        setContributionType(e.target.value as VolunteerContributionType)
                      }
                      className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-[#171717]"
                    >
                      {CONTRIBUTION_ROLES.map((r) => (
                        <option key={r.type} value={r.type}>
                          {r.label[lang]}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="vol-reason"
                      className="block text-xs font-semibold text-[#171717]"
                    >
                      {l.reasonField[lang]}
                    </label>
                    <textarea
                      id="vol-reason"
                      required
                      minLength={10}
                      maxLength={1200}
                      rows={4}
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      placeholder={l.reasonPh[lang]}
                      className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#171717]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="vol-exp"
                      className="block text-xs font-semibold text-[#171717]"
                    >
                      {l.expField[lang]}
                    </label>
                    <input
                      id="vol-exp"
                      type="text"
                      maxLength={800}
                      value={orgExperience}
                      onChange={(e) => setOrgExperience(e.target.value)}
                      placeholder={l.expPh[lang]}
                      className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#171717]"
                    />
                  </div>

                  <label className="flex items-start gap-2.5 text-xs text-neutral-700 cursor-pointer pt-1">
                    <input
                      type="checkbox"
                      required
                      checked={privacyConsent}
                      onChange={(e) => setPrivacyConsent(e.target.checked)}
                      className="mt-0.5 rounded border-neutral-300"
                    />
                    <span>{l.consent[lang]}</span>
                  </label>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3.5 px-5 rounded-md bg-[#F9C928] hover:bg-[#e5b61f] disabled:opacity-60 text-[#171717] text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <Handshake className="w-4 h-4" />
                    <span>
                      {submitting ? l.submitting[lang] : l.submitBtn[lang]}
                    </span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
