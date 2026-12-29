import { ExternalLink, X } from 'lucide-react';
import type { NewsArticle } from '../types.ts';
import { MediaFrame } from './MediaFrame.tsx';
import { getYouTubeEmbedUrl, sanitizeExternalUrl } from '../lib/format.ts';
import { useLanguage } from '../lib/i18n.tsx';

interface NewsArticleModalProps {
  article: NewsArticle | null;
  onClose: () => void;
}

export function NewsArticleModal({ article, onClose }: NewsArticleModalProps) {
  const { t, tx, formatDate } = useLanguage();
  if (!article) return null;

  const embedUrl = getYouTubeEmbedUrl(article.articleUrl);
  const externalHref = sanitizeExternalUrl(article.articleUrl);
  const displayTitle = tx(article.title);
  const displaySummary = tx(article.summary);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="news-modal-title"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl border border-neutral-200 max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 bg-white/95 backdrop-blur-xs border-b border-neutral-100 px-6 py-4 flex items-center justify-between gap-4">
          <p className="text-xs text-neutral-500">
            <span
              className={`font-semibold ${
                article.sourceType === 'adara' ? 'text-[#00828b]' : 'text-[#E5242B]'
              }`}
            >
              {article.sourceName}
            </span>
            <span aria-hidden="true"> · </span>
            <span>{formatDate(article.publishedAt)}</span>
          </p>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('common.closeNews')}
            className="w-8 h-8 rounded-full border border-neutral-200 hover:bg-neutral-100 text-neutral-600 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {embedUrl ? (
            <div className="aspect-video w-full rounded-xl overflow-hidden bg-[#171717] border border-neutral-200">
              <iframe
                src={embedUrl}
                title={displayTitle}
                className="w-full h-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
            </div>
          ) : (
            <MediaFrame
              src={article.coverImage}
              alt={displayTitle}
              accent={article.sourceType === 'adara' ? 'adara' : 'kpa'}
              className="aspect-[16/10] w-full rounded-xl"
            />
          )}

          <div className="space-y-3">
            <h3
              id="news-modal-title"
              className="text-xl sm:text-2xl font-bold text-[#171717] leading-snug"
            >
              {displayTitle}
            </h3>
            <div className="text-sm text-neutral-700 leading-relaxed whitespace-pre-line">
              {displaySummary}
            </div>
          </div>

          <div className="pt-4 border-t border-neutral-100 flex flex-wrap items-center justify-between gap-3">
            {externalHref !== '#' && (
              <a
                href={externalHref}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2.5 rounded-md bg-[#E5242B] hover:bg-[#c81e24] text-white text-xs font-semibold inline-flex items-center gap-2 transition-colors"
              >
                <span>{embedUrl ? t('common.watchYoutube') : t('common.openSource')}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-md border border-neutral-300 hover:bg-neutral-100 text-[#171717] text-xs font-semibold transition-colors cursor-pointer ms-auto"
            >
              {t('common.close')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
