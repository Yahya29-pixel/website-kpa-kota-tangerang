import { ArrowLeft, Calendar, CheckCircle2, MessageCircle, ShieldCheck, Users } from 'lucide-react';
import type { PublicSitePayload } from '../types.ts';
import { DonationAccountsCard } from '../components/DonationAccountsCard.tsx';
import { MediaFrame } from '../components/MediaFrame.tsx';
import { buildWhatsAppUrl, formatBuGreeting, formatRupiah } from '../lib/format.ts';
import { useLanguage } from '../lib/i18n.tsx';

interface FundraisingPageProps {
  data: PublicSitePayload;
  selectedSlug?: string;
  onNavigate: (path: string) => void;
}

export function FundraisingPage({ data, selectedSlug, onNavigate }: FundraisingPageProps) {
  const { lang, tx, formatDate } = useLanguage();
  const { fundraisingPrograms, profile, programCoordinators = [] } = data;
  const selectedProgram = selectedSlug
    ? fundraisingPrograms.find((p) => p.slug === selectedSlug || p.id === selectedSlug)
    : undefined;

  const l = {
    back: {
      id: 'Kembali ke Daftar Program Fundraising',
      en: 'Back to Fundraising Programs',
      ar: 'العودة إلى قائمة برامج التبرعات',
    },
    statusPrefix: { id: 'Status:', en: 'Status:', ar: 'الحالة:' },
    descPlan: {
      id: 'Deskripsi & Rencana Penyaluran',
      en: 'Description & Distribution Plan',
      ar: 'الوصف وخطة التوزيع',
    },
    collected: { id: 'Dana Terkumpul', en: 'Funds Raised', ar: 'المبلغ المجموع' },
    collectedShort: { id: 'Terkumpul', en: 'Raised', ar: 'تم جمعه' },
    target: { id: 'Target Penghimpunan:', en: 'Fundraising Target:', ar: 'الهدف:' },
    targetShort: { id: 'Target', en: 'Target', ar: 'الهدف' },
    beneficiaries: { id: 'Penerima Manfaat:', en: 'Beneficiaries:', ar: 'المستفيدون:' },
    deadline: { id: 'Batas Periode:', en: 'Campaign Period:', ar: 'فترة الحملة:' },
    infoTitle: {
      id: 'Informasi Penyaluran Donasi',
      en: 'Donation Distribution Information',
      ar: 'معلومات توجيه التبرعات',
    },
    supportVia: (name: string) =>
      lang === 'ar'
        ? `ادعم عبر واتساب ${name}`
        : lang === 'en'
          ? `Support via WA ${name}`
          : `Dukung via WA ${name}`,
    relatedPj: {
      id: 'Kontak PJ Program Terkait',
      en: 'Related Program Coordinator Contacts',
      ar: 'جهات اتصال منسقات البرنامج',
    },
    chatWa: { id: 'Chat WA', en: 'Chat WA', ar: 'واتساب' },
    listEyebrow: {
      id: 'Transparansi & Amanah Kemanusiaan',
      en: 'Transparency & Humanitarian Trust',
      ar: 'الشفافية والأمانة الإنسانية',
    },
    listTitle: {
      id: 'Program Fundraising KPA Kota Tangerang',
      en: 'KPA Kota Tangerang Fundraising Programs',
      ar: 'برامج جمع التبرعات — KPA مدينة تانغيرانغ',
    },
    listSubtitle: {
      id: 'Pantau capaian setiap penggalangan dana dan salurkan kontribusi Anda melalui kanal resmi KPA Kota Tangerang.',
      en: 'Track the progress of each campaign and channel your contribution through official KPA Kota Tangerang channels.',
      ar: 'تابع تقدم كل حملة وقدّم مساهمتك عبر القنوات الرسمية لمجتمع KPA مدينة تانغيرانغ.',
    },
    detailBtn: { id: 'Detail Program', en: 'Program Details', ar: 'تفاصيل البرنامج' },
    supportBtn: { id: 'Dukung Program', en: 'Support Program', ar: 'ادعم البرنامج' },
    consultEyebrow: {
      id: 'Konfirmasi & Konsultasi Donasi Langsung',
      en: 'Direct Donation Confirmation & Consultation',
      ar: 'التأكيد والاستشارة المباشرة للتبرعات',
    },
    consultHeading: {
      id: 'Kontak WhatsApp PJ Program Fundraising & Donasi',
      en: 'WhatsApp Contacts for Fundraising & Donation Coordinators',
      ar: 'أرقام واتساب منسقات برامج التبرعات',
    },
  };

  const hasBankInfo = Boolean(
    profile.paymentInfo &&
      ((profile.paymentInfo.accounts && profile.paymentInfo.accounts.length > 0) ||
        (profile.paymentInfo.bankName && profile.paymentInfo.accountNumber))
  );

  const findPjContacts = (keywords: string[]) =>
    programCoordinators.filter((pj) =>
      keywords.some((kw) => pj.programName.toLowerCase().includes(kw))
    );

  const defaultDonationPjs = findPjContacts(['donasi palestina', 'fundraising kpa', 'ota dyp', 'ota haq', 'bbq']);

  // Detail View
  if (selectedProgram) {
    const pct = Math.min(
      100,
      Math.round(
        (selectedProgram.collectedAmount / Math.max(1, selectedProgram.targetAmount)) * 100
      )
    );
    const titleLower = selectedProgram.title.toLowerCase();
    const matchedKeywords = ['donasi palestina', 'fundraising kpa'];
    if (titleLower.includes('ota') || titleLower.includes('orang tua asuh')) {
      matchedKeywords.unshift('ota dyp', 'ota haq');
    }
    if (titleLower.includes('sumur bor') || titleLower.includes('air bersih')) {
      matchedKeywords.unshift('sumur bor');
    }
    if (titleLower.includes('qurban') || titleLower.includes('bbq')) {
      matchedKeywords.unshift('bbq');
    }
    const relatedPjs = findPjContacts(matchedKeywords);
    const primaryContact =
      relatedPjs[0]?.contacts[0]?.whatsapp || profile.whatsappNumber;
    const primaryName = relatedPjs[0]?.contacts[0]?.name || 'Admin KPA Kota Tangerang';
    const waDonateUrl = buildWhatsAppUrl(
      primaryContact,
      `Assalamu'alaikum ${formatBuGreeting(primaryName)}, saya ingin berdonasi dan mendukung program "${selectedProgram.title}" KPA Kota Tangerang. Mohon informasi panduan penyalurannya.`
    );

    return (
      <div className="bg-white min-h-screen py-10 sm:py-14">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <button
            type="button"
            onClick={() => onNavigate('/fundraising')}
            className="inline-flex items-center gap-2 text-xs font-semibold text-neutral-600 hover:text-[#171717] cursor-pointer"
          >
            <ArrowLeft className={`w-4 h-4 ${lang === 'ar' ? 'rotate-180' : ''}`} />
            <span>{l.back[lang]}</span>
          </button>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 space-y-6">
              <MediaFrame
                src={selectedProgram.coverImage}
                alt={tx(selectedProgram.title)}
                className="h-72 sm:h-96 w-full rounded-2xl border border-neutral-200"
              />

              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-500">
                  <span className="font-semibold text-[#009B50]">
                    {tx(selectedProgram.category)}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {l.statusPrefix[lang]} {tx(selectedProgram.status)}
                  </span>
                </div>
                <h1 className="text-2xl sm:text-4xl font-extrabold text-[#171717] leading-tight">
                  {tx(selectedProgram.title)}
                </h1>
              </div>

              <div className="space-y-3 pt-2 border-t border-neutral-200">
                <h2 className="text-base font-bold text-[#171717]">
                  {l.descPlan[lang]}
                </h2>
                <p className="text-sm sm:text-base text-neutral-700 leading-relaxed whitespace-pre-line">
                  {tx(selectedProgram.description)}
                </p>
              </div>
            </div>

            {/* Donation Sidebar */}
            <aside className="lg:col-span-5 rounded-2xl border border-neutral-200 bg-neutral-50 p-6 sm:p-7 space-y-6 sticky top-24">
              <div className="space-y-3">
                <div className="flex items-baseline justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                    {l.collected[lang]}
                  </span>
                  <span className="font-mono text-sm font-bold text-[#009B50] tabular-nums" dir="ltr">
                    {pct}%
                  </span>
                </div>
                <p className="font-mono text-2xl sm:text-3xl font-bold text-[#171717] tabular-nums" dir="ltr">
                  {formatRupiah(selectedProgram.collectedAmount)}
                </p>
                <div className="h-2.5 w-full bg-neutral-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#009B50] rounded-full"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <p className="text-xs text-neutral-600 tabular-nums">
                  {l.target[lang]} <span dir="ltr">{formatRupiah(selectedProgram.targetAmount)}</span>
                </p>
              </div>

              <div className="space-y-2.5 pt-4 border-t border-neutral-200 text-xs sm:text-sm text-neutral-700">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-[#009B50] shrink-0" />
                  <span>
                    {l.beneficiaries[lang]} {tx(selectedProgram.beneficiaries || '-')}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-[#E5242B] shrink-0" />
                  <span>
                    {l.deadline[lang]} {formatDate(selectedProgram.deadline)}
                  </span>
                </div>
              </div>

              {/* Payment Information (Yayasan Adara Relief International) */}
              {hasBankInfo ? (
                <DonationAccountsCard
                  paymentInfo={profile.paymentInfo}
                  variant="compact"
                  programTitle={tx(selectedProgram.title)}
                />
              ) : (
                <div className="p-4 rounded-xl bg-white border border-neutral-200 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#171717]">
                    <ShieldCheck className="w-4 h-4 text-[#009B50]" />
                    <span>{l.infoTitle[lang]}</span>
                  </div>
                  <p className="text-xs text-neutral-600 leading-relaxed">
                    {tx(profile.paymentInfo.instructions)}
                  </p>
                </div>
              )}

              <a
                href={waDonateUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3.5 px-5 rounded-md bg-[#F9C928] hover:bg-[#e5b61f] text-[#171717] text-sm font-bold flex items-center justify-center gap-2 transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>{l.supportVia(primaryName)}</span>
              </a>

              {relatedPjs.length > 0 && (
                <div className="pt-3 border-t border-neutral-200 space-y-2">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
                    {l.relatedPj[lang]}
                  </p>
                  <div className="space-y-1.5">
                    {relatedPjs.map((pj) =>
                      pj.contacts.map((c) => (
                        <a
                          key={`${pj.id}-${c.name}`}
                          href={buildWhatsAppUrl(
                            c.whatsapp,
                            `Assalamu'alaikum ${formatBuGreeting(c.name)}, saya ingin mendukung program "${selectedProgram.title}" (${pj.programName}).`
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-white border border-neutral-200 hover:border-[#009B50] text-xs transition-colors"
                        >
                          <span className="min-w-0">
                            <span className="font-semibold text-[#171717] block truncate">
                              {c.name}
                            </span>
                            <span className="text-[11px] text-neutral-500">{tx(pj.programName)}</span>
                          </span>
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#009B50] text-white font-semibold shrink-0">
                            <MessageCircle className="w-3.5 h-3.5" />
                            <span>{l.chatWa[lang]}</span>
                          </span>
                        </a>
                      ))
                    )}
                  </div>
                </div>
              )}
            </aside>
          </div>
        </div>
      </div>
    );
  }

  // List View
  return (
    <div className="bg-white min-h-screen">
      <section className="bg-[#171717] text-white py-14 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <p className="text-xs font-semibold tracking-widest uppercase text-[#F9C928]">
            {l.listEyebrow[lang]}
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            {l.listTitle[lang]}
          </h1>
          <p className="text-sm sm:text-base text-neutral-300 max-w-2xl">
            {l.listSubtitle[lang]}
          </p>
        </div>
      </section>

      <section className="py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {fundraisingPrograms.map((prog) => {
              const pct = Math.min(
                100,
                Math.round((prog.collectedAmount / Math.max(1, prog.targetAmount)) * 100)
              );
              const titleLower = prog.title.toLowerCase();
              const matchedPj =
                titleLower.includes('ota') || titleLower.includes('orang tua asuh')
                  ? findPjContacts(['ota dyp', 'ota haq'])[0]
                  : findPjContacts(['donasi palestina', 'fundraising kpa'])[0];
              const listContactPhone =
                matchedPj?.contacts[0]?.whatsapp || profile.whatsappNumber;
              const listContactName =
                matchedPj?.contacts[0]?.name || 'Admin KPA Kota Tangerang';
              const waUrl = buildWhatsAppUrl(
                listContactPhone,
                `Assalamu'alaikum ${formatBuGreeting(listContactName)}, saya ingin mendukung program "${prog.title}" KPA Kota Tangerang.`
              );

              return (
                <article
                  key={prog.id}
                  className="rounded-xl border border-neutral-200 bg-white overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <MediaFrame
                      src={prog.coverImage}
                      alt={tx(prog.title)}
                      className="h-52 w-full"
                    />
                    <div className="p-6 space-y-3">
                      <div className="flex items-center justify-between text-xs text-neutral-500">
                        <span>{tx(prog.category)}</span>
                        <span
                          className={`inline-flex items-center gap-1 font-semibold ${
                            prog.status === 'Tercapai' || prog.status === 'Selesai'
                              ? 'text-[#009B50]'
                              : 'text-[#171717]'
                          }`}
                        >
                          {(prog.status === 'Tercapai' || prog.status === 'Selesai') && (
                            <CheckCircle2 className="w-3.5 h-3.5" />
                          )}
                          {tx(prog.status)}
                        </span>
                      </div>
                      <h2 className="text-lg font-bold text-[#171717] leading-snug">
                        {tx(prog.title)}
                      </h2>
                      <p className="text-sm text-neutral-600 leading-relaxed line-clamp-3">
                        {tx(prog.summary)}
                      </p>
                    </div>
                  </div>

                  <div className="px-6 pb-6 space-y-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-neutral-500">{l.collectedShort[lang]}</span>
                        <span className="font-mono font-bold text-[#171717] tabular-nums" dir="ltr">
                          {pct}%
                        </span>
                      </div>
                      <div className="h-2 w-full bg-neutral-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#009B50] rounded-full"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <div className="flex items-center justify-between text-xs text-neutral-600 tabular-nums">
                        <span className="font-semibold text-[#171717]" dir="ltr">
                          {formatRupiah(prog.collectedAmount)}
                        </span>
                        <span>
                          {l.targetShort[lang]} <span dir="ltr">{formatRupiah(prog.targetAmount)}</span>
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => onNavigate(`/fundraising/${prog.slug}`)}
                        className="py-2.5 px-3 rounded-md border border-neutral-300 hover:border-[#171717] text-xs font-semibold text-[#171717] cursor-pointer"
                      >
                        {l.detailBtn[lang]}
                      </button>
                      <a
                        href={waUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="py-2.5 px-3 rounded-md bg-[#F9C928] hover:bg-[#e5b61f] text-xs font-bold text-[#171717] text-center"
                      >
                        {l.supportBtn[lang]}
                      </a>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {hasBankInfo && (
            <DonationAccountsCard paymentInfo={profile.paymentInfo} variant="default" />
          )}

          {defaultDonationPjs.length > 0 && (
            <div className="pt-8 border-t border-neutral-200 space-y-5">
              <div>
                <p className="text-xs font-semibold tracking-widest uppercase text-[#009B50]">
                  {l.consultEyebrow[lang]}
                </p>
                <h2 className="text-xl sm:text-2xl font-bold text-[#171717] mt-1">
                  {l.consultHeading[lang]}
                </h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {defaultDonationPjs.map((pj) => (
                  <div
                    key={pj.id}
                    className="p-5 rounded-xl border border-neutral-200 bg-neutral-50 space-y-3"
                  >
                    <p className="text-sm font-bold text-[#171717]">{tx(pj.programName)}</p>
                    <div className="space-y-2">
                      {pj.contacts.map((c) => (
                        <a
                          key={`${pj.id}-${c.name}`}
                          href={buildWhatsAppUrl(
                            c.whatsapp,
                            `Assalamu'alaikum ${formatBuGreeting(c.name)}, saya ingin berkonsultasi mengenai donasi program ${pj.programName} KPA Kota Tangerang.`
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-white border border-neutral-200 hover:border-[#009B50] text-xs transition-colors"
                        >
                          <span className="font-semibold text-[#171717] truncate">{c.name}</span>
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#009B50] text-white font-semibold shrink-0">
                            <MessageCircle className="w-3.5 h-3.5" />
                            <span>{l.chatWa[lang]}</span>
                          </span>
                        </a>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
