import { CheckCircle2, ExternalLink, Landmark, MessageCircle, ShieldCheck } from 'lucide-react';
import type { PublicSitePayload } from '../types.ts';
import { MediaFrame } from '../components/MediaFrame.tsx';
import { buildWhatsAppUrl, formatBuGreeting, sanitizeExternalUrl } from '../lib/format.ts';
import { useLanguage } from '../lib/i18n.tsx';

interface WakafOrbitPageProps {
  data: PublicSitePayload;
}

export function WakafOrbitPage({ data }: WakafOrbitPageProps) {
  const { t, tx, lang } = useLanguage();
  const { wakafOrbit, profile, programCoordinators = [] } = data;
  const wakafPj = programCoordinators.find((p) =>
    p.programName.toLowerCase().includes('wakaf orbit')
  );
  const wakafContacts =
    wakafPj && wakafPj.contacts.length > 0
      ? wakafPj.contacts
      : [
          { name: 'Nieke Pangeran', whatsapp: '+62 852-1413-8900' },
          { name: 'Julfa Atikah', whatsapp: '+62 812-9666-7280' },
        ];
  const primaryContact = wakafContacts[0];
  const baseMessage =
    wakafOrbit.whatsappConsultMessage ||
    'Halo PJ Wakaf Orbit KPA Kota Tangerang, saya ingin berkonsultasi mengenai Sinergi Wakaf Orbit KPA.';
  const waUrl = buildWhatsAppUrl(primaryContact.whatsapp || profile.whatsappNumber, baseMessage);

  return (
    <div className="bg-white min-h-screen">
      {/* Hero */}
      <section className="bg-[#171717] text-white py-14 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-widest uppercase text-[#F9C928]">
              <Landmark className="w-4 h-4" />
              <span>{t('wakaf.eyebrow')}</span>
            </div>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
              {tx(wakafOrbit.headline)}
            </h1>
            <p className="text-base sm:text-lg text-neutral-300 leading-relaxed">
              {tx(wakafOrbit.subheadline)}
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-6 py-3.5 rounded-md bg-[#F9C928] hover:bg-[#e5b61f] text-[#171717] text-sm font-bold inline-flex items-center gap-2 whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4" />
                <span>{t('common.chatWa')}</span>
              </a>
              <a
                href={sanitizeExternalUrl(profile.wakafOrbitUrl)}
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-3.5 rounded-md border border-neutral-600 hover:border-[#F9C928] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap"
              >
                <span>{t('home.wakafWeb')}</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          </div>

          <div className="lg:col-span-5">
            <figure className="space-y-2">
              <MediaFrame
                src={wakafOrbit.heroImage}
                alt={tx('Penyaluran bantuan HHR Wakaf Orbit untuk anak-anak Palestina di pengungsian Palestina Yordania, 2025')}
                className="aspect-[4/3] w-full rounded-2xl border border-neutral-800"
              />
              <figcaption className="text-[11px] text-neutral-400 leading-snug">
                {tx('Penyaluran bantuan HHR Wakaf Orbit untuk anak-anak Palestina di pengungsian Palestina Yordania, 2025')}
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* Penjelasan, Tujuan & Manfaat */}
      <section className="py-16 border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="max-w-3xl space-y-4">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#171717]">
              {t('wakaf.title')}
            </h2>
            <p className="text-base text-neutral-700 leading-relaxed whitespace-pre-line">
              {tx(wakafOrbit.description)}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="p-7 rounded-2xl border border-neutral-200 bg-neutral-50/50 space-y-4">
              <h3 className="text-lg font-bold text-[#171717]">
                {lang === 'ar' ? 'أهداف البرنامج' : lang === 'en' ? 'Program Objectives' : 'Tujuan Program'}
              </h3>
              <ul className="space-y-3">
                {wakafOrbit.objectives.map((obj, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-sm text-neutral-700">
                    <CheckCircle2 className="w-4 h-4 text-[#009B50] shrink-0 mt-0.5" />
                    <span>{tx(obj)}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-7 rounded-2xl border border-neutral-200 bg-neutral-50/50 space-y-4">
              <h3 className="text-lg font-bold text-[#171717]">
                {lang === 'ar'
                  ? 'الفوائد والبركات'
                  : lang === 'en'
                    ? 'Benefits & Impact'
                    : 'Manfaat & Keberkahan'}
              </h3>
              <ul className="space-y-3">
                {wakafOrbit.benefits.map((ben, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-sm text-neutral-700">
                    <ShieldCheck className="w-4 h-4 text-[#E5242B] shrink-0 mt-0.5" />
                    <span>{tx(ben)}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Cara Berpartisipasi */}
      <section className="py-16 bg-neutral-50 border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="space-y-2">
            <p className="text-xs font-semibold tracking-widest uppercase text-[#009B50]">
              {lang === 'ar'
                ? 'خطوات المشاركة السهلة'
                : lang === 'en'
                  ? 'Simple Participation Flow'
                  : 'Alur Partisipasi Mudah'}
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#171717]">
              {lang === 'ar'
                ? 'كيفية المشاركة في تكامل وقف أوربت'
                : lang === 'en'
                  ? 'How to Join Wakaf Orbit Synergy'
                  : 'Cara Berpartisipasi dalam Sinergi Wakaf Orbit'}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {wakafOrbit.participationSteps.map((step) => (
              <div
                key={step.step}
                className="p-6 rounded-xl bg-white border border-neutral-200 space-y-3"
              >
                <span className="font-mono text-sm font-bold text-[#E5242B]">
                  {step.step}
                </span>
                <h3 className="text-lg font-bold text-[#171717]">{tx(step.title)}</h3>
                <p className="text-sm text-neutral-600 leading-relaxed">{tx(step.detail)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Dokumentasi & Kontak */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div
            className={`lg:col-span-7 grid grid-cols-1 ${
              wakafOrbit.galleryImages.length > 1 ? 'sm:grid-cols-2' : ''
            } gap-4`}
          >
            {wakafOrbit.galleryImages.map((img, i) => (
              <MediaFrame
                key={i}
                src={img}
                alt={`${t('wakaf.title')} ${i + 1}`}
                className={`${
                  wakafOrbit.galleryImages.length === 1 ? 'h-64 sm:h-80' : 'h-56'
                } rounded-xl border border-neutral-200`}
              />
            ))}
          </div>

          <div className="lg:col-span-5 p-7 rounded-2xl bg-[#171717] text-white space-y-4">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#F9C928]">
              {t('common.pjWhatsapp')}
            </p>
            <h3 className="text-2xl font-bold">
              {lang === 'ar'
                ? 'استشارة حول نية الوقف'
                : lang === 'en'
                  ? 'Discuss Your Waqf Contribution'
                  : 'Diskusikan Niat Wakaf Anda'}
            </h3>
            <p className="text-sm text-neutral-300 leading-relaxed">
              {wakafContacts.map((c) => c.name).join(' & ')}
            </p>
            <p className="text-xs text-neutral-400 leading-relaxed">
              {profile.secretariatAddress}
            </p>
            <div className="space-y-2.5 pt-1">
              {wakafContacts.map((c) => (
                <a
                  key={c.name}
                  href={buildWhatsAppUrl(
                    c.whatsapp,
                    `Assalamu'alaikum ${formatBuGreeting(c.name)}, saya ingin berkonsultasi mengenai Sinergi Wakaf Orbit KPA Kota Tangerang.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3 px-5 rounded-md bg-[#F9C928] hover:bg-[#e5b61f] text-[#171717] text-xs sm:text-sm font-bold inline-flex items-center justify-between gap-2"
                >
                  <span className="inline-flex items-center gap-2">
                    <MessageCircle className="w-4 h-4 shrink-0" />
                    <span>{c.name}</span>
                  </span>
                  <span className="text-xs font-bold">{t('common.chatWa')}</span>
                </a>
              ))}
              <a
                href={sanitizeExternalUrl(profile.wakafOrbitUrl)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 px-5 rounded-md border border-neutral-700 hover:border-[#F9C928] text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
              >
                <span>{t('home.wakafWeb')}</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
