import { useEffect, useState } from 'react';
import { ExternalLink, Play } from 'lucide-react';
import type { YouTubeChannelVideo } from '../types.ts';
import { useLanguage } from '../lib/i18n.tsx';
import {
  FALLBACK_KPA_CHANNEL_VIDEOS,
  fetchKpaYouTubeChannelVideos,
  KPA_YOUTUBE_CHANNEL_URL,
} from '../lib/youtubeChannel.ts';

function ShortsBadgeIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M17.77 10.32c-.77-.32-1.2-.5-1.2-.5L18 9.06c1.84-.96 2.53-3.23 1.56-5.06s-3.24-2.53-5.07-1.56L6 6.94c-1.29.68-2.07 2.04-2 3.49.07 1.42.93 2.67 2.22 3.25.03.01 1.2.5 1.2.5L6 14.93c-1.83.97-2.53 3.24-1.56 5.07.97 1.83 3.24 2.53 5.07 1.56l8.5-4.5c1.29-.68 2.06-2.04 1.99-3.49-.07-1.42-.94-2.68-2.23-3.25zM10 14.65v-5.3L15 12l-5 2.65z" />
    </svg>
  );
}

export function VideoChannelSection() {
  const { t, formatDate } = useLanguage();
  const [videos, setVideos] = useState<YouTubeChannelVideo[]>(FALLBACK_KPA_CHANNEL_VIDEOS);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    let mounted = true;
    fetchKpaYouTubeChannelVideos().then((list) => {
      if (mounted && list.length > 0) {
        setVideos(list);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  const activeVideo = videos[activeIndex] || videos[0];
  if (!activeVideo) return null;

  const handleSelectVideo = (idx: number) => {
    setActiveIndex(idx);
    setIsPlaying(true);
  };

  return (
    <section className="relative bg-white pt-0 pb-12 sm:pb-16">
      {/* Dark upper background band overlapping neatly beneath the bottom edge of the player */}
      <div
        className="absolute inset-x-0 top-0 bottom-14 sm:bottom-20 bg-[#141414]"
        aria-hidden="true"
      />

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 sm:pt-16">
        <div className="text-center mb-8 sm:mb-10 space-y-2">
          <h2 className="font-serif text-3xl sm:text-5xl font-bold text-white tracking-tight">
            {t('common.videoChannel')}
          </h2>
          <a
            href={KPA_YOUTUBE_CHANNEL_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-neutral-300 hover:text-[#F9C928] transition-colors"
          >
            <span>{t('common.officialYoutube')}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        {/* Unified Player + Dark Playlist Sidebar */}
        <div className="bg-[#1b1b1b] shadow-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 border border-white/10">
          {/* Main Video Stage */}
          <div className="lg:col-span-8 bg-black relative aspect-video lg:aspect-auto lg:h-[460px]">
            {isPlaying ? (
              <iframe
                key={activeVideo.videoId}
                src={`https://www.youtube.com/embed/${activeVideo.videoId}?autoplay=1&rel=0`}
                title={activeVideo.title}
                className="w-full h-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
            ) : (
              <button
                type="button"
                onClick={() => setIsPlaying(true)}
                aria-label={`${t('common.playVideo')} ${activeVideo.title}`}
                className="group relative w-full h-full block overflow-hidden text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#3b82f6]"
              >
                <img
                  src={activeVideo.thumbnailUrl}
                  alt={activeVideo.title}
                  className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.02]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-black/45" />

                {/* Top-left Shorts / Video badge */}
                <div className="absolute top-4 left-4 flex items-center gap-1.5 text-white drop-shadow-sm">
                  {activeVideo.isShort ? (
                    <>
                      <ShortsBadgeIcon className="w-5 h-5" />
                      <span className="text-sm font-bold tracking-tight">Shorts</span>
                    </>
                  ) : (
                    <span className="px-2.5 py-1 rounded bg-black/60 text-[11px] font-semibold uppercase tracking-wider">
                      YouTube Video
                    </span>
                  )}
                </div>

                {/* Center Play Button */}
                <span className="absolute inset-0 flex items-center justify-center">
                  {activeVideo.isShort ? (
                    <span className="text-[#FF0033] drop-shadow-xl transition-transform duration-200 group-hover:scale-110">
                      <ShortsBadgeIcon className="w-16 h-16 sm:w-20 sm:h-20" />
                    </span>
                  ) : (
                    <span className="w-16 h-12 sm:w-20 sm:h-14 rounded-2xl bg-[#FF0000] group-hover:bg-[#d90000] text-white flex items-center justify-center shadow-xl transition-transform duration-200 group-hover:scale-105">
                      <Play className="w-7 h-7 sm:w-8 sm:h-8 fill-current ml-0.5" />
                    </span>
                  )}
                </span>

                {/* Bottom Overlay: Channel Avatar + Title */}
                <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 space-y-2">
                  <div className="flex items-center gap-2.5">
                    <img
                      src="/assets/aistudio/logo_kpa_ff3a1bcc.jpg"
                      alt="Logo KPA Kota Tangerang"
                      className="w-8 h-8 rounded-full object-cover border border-white/80 bg-white shrink-0"
                    />
                    <span className="text-xs sm:text-sm font-semibold text-white drop-shadow">
                      KPA Kota Tangerang
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm font-medium text-white/95 line-clamp-2 drop-shadow">
                    {activeVideo.title}
                  </p>
                </div>
              </button>
            )}
          </div>

          {/* Dark Scrollable Playlist Sidebar */}
          <aside className="lg:col-span-4 bg-[#1c1c1c] flex flex-col max-h-[360px] lg:max-h-none lg:h-[460px] border-t lg:border-t-0 lg:border-l border-white/10">
            {/* Active Title Blue Header Bar */}
            <div className="relative bg-[#1d63b8] px-4 py-3 shrink-0 overflow-hidden">
              <div
                className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/15 flex items-center justify-center"
                aria-hidden="true"
              >
                <Play className="w-5 h-5 text-white/60 fill-current ml-0.5" />
              </div>
              <p className="relative text-xs sm:text-[13px] font-semibold text-white truncate pr-10">
                {activeVideo.title}
              </p>
            </div>

            {/* Scrollable Playlist Items */}
            <div className="flex-1 overflow-y-auto divide-y divide-white/5">
              {videos.map((video, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={video.videoId}
                    type="button"
                    onClick={() => handleSelectVideo(idx)}
                    aria-current={isActive ? 'true' : undefined}
                    className={`w-full text-left px-3 py-3 flex items-start gap-2.5 transition-colors cursor-pointer ${
                      isActive ? 'bg-[#2f3338]' : 'hover:bg-white/5'
                    }`}
                  >
                    {/* Left play indicator triangle */}
                    <span className="w-2.5 shrink-0 pt-5 flex items-center justify-center">
                      {isActive && (
                        <span
                          className="w-0 h-0 border-y-[4px] border-y-transparent border-l-[6px] border-l-[#3b82f6]"
                          aria-hidden="true"
                        />
                      )}
                    </span>

                    {/* Thumbnail */}
                    <div
                      className={`w-24 sm:w-[104px] aspect-video shrink-0 overflow-hidden bg-black relative ${
                        isActive ? 'ring-2 ring-[#3b82f6]' : 'border border-white/10'
                      }`}
                    >
                      <img
                        src={video.thumbnailUrl}
                        alt={video.title}
                        loading="lazy"
                        className="w-full h-full object-cover"
                      />
                      {video.isShort && (
                        <span className="absolute right-1 bottom-1 px-1 py-0.5 rounded bg-black/75 text-[9px] font-bold text-white leading-none">
                          Shorts
                        </span>
                      )}
                    </div>

                    {/* Title & Meta */}
                    <div className="min-w-0 flex-1 space-y-1">
                      <p
                        className={`text-xs leading-snug line-clamp-3 ${
                          isActive ? 'font-semibold text-white' : 'font-medium text-neutral-200'
                        }`}
                      >
                        {video.title}
                      </p>
                      <p className="text-[11px] text-neutral-400">
                        {video.isShort ? 'Shorts' : 'Video'} · {formatDate(video.publishedAt)}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
