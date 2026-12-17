import { useMemo, useState } from 'react';
import { Calendar, Image as ImageIcon, MapPin, MessageCircle, Search, Sparkles, Target, X, ZoomIn } from 'lucide-react';
import { ACTIVITY_CATEGORIES, type Activity, type PublicSitePayload } from '../types.ts';
import { MediaFrame } from '../components/MediaFrame.tsx';
import { buildWhatsAppUrl, formatDateId, sanitizeExternalUrl } from '../lib/format.ts';

interface ActivitiesPageProps {
  data: PublicSitePayload;
}

interface GalleryPhotoItem {
  id: string;
  title: string;
  subCategory: string;
  date: string;
  imageUrl: string;
}

export function ActivitiesPage({ data }: ActivitiesPageProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('Semua');
  const [selectedYear, setSelectedYear] = useState<string>('Semua');
  const [searchTerm, setSearchTerm] = useState('');
  const [activeActivity, setActiveActivity] = useState<Activity | null>(null);
  const [previewPhoto, setPreviewPhoto] = useState<GalleryPhotoItem | null>(null);

  const uploadedGalleryPhotos = useMemo(() => {
    const items: GalleryPhotoItem[] = [];
    const seen = new Set<string>();

    const sortedDocs = [...(data.documents || [])]
      .filter((doc) => doc.category === 'Galeri Foto' && (doc.fileUrl || doc.thumbnailUrl))
      .sort((a, b) => (b.uploadedAt || '').localeCompare(a.uploadedAt || ''));

    for (const doc of sortedDocs) {
      const url = doc.fileUrl || doc.thumbnailUrl;
      if (url && !seen.has(url)) {
        seen.add(url);
        items.push({
          id: doc.id,
          title: doc.title,
          subCategory: doc.subCategory || 'Galeri Foto',
          date: doc.uploadedAt,
          imageUrl: url,
        });
      }
    }

    const sortedActs = [...(data.activities || [])].sort((a, b) =>
      (b.date || '').localeCompare(a.date || '')
    );
    for (const act of sortedActs) {
      const candidates = [act.coverImage, ...(act.galleryImages || [])];
      candidates.forEach((url, idx) => {
        if (url && !seen.has(url)) {
          seen.add(url);
          items.push({
            id: `${act.id}-img-${idx}`,
            title: act.title,
            subCategory: act.category,
            date: act.date,
            imageUrl: url,
          });
        }
      });
    }

    return items.sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  }, [data.documents, data.activities]);

  const years = useMemo(() => {
    const unique = Array.from(new Set(data.activities.map((a) => String(a.year)))).sort(
      (a, b) => Number(b) - Number(a)
    );
    return ['Semua', ...unique];
  }, [data.activities]);

  const filtered = useMemo(() => {
    return data.activities.filter((act) => {
      const catOk = selectedCategory === 'Semua' || act.category === selectedCategory;
      const yearOk = selectedYear === 'Semua' || String(act.year) === selectedYear;
      const q = searchTerm.trim().toLowerCase();
      const searchOk =
        !q ||
        act.title.toLowerCase().includes(q) ||
        act.location.toLowerCase().includes(q) ||
        act.description.toLowerCase().includes(q);
      return catOk && yearOk && searchOk;
    });
  }, [data.activities, selectedCategory, selectedYear, searchTerm]);

  return (
    <div className="bg-white min-h-screen">
      {/* Header */}
      <section className="bg-[#171717] text-white py-14 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <p className="text-xs font-semibold tracking-widest uppercase text-[#F9C928]">
            Portal Publikasi & Berita Kegiatan
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Kegiatan KPA Kota Tangerang
          </h1>
          <p className="text-sm sm:text-base text-neutral-300 max-w-2xl">
            Dokumentasi menyeluruh aksi kemanusiaan, konsolidasi gerakan, edukasi publik,
            dan penyaluran bantuan oleh KPA Kota Tangerang.
          </p>
        </div>
      </section>

      {/* Filters Toolbar */}
      <section className="border-b border-neutral-200 bg-neutral-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Cari kegiatan atau lokasi..."
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-neutral-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#171717]"
              />
            </div>

            <div className="flex items-center gap-3">
              <label htmlFor="year-filter" className="text-xs font-semibold text-neutral-600">
                Tahun:
              </label>
              <select
                id="year-filter"
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value)}
                className="px-3 py-2 text-sm bg-white border border-neutral-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#171717]"
              >
                {years.map((yr) => (
                  <option key={yr} value={yr}>
                    {yr === 'Semua' ? 'Semua Tahun' : yr}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedCategory('Semua')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                selectedCategory === 'Semua'
                  ? 'bg-[#171717] text-white'
                  : 'bg-white border border-neutral-200 text-neutral-700 hover:border-neutral-400'
              }`}
            >
              Semua Kategori
            </button>
            {ACTIVITY_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  selectedCategory === cat
                    ? 'bg-[#171717] text-white'
                    : 'bg-white border border-neutral-200 text-neutral-700 hover:border-neutral-400'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Activities Portal Grid */}
      <section className="py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {filtered.length === 0 ? (
            <div className="p-12 rounded-xl border border-neutral-200 text-center space-y-3">
              <p className="text-base font-semibold text-[#171717]">
                Belum ada kegiatan yang sesuai dengan filter ini.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('Semua');
                  setSelectedYear('Semua');
                  setSearchTerm('');
                }}
                className="px-4 py-2 rounded-md bg-[#171717] text-white text-xs font-semibold cursor-pointer"
              >
                Reset Filter
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((act) => (
                <article
                  key={act.id}
                  className="rounded-xl border border-neutral-200 bg-white overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <MediaFrame
                      src={act.coverImage}
                      alt={act.title}
                      className="h-52 w-full"
                    />
                    <div className="p-6 space-y-3">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-500">
                        <span className="font-semibold text-[#009B50]">{act.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{formatDateId(act.date)}</span>
                      </div>
                      <h2 className="text-lg font-bold text-[#171717] leading-snug">
                        {act.title}
                      </h2>
                      <p className="text-xs text-neutral-500 flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#E5242B] shrink-0" />
                        <span>{act.location}</span>
                      </p>
                      <p className="text-sm text-neutral-600 leading-relaxed line-clamp-3">
                        {act.description}
                      </p>
                    </div>
                  </div>
                  <div className="px-6 pb-6">
                    <button
                      type="button"
                      onClick={() => setActiveActivity(act)}
                      className="w-full py-2.5 px-4 rounded-md border border-neutral-300 hover:border-[#171717] hover:bg-neutral-50 text-xs font-semibold text-[#171717] transition-colors cursor-pointer"
                    >
                      Baca Laporan Lengkap
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Galeri Seluruh Foto Kegiatan yang Diunggah */}
      {uploadedGalleryPhotos.length > 0 && (
        <section className="py-12 sm:py-16 bg-neutral-50 border-t border-neutral-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div className="space-y-1.5">
                <p className="text-xs font-semibold tracking-widest uppercase text-[#009B50]">
                  Arsip Visual KPA Kota Tangerang
                </p>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#171717]">
                  Galeri Foto Kegiatan Terunggah
                </h2>
              </div>
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-600 tabular-nums">
                <ImageIcon className="w-4 h-4 text-[#E5242B]" />
                <span>{uploadedGalleryPhotos.length} Foto Dokumentasi</span>
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {uploadedGalleryPhotos.map((photo) => (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => setPreviewPhoto(photo)}
                  className="group text-left bg-white rounded-xl border border-neutral-200 overflow-hidden flex flex-col justify-between hover:border-[#171717] transition-colors cursor-pointer"
                >
                  <div className="relative">
                    <MediaFrame
                      src={photo.imageUrl}
                      alt={photo.title}
                      className="aspect-[4/3] w-full"
                      imgClassName="w-full h-full object-cover object-[center_22%] transition-transform duration-200 group-hover:scale-[1.02]"
                    />
                    <span className="absolute right-2.5 bottom-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#171717]/80 text-white text-[11px] font-medium">
                      <ZoomIn className="w-3 h-3" />
                      <span>Perbesar</span>
                    </span>
                  </div>
                  <div className="p-4 sm:p-5 space-y-1.5">
                    <p className="text-xs text-neutral-500">
                      <span className="font-semibold text-[#009B50]">{photo.subCategory}</span>
                      <span aria-hidden="true"> · </span>
                      <span>{formatDateId(photo.date)}</span>
                    </p>
                    <h3 className="text-sm sm:text-base font-bold text-[#171717] leading-snug group-hover:text-[#E5242B] transition-colors">
                      {photo.title}
                    </h3>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Lightbox Modal untuk Foto Galeri */}
      {previewPhoto && (
        <div
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
          onClick={() => setPreviewPhoto(null)}
        >
          <div
            className="bg-white rounded-xl max-w-3xl w-full overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-neutral-200 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="text-xs text-neutral-500">
                  {previewPhoto.subCategory} · {formatDateId(previewPhoto.date)}
                </p>
                <h3 className="text-sm sm:text-base font-bold text-[#171717] truncate">
                  {previewPhoto.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPreviewPhoto(null)}
                aria-label="Tutup foto"
                className="p-2 rounded-md text-neutral-500 hover:text-[#171717] hover:bg-neutral-100 cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="bg-neutral-100 p-3 sm:p-4 flex items-center justify-center max-h-[80vh]">
              <img
                src={previewPhoto.imageUrl}
                alt={previewPhoto.title}
                className="max-h-[72vh] w-auto object-contain rounded"
              />
            </div>
          </div>
        </div>
      )}

      {/* Activity Detail Modal */}
      {activeActivity && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="activity-modal-title"
        >
          <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto border border-neutral-200 shadow-2xl">
            <div className="sticky top-0 bg-white/95 backdrop-blur-sm border-b border-neutral-200 px-6 py-4 flex items-center justify-between gap-4 z-10">
              <div className="text-xs font-semibold text-[#009B50]">
                {activeActivity.category} · {activeActivity.year}
              </div>
              <button
                type="button"
                onClick={() => setActiveActivity(null)}
                aria-label="Tutup detail kegiatan"
                className="p-1.5 rounded-md hover:bg-neutral-100 text-neutral-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 sm:p-8 space-y-6">
              <MediaFrame
                src={activeActivity.coverImage}
                alt={activeActivity.title}
                className="h-64 sm:h-80 w-full rounded-xl"
              />

              <div className="space-y-3">
                <h2
                  id="activity-modal-title"
                  className="text-2xl sm:text-3xl font-bold text-[#171717]"
                >
                  {activeActivity.title}
                </h2>
                <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-neutral-600">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-[#009B50]" />
                    {formatDateId(activeActivity.date)}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-[#E5242B]" />
                    {activeActivity.location}
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="text-sm font-bold text-[#171717] uppercase tracking-wider">
                  Deskripsi Kegiatan
                </h3>
                <p className="text-sm sm:text-base text-neutral-700 leading-relaxed whitespace-pre-line">
                  {activeActivity.description}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-neutral-50 border border-neutral-200 space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#171717]">
                    <Target className="w-4 h-4 text-[#E5242B]" />
                    <span>Tujuan Kegiatan</span>
                  </div>
                  <p className="text-sm text-neutral-700 leading-relaxed">
                    {activeActivity.objective}
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-neutral-50 border border-neutral-200 space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#171717]">
                    <Sparkles className="w-4 h-4 text-[#009B50]" />
                    <span>Hasil & Dampak</span>
                  </div>
                  <p className="text-sm text-neutral-700 leading-relaxed">
                    {activeActivity.impact}
                  </p>
                </div>
              </div>

              {activeActivity.videoUrl && (
                <div className="space-y-2">
                  <h3 className="text-sm font-bold text-[#171717]">Dokumentasi Video</h3>
                  <video
                    controls
                    src={sanitizeExternalUrl(activeActivity.videoUrl)}
                    className="w-full rounded-xl bg-black max-h-72"
                  />
                </div>
              )}

              {activeActivity.galleryImages.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-sm font-bold text-[#171717]">Dokumentasi Foto</h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {activeActivity.galleryImages.map((img, i) => (
                      <MediaFrame
                        key={i}
                        src={img}
                        alt={`${activeActivity.title} foto ${i + 1}`}
                        className="h-32 rounded-lg border border-neutral-200"
                      />
                    ))}
                  </div>
                </div>
              )}

              <div className="pt-4 border-t border-neutral-200 flex flex-wrap items-center justify-between gap-4">
                <a
                  href={buildWhatsAppUrl(
                    data.profile.whatsappNumber,
                    `Halo Admin KPA Kota Tangerang, saya ingin menanyakan informasi terkait kegiatan "${activeActivity.title}".`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-5 py-2.5 rounded-md bg-[#009B50] hover:bg-[#008243] text-white text-xs font-semibold inline-flex items-center gap-2"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Tanya Admin via WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={() => setActiveActivity(null)}
                  className="px-4 py-2 rounded-md border border-neutral-300 text-xs font-semibold text-neutral-700 hover:bg-neutral-50 cursor-pointer"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
