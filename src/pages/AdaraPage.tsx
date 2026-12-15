import { useState } from 'react';
import { Calendar, ExternalLink, MapPin, MessageCircle, Play } from 'lucide-react';
import type { NewsArticle, PublicSitePayload } from '../types.ts';
import { MediaFrame } from '../components/MediaFrame.tsx';
import { NewsArticleModal } from '../components/NewsArticleModal.tsx';
import {
  buildWhatsAppUrl,
  formatDateId,
  getYouTubeEmbedUrl,
  sanitizeExternalUrl,
} from '../lib/format.ts';

interface AdaraPageProps {
  data: PublicSitePayload;
  onNavigate: (path: string) => void;
}

export function AdaraPage({ data, onNavigate }: AdaraPageProps) {
  const { profile, adaraActivities, newsArticles = [] } = data;
  const featuredNews = newsArticles.slice(0, 3);
  const adaraHref = sanitizeExternalUrl(profile.adaraWebsiteUrl);
  const [selectedNews, setSelectedNews] = useState<NewsArticle | null>(null);

  return (
    <div className="bg-white min-h-screen">
      {/* Adara Turquoise Header */}
      <section className="bg-gradient-to-br from-[#007e87] via-[#00A9B5] to-[#008d97] text-white py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 space-y-5">
              <div className="inline-flex items-center gap-4 bg-white rounded-xl px-4 py-2.5 shadow-sm">
                <img
                  src="/assets/aistudio/atuk_82_3024a726.png"
                  alt="Logo KPA Kota Tangerang"
                  className="h-9 w-auto object-contain"
                />
                <span className="text-neutral-300 font-light">×</span>
                <img
                  src="/assets/aistudio/Adara_Logo-01_702d103f.png"
                  alt="Logo Adara"
                  className="h-7 w-auto object-contain"
                />
              </div>

              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
                Sinergi Kemanusiaan KPA Kota Tangerang & Adara
              </h1>
              <p className="text-base sm:text-lg text-white/90 max-w-2xl leading-relaxed">
                Menghubungkan kecintaan komunitas lokal dengan program perlindungan anak,
                keluarga, dan pemulihan kemanusiaan Palestina bersama mitra strategis Adara.
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <a
                  href={adaraHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-6 py-3 rounded-md bg-white text-[#007e87] hover:bg-neutral-100 text-sm font-bold inline-flex items-center gap-2 transition-colors"
                >
                  <span>Kunjungi Website Adara</span>
                  <ExternalLink className="w-4 h-4" />
                </a>
                <a
                  href={buildWhatsAppUrl(
                    profile.whatsappNumber,
                    'Halo Admin KPA Kota Tangerang, saya ingin berkolaborasi atau menanyakan informasi kegiatan bersama Adara.'
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-5 py-3 rounded-md border border-white/40 bg-white/10 hover:bg-white/20 text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Konsultasi Kolaborasi</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Publikasi & Dokumentasi Kegiatan Adara */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-neutral-200 pb-6">
            <div>
              <p className="text-xs font-semibold tracking-widest uppercase text-[#00A9B5]">
                Informasi, Berita & Publikasi
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#171717] mt-1">
                Agenda & Kolaborasi Komunitas Adara
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/kegiatan')}
              className="text-xs font-semibold text-[#00828b] hover:underline cursor-pointer"
            >
              Lihat Semua Kegiatan KPA →
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {adaraActivities.map((item) => (
              <article
                key={item.id}
                className="rounded-2xl border border-[#00A9B5]/25 bg-white overflow-hidden flex flex-col justify-between"
              >
                <div>
                  <MediaFrame
                    src={item.coverImage}
                    alt={item.title}
                    accent="adara"
                    className="h-60 w-full"
                  />
                  <div className="p-6 sm:p-7 space-y-3">
                    <div className="flex flex-wrap items-center gap-3 text-xs text-neutral-500">
                      <span className="font-semibold text-[#00828b]">{item.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-[#00A9B5]" />
                        {formatDateId(item.date)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-[#00A9B5]" />
                        {item.location}
                      </span>
                    </div>
                    <h3 className="text-xl font-bold text-[#171717] leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-sm font-medium text-neutral-700 leading-relaxed">
                      {item.summary}
                    </p>
                    <p className="text-sm text-neutral-600 leading-relaxed">{item.content}</p>
                  </div>
                </div>

                <div className="px-6 sm:px-7 pb-6 pt-3 border-t border-neutral-100 flex items-center justify-between gap-4">
                  <a
                    href={sanitizeExternalUrl(item.externalUrl || profile.adaraWebsiteUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#00828b] hover:text-[#006168]"
                  >
                    <span>Kunjungi Website Adara</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  {item.isDummy && (
                    <span className="text-xs text-neutral-400">Preview</span>
                  )}
                </div>
              </article>
            ))}
          </div>

          {featuredNews.length > 0 && (
            <div className="border-t border-neutral-200 pt-14 mt-14 space-y-8">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold tracking-widest uppercase text-[#00A9B5]">
                    Publikasi Adara Relief & Media Nasional
                  </p>
                  <h2 className="text-2xl sm:text-3xl font-bold text-[#171717] mt-1">
                    Berita & Liputan KPA Kota Tangerang
                  </h2>
                </div>
                <a
                  href={adaraHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-semibold text-[#00828b] hover:underline inline-flex items-center gap-1 whitespace-nowrap shrink-0"
                >
                  <span>Portal Berita Adara Relief</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {featuredNews.map((news) => {
                  const isVideoOrRichPost =
                    Boolean(getYouTubeEmbedUrl(news.articleUrl)) || news.summary.includes('\n');
                  return (
                    <article
                      key={news.id}
                      className="rounded-2xl border border-neutral-200 bg-white overflow-hidden flex flex-col justify-between hover:border-[#00A9B5] transition-colors"
                    >
                      <div>
                        <div className="relative">
                          <MediaFrame
                            src={news.coverImage}
                            alt={news.title}
                            accent={news.sourceType === 'adara' ? 'adara' : 'kpa'}
                            className="aspect-[16/10] w-full"
                          />
                          {getYouTubeEmbedUrl(news.articleUrl) && (
                            <button
                              type="button"
                              onClick={() => setSelectedNews(news)}
                              aria-label={`Putar video ${news.title}`}
                              className="absolute inset-0 bg-black/20 hover:bg-black/30 flex items-center justify-center transition-colors cursor-pointer"
                            >
                              <span className="w-12 h-12 rounded-full bg-[#E5242B] text-white flex items-center justify-center shadow-lg">
                                <Play className="w-5 h-5 fill-current ml-0.5" />
                              </span>
                            </button>
                          )}
                        </div>
                        <div className="p-6 space-y-2.5">
                          <p className="text-xs text-neutral-500">
                            <span
                              className={`font-semibold ${
                                news.sourceType === 'adara' ? 'text-[#00828b]' : 'text-[#171717]'
                              }`}
                            >
                              {news.sourceName}
                            </span>
                            <span aria-hidden="true"> · </span>
                            <span>{formatDateId(news.publishedAt)}</span>
                          </p>
                          <h3 className="text-lg font-bold text-[#171717] leading-snug line-clamp-2">
                            {news.title}
                          </h3>
                          <p className="text-sm text-neutral-600 leading-relaxed whitespace-pre-line line-clamp-4">
                            {news.summary}
                          </p>
                        </div>
                      </div>
                      <div className="px-6 pb-5 pt-3 border-t border-neutral-100 flex items-center justify-between gap-3">
                        {isVideoOrRichPost ? (
                          <>
                            <button
                              type="button"
                              onClick={() => setSelectedNews(news)}
                              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#E5242B] hover:text-[#b81b21] cursor-pointer"
                            >
                              <Play className="w-3.5 h-3.5 fill-current" />
                              <span>Tonton &amp; Baca Liputan</span>
                            </button>
                            <a
                              href={sanitizeExternalUrl(news.articleUrl)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs font-semibold text-neutral-500 hover:text-[#171717]"
                            >
                              <span>YouTube</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          </>
                        ) : (
                          <a
                            href={sanitizeExternalUrl(news.articleUrl)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#00828b] hover:text-[#006168]"
                          >
                            <span>Baca Berita Selengkapnya</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </section>

      <NewsArticleModal article={selectedNews} onClose={() => setSelectedNews(null)} />
    </div>
  );
}
