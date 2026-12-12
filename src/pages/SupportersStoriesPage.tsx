import { Award as AwardIcon, Lock, Quote, ShieldCheck } from 'lucide-react';
import type { PublicSitePayload } from '../types.ts';
import { MediaFrame } from '../components/MediaFrame.tsx';
import { formatDateId } from '../lib/format.ts';

interface SupportersStoriesPageProps {
  data: PublicSitePayload;
  onNavigate: (path: string) => void;
}

export function SupportersStoriesPage({ data, onNavigate }: SupportersStoriesPageProps) {
  const { successStories, awards, publicSupporters } = data;

  return (
    <div className="bg-white min-h-screen">
      {/* Header */}
      <section className="bg-[#171717] text-white py-14 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <p className="text-xs font-semibold tracking-widest uppercase text-[#F9C928]">
            Dampak Nyata & Jejaring Kebaikan
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Mitra, Donatur, Success Story & Penghargaan
          </h1>
          <p className="text-sm sm:text-base text-neutral-300 max-w-2xl">
            Apresiasi kepada para mitra dan donatur yang mempercayakan amanah kebaikan
            bersama KPA Kota Tangerang, disertai kisah dampak program di lapangan.
          </p>
        </div>
      </section>

      {/* Success Stories */}
      {successStories.length > 0 && (
        <section className="py-16 border-b border-neutral-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            <div>
              <p className="text-xs font-semibold tracking-widest uppercase text-[#009B50]">
                Kisah Keberhasilan & Dampak Sosial
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#171717] mt-1">
                Jejak Manfaat Program KPA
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
                      alt={story.title}
                      className="h-72 lg:h-full min-h-[280px] w-full"
                    />
                  </div>
                  <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-between space-y-5">
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-500">
                        <span className="font-semibold text-[#009B50]">{story.programName}</span>
                        <span aria-hidden="true">·</span>
                        <span>{formatDateId(story.date)}</span>
                        {story.isDummy && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>Contoh Preview</span>
                          </>
                        )}
                      </div>
                      <h3 className="text-2xl font-bold text-[#171717] leading-snug">
                        {story.title}
                      </h3>
                      <p className="text-xs font-mono font-semibold text-[#171717]">
                        Capaian: {story.impactMetric}
                      </p>
                      <p className="text-sm sm:text-base text-neutral-600 leading-relaxed">
                        {story.narrative}
                      </p>
                    </div>

                    <blockquote className="pt-4 border-t border-neutral-200 space-y-1.5">
                      <div className="flex items-start gap-2.5">
                        <Quote className="w-4 h-4 text-[#F9C928] shrink-0 mt-1" />
                        <p className="font-serif italic text-base text-[#171717]">
                          “{story.beneficiaryQuote}”
                        </p>
                      </div>
                      <footer className="text-xs text-neutral-500 pl-6">
                        {story.beneficiaryName} — {story.beneficiaryRole}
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
      <section className="py-16 bg-neutral-50 border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div>
            <p className="text-xs font-semibold tracking-widest uppercase text-[#E5242B]">
              Penghargaan & Apresiasi Mitra
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#171717] mt-1">
              Rekam Pencapaian Organisasi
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
                  alt={award.title}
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
                  <h3 className="text-base font-bold text-[#171717]">{award.title}</h3>
                  {award.description && award.description !== award.title && (
                    <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
                      {award.description}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Public Consented Donors & Partners Directory + Privacy Protection */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold tracking-widest uppercase text-[#009B50]">
                Jejaring Kebaikan Publik
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#171717] mt-1">
                Mitra & Donatur yang Menyetujui Publikasi
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/bergabung')}
              className="px-5 py-2.5 rounded-md bg-[#F9C928] hover:bg-[#e5b61f] text-[#171717] text-xs font-bold cursor-pointer w-fit"
            >
              Ajukan Kemitraan / Kolaborasi
            </button>
          </div>

          <div className="p-5 rounded-xl bg-neutral-50 border border-neutral-200 flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-[#009B50] shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm text-neutral-700 leading-relaxed">
              <strong>Jaminan Privasi Data Donatur:</strong> Nomor telepon, alamat email, dan
              catatan kontribusi pribadi bersifat privat dan hanya dapat diakses oleh Admin
              berwenang. Halaman ini hanya menampilkan nama donatur/mitra yang telah
              memberikan persetujuan publikasi.
            </div>
          </div>

          {publicSupporters.length === 0 ? (
            <p className="text-sm text-neutral-500">
              Belum ada data mitra/donatur dengan persetujuan publikasi.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {publicSupporters.map((sup) => (
                <div
                  key={sup.id}
                  className="p-5 rounded-xl border border-neutral-200 bg-white space-y-2"
                >
                  <p className="text-xs font-semibold text-[#009B50]">
                    {sup.entityType}
                    {sup.isDummy ? ' · Preview' : ''}
                  </p>
                  <h3 className="text-base font-bold text-[#171717]">{sup.name}</h3>
                  <p className="text-xs text-neutral-600">
                    Mendukung: {sup.programSupported}
                  </p>
                  <p className="text-[11px] text-neutral-400">
                    Bergabung sejak {formatDateId(sup.joinedDate)}
                  </p>
                </div>
              ))}
            </div>
          )}

          <div className="pt-4 flex items-center justify-between border-t border-neutral-200 text-xs text-neutral-500">
            <span className="inline-flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5" />
              Database lengkap Donatur & Mitra dikelola di Dashboard Admin.
            </span>
            <button
              type="button"
              onClick={() => onNavigate('/admin')}
              className="font-semibold text-[#171717] hover:underline cursor-pointer"
            >
              Masuk Dashboard Admin →
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
