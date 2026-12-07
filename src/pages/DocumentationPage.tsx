import { useMemo, useState } from 'react';
import { Download, Eye, FileText, Film, Image as ImageIcon, Lock, X } from 'lucide-react';
import type { DocumentCategory, DocumentItem, PublicSitePayload } from '../types.ts';
import { MediaFrame } from '../components/MediaFrame.tsx';
import { formatDateId, sanitizeExternalUrl } from '../lib/format.ts';

interface DocumentationPageProps {
  data: PublicSitePayload;
  onNavigate: (path: string) => void;
}

const DOC_CATEGORIES: DocumentCategory[] = [
  'Galeri Foto',
  'Galeri Video',
  'Materi PDF',
  'Laporan Pertanggungjawaban',
];

export function DocumentationPage({ data, onNavigate }: DocumentationPageProps) {
  const [selectedCat, setSelectedCat] = useState<string>('Semua');
  const [selectedYear, setSelectedYear] = useState<string>('Semua');
  const [previewDoc, setPreviewDoc] = useState<DocumentItem | null>(null);

  const years = useMemo(() => {
    const uniq = Array.from(new Set(data.documents.map((d) => String(d.year)))).sort(
      (a, b) => Number(b) - Number(a)
    );
    return ['Semua', ...uniq];
  }, [data.documents]);

  const filtered = useMemo(() => {
    return data.documents.filter((doc) => {
      const catOk = selectedCat === 'Semua' || doc.category === selectedCat;
      const yrOk = selectedYear === 'Semua' || String(doc.year) === selectedYear;
      return catOk && yrOk;
    });
  }, [data.documents, selectedCat, selectedYear]);

  return (
    <div className="bg-white min-h-screen">
      <section className="bg-[#171717] text-white py-14 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <p className="text-xs font-semibold tracking-widest uppercase text-[#F9C928]">
            Arsip & Transparansi Publik
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Pusat Dokumentasi Digital KPA
          </h1>
          <p className="text-sm sm:text-base text-neutral-300 max-w-2xl">
            Akses galeri foto kegiatan, video dokumentasi, materi edukasi Al-Aqsha, serta
            Laporan Pertanggungjawaban (LPJ) KPA Kota Tangerang.
          </p>
        </div>
      </section>

      {/* Filter Bar */}
      <section className="border-b border-neutral-200 bg-neutral-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedCat('Semua')}
              className={`px-3.5 py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                selectedCat === 'Semua'
                  ? 'bg-[#171717] text-white'
                  : 'bg-white border border-neutral-200 text-neutral-700 hover:border-neutral-400'
              }`}
            >
              Semua Kategori
            </button>
            {DOC_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCat(cat)}
                className={`px-3.5 py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                  selectedCat === cat
                    ? 'bg-[#171717] text-white'
                    : 'bg-white border border-neutral-200 text-neutral-700 hover:border-neutral-400'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <label htmlFor="doc-year-select" className="text-xs font-semibold text-neutral-600">
              Tahun:
            </label>
            <select
              id="doc-year-select"
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="px-3 py-2 text-xs font-medium bg-white border border-neutral-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#171717]"
            >
              {years.map((yr) => (
                <option key={yr} value={yr}>
                  {yr === 'Semua' ? 'Semua Tahun' : yr}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Documents Grid */}
      <section className="py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          {filtered.length === 0 ? (
            <div className="p-12 rounded-xl border border-neutral-200 text-center space-y-2">
              <p className="text-sm font-semibold text-[#171717]">
                Tidak ada dokumentasi publik untuk filter yang dipilih.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((doc) => {
                const isPdf =
                  doc.category === 'Materi PDF' ||
                  doc.category === 'Laporan Pertanggungjawaban';
                const isVideo = doc.category === 'Galeri Video';
                const safeHref = sanitizeExternalUrl(doc.fileUrl);

                return (
                  <article
                    key={doc.id}
                    className="rounded-xl border border-neutral-200 bg-white overflow-hidden flex flex-col justify-between"
                  >
                    <div>
                      <div className="relative">
                        <MediaFrame
                          src={doc.thumbnailUrl || (isPdf ? '' : doc.fileUrl)}
                          alt={doc.title}
                          fallbackTitle={doc.category}
                          className="h-48 w-full"
                        />
                        <div className="p-5 space-y-2">
                          <div className="flex items-center gap-2 text-xs text-neutral-500">
                            {isPdf ? (
                              <FileText className="w-3.5 h-3.5 text-[#E5242B]" />
                            ) : isVideo ? (
                              <Film className="w-3.5 h-3.5 text-[#009B50]" />
                            ) : (
                              <ImageIcon className="w-3.5 h-3.5 text-[#171717]" />
                            )}
                            <span className="font-semibold text-[#171717]">{doc.category}</span>
                            <span aria-hidden="true">·</span>
                            <span>{doc.subCategory}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono">{doc.year}</span>
                          </div>
                          <h2 className="text-base font-bold text-[#171717] leading-snug">
                            {doc.title}
                          </h2>
                          <p className="text-xs text-neutral-600 leading-relaxed line-clamp-2">
                            {doc.description}
                          </p>
                          <p className="text-[11px] text-neutral-400">
                            Diunggah {formatDateId(doc.uploadedAt)}
                            {doc.isDummy ? ' · Contoh Preview' : ''}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="px-5 pb-5 flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => setPreviewDoc(doc)}
                        className="flex-1 py-2 px-3 rounded-md bg-[#171717] hover:bg-neutral-800 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>{isPdf ? 'Baca PDF' : isVideo ? 'Putar Video' : 'Pratinjau'}</span>
                      </button>

                      {doc.allowDownload && safeHref !== '#' && (
                        <a
                          href={safeHref}
                          download
                          target="_blank"
                          rel="noopener noreferrer"
                          className="py-2 px-3 rounded-md border border-neutral-300 hover:border-[#171717] text-xs font-semibold text-[#171717] inline-flex items-center gap-1.5"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Unduh</span>
                        </a>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* Internal documents notice */}
          <div className="p-6 rounded-xl bg-neutral-50 border border-neutral-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <Lock className="w-5 h-5 text-[#171717] shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-[#171717]">
                  Akses Dokumen Internal Organisasi
                </h3>
                <p className="text-xs text-neutral-600 leading-relaxed">
                  Notulensi rapat internal dan dokumen administratif sensitif tidak
                  dipublikasikan kepada umum dan hanya tersedia bagi pengurus terotorisasi.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/admin')}
              className="px-4 py-2 rounded-md border border-neutral-300 bg-white hover:border-[#171717] text-xs font-semibold text-[#171717] cursor-pointer whitespace-nowrap shrink-0"
            >
              Login Admin
            </button>
          </div>
        </div>
      </section>

      {/* Preview Modal (Lightbox / Video / PDF Viewer) */}
      {previewDoc && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden border border-neutral-200 shadow-2xl">
            <div className="px-6 py-4 border-b border-neutral-200 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="text-xs text-[#009B50] font-semibold">
                  {previewDoc.category} · {previewDoc.year}
                </p>
                <h2 className="text-base font-bold text-[#171717] truncate">
                  {previewDoc.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setPreviewDoc(null)}
                aria-label="Tutup pratinjau"
                className="p-1.5 rounded-md hover:bg-neutral-100 text-neutral-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 sm:p-6 overflow-y-auto flex-1 bg-neutral-100 flex items-center justify-center">
              {previewDoc.category === 'Galeri Foto' && (
                <MediaFrame
                  src={previewDoc.fileUrl}
                  alt={previewDoc.title}
                  className="max-h-[65vh] w-full rounded-lg"
                  imgClassName="max-h-[65vh] w-full object-contain mx-auto"
                />
              )}
              {previewDoc.category === 'Galeri Video' && (
                <video
                  controls
                  autoPlay
                  src={sanitizeExternalUrl(previewDoc.fileUrl)}
                  className="w-full max-h-[65vh] rounded-lg bg-black"
                />
              )}
              {(previewDoc.category === 'Materi PDF' ||
                previewDoc.category === 'Laporan Pertanggungjawaban') && (
                <iframe
                  title={previewDoc.title}
                  src={sanitizeExternalUrl(previewDoc.fileUrl)}
                  className="w-full h-[65vh] rounded-lg bg-white border border-neutral-200"
                />
              )}
            </div>

            <div className="px-6 py-4 border-t border-neutral-200 bg-white flex flex-wrap items-center justify-between gap-4">
              <p className="text-xs text-neutral-600 max-w-xl">{previewDoc.description}</p>
              {previewDoc.allowDownload && (
                <a
                  href={sanitizeExternalUrl(previewDoc.fileUrl)}
                  download
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 rounded-md bg-[#F9C928] hover:bg-[#e5b61f] text-[#171717] text-xs font-bold inline-flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Unduh Dokumen</span>
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
