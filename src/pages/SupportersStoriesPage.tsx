import { Award as AwardIcon, Quote } from 'lucide-react';
import type { PublicSitePayload } from '../types.ts';
import { MediaFrame } from '../components/MediaFrame.tsx';
import { useLanguage } from '../lib/i18n.tsx';

interface SupportersStoriesPageProps {
  data: PublicSitePayload;
}

export function SupportersStoriesPage({ data }: SupportersStoriesPageProps) {
  const { t, tx, formatDate, lang } = useLanguage();
  const { successStories, awards } = data;

  return (
    <div className="bg-white min-h-screen">
      {/* Header */}
      <section className="bg-[#171717] text-white py-14 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <p className="text-xs font-semibold tracking-widest uppercase text-[#F9C928]">
            {t('awards.eyebrow')}
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            {t('awards.title')}
          </h1>
          <p className="text-sm sm:text-base text-neutral-300 max-w-2xl">
            {lang === 'ar'
              ? 'تقديرٌ لكل الشركاء والمتبرعين الذين وضعوا ثقتهم في مسيرة الخير مع KPA مدينة تانغيرانغ لإيصال المحبة إلى فلسطين.'
              : lang === 'en'
                ? 'Appreciation for our partners and donors who entrust their generosity to KPA Kota Tangerang, delivering love to Palestine.'
                : 'Apresiasi kepada para mitra dan donatur yang mempercayakan amanah kebaikan bersama KPA Kota Tangerang, mengantarkan cinta hingga ke Palestina.'}
          </p>
        </div>
      </section>

      {/* Success Stories */}
      {successStories.length > 0 && (
        <section className="py-16 border-b border-neutral-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            <div>
              <p className="text-xs font-semibold tracking-widest uppercase text-[#009B50]">
                {lang === 'ar'
                  ? 'قصص النجاح والأثر المجتمعي'
                  : lang === 'en'
                    ? 'Success Stories & Social Impact'
                    : 'Kisah Keberhasilan & Dampak Sosial'}
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#171717] mt-1">
                {lang === 'ar'
                  ? 'أثر برامج KPA'
                  : lang === 'en'
                    ? 'Impact Footprint of KPA Programs'
                    : 'Jejak Manfaat Program KPA'}
              </h2>
            </div>

            <div className="space-y-8">
              {successStories.map((story, index) => (
                <article
                  key={story.id}
                  className="rounded-2xl border border-neutral-200 overflow-hidden grid grid-cols-1 lg:grid-cols-12 bg-white"
                >
                  <div
                    className={`lg:col-span-5 ${index % 2 === 1 ? 'lg:order-2' : ''}`}
                  >
                    <MediaFrame
                      src={story.coverImage}
                      alt={tx(story.title)}
                      className="h-72 lg:h-full min-h-[280px] w-full"
                    />
                  </div>
                  <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-between space-y-5">
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-500">
                        <span className="font-semibold text-[#009B50]">{tx(story.programName)}</span>
                        <span aria-hidden="true">·</span>
                        <span>{formatDate(story.date)}</span>
                      </div>
                      <h3 className="text-2xl font-bold text-[#171717] leading-snug">
                        {tx(story.title)}
                      </h3>
                      <p className="text-xs font-mono font-semibold text-[#171717]">
                        {tx(story.impactMetric)}
                      </p>
                      <p className="text-sm sm:text-base text-neutral-600 leading-relaxed">
                        {tx(story.narrative)}
                      </p>
                    </div>

                    <blockquote className="pt-4 border-t border-neutral-200 space-y-1.5">
                      <div className="flex items-start gap-2.5">
                        <Quote className="w-4 h-4 text-[#F9C928] shrink-0 mt-1" />
                        <p className="font-serif italic text-base text-[#171717]">
                          “{tx(story.beneficiaryQuote)}”
                        </p>
                      </div>
                      <footer className="text-xs text-neutral-500 ps-6">
                        {story.beneficiaryName} — {tx(story.beneficiaryRole)}
                      </footer>
                    </blockquote>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Awards */}
      <section className="py-16 bg-neutral-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div>
            <p className="text-xs font-semibold tracking-widest uppercase text-[#E5242B]">
              {t('awards.eyebrow')}
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#171717] mt-1">
              {lang === 'ar'
                ? 'سجل الإنجازات والتكريمات'
                : lang === 'en'
                  ? 'Organizational Achievements & Awards'
                  : 'Rekam Pencapaian Organisasi'}
            </h2>
          </div>

          <div
            className={`grid grid-cols-1 md:grid-cols-2 ${
              awards.length > 2 ? 'lg:grid-cols-3' : ''
            } gap-6`}
          >
            {awards.map((award) => (
              <div
                key={award.id}
                className="rounded-xl border border-neutral-200 bg-white overflow-hidden flex flex-col"
              >
                <MediaFrame
                  src={award.imageUrl}
                  alt={tx(award.title)}
                  className="w-full aspect-[4/3] border-b border-neutral-100 bg-neutral-50 shrink-0"
                  imgClassName={
                    award.isDummy
                      ? 'w-full h-full object-cover'
                      : 'w-full h-full object-contain bg-white'
                  }
                />
                <div className="p-6 space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-500">
                    <AwardIcon className="w-4 h-4 text-[#F9C928] shrink-0" />
                    <span>{award.issuer}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono">{award.year}</span>
                  </div>
                  <h3 className="text-base font-bold text-[#171717]">{tx(award.title)}</h3>
                  {award.description && award.description !== award.title && (
                    <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
                      {tx(award.description)}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
