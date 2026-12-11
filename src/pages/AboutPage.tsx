import { Award as AwardIcon, CheckCircle2, MessageCircle, ShieldCheck } from 'lucide-react';
import type { OrgMember, PublicSitePayload } from '../types.ts';
import { MediaFrame } from '../components/MediaFrame.tsx';
import { buildWhatsAppUrl } from '../lib/format.ts';

interface AboutPageProps {
  data: PublicSitePayload;
  onNavigate: (path: string) => void;
}

export function AboutPage({ data, onNavigate }: AboutPageProps) {
  const { profile, orgMembers, programCoordinators = [], awards } = data;

  const topLeaders = orgMembers.filter((m) => !m.parentId);
  const getChildren = (parentId: string): OrgMember[] =>
    orgMembers.filter((m) => m.parentId === parentId);

  return (
    <div className="bg-white">
      {/* Header Banner */}
      <section className="bg-[#171717] text-white py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
          <p className="text-xs font-semibold tracking-widest uppercase text-[#F9C928]">
            Profil, Visi, Misi & Struktur Organisasi
          </p>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight max-w-4xl leading-tight">
            {profile.name}
          </h1>
          <div className="pt-4 border-t border-neutral-800 max-w-3xl">
            <p className="text-xs uppercase tracking-widest text-neutral-400 mb-2">
              Misi Resmi KPA
            </p>
            <p className="text-xl sm:text-2xl font-bold text-[#F9C928]">
              “{profile.vision}”
            </p>
          </div>
        </div>
      </section>

      {/* Sejarah & Profil Organisasi */}
      <section className="py-16 border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7 space-y-5">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#171717]">
              Sejarah & Jati Diri KPA Kota Tangerang
            </h2>
            <p className="text-base text-neutral-700 leading-relaxed">
              {profile.aboutSummary}
            </p>
            <div className="p-6 rounded-xl bg-neutral-50 border border-neutral-200 space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                Catatan Sejarah Organisasi
              </p>
              <p className="text-sm sm:text-base text-neutral-700 leading-relaxed whitespace-pre-line">
                {profile.history}
              </p>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-6">
            <div className="p-6 rounded-xl border border-neutral-200 space-y-4">
              <h3 className="text-lg font-bold text-[#171717]">Tujuan Organisasi</h3>
              <ul className="space-y-3">
                {profile.objectives.map((obj, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-sm text-neutral-700">
                    <CheckCircle2 className="w-4 h-4 text-[#009B50] shrink-0 mt-0.5" />
                    <span>{obj}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-6 rounded-xl bg-neutral-50 border border-neutral-200 space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                Sekretariat Resmi
              </p>
              <p className="text-sm font-medium text-[#171717] leading-relaxed">
                {profile.secretariatAddress}
              </p>
              <p className="text-xs text-neutral-500 pt-1">
                WhatsApp: {profile.whatsappNumber} · Email: {profile.email}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Misi & Nilai Organisasi */}
      <section className="py-16 bg-neutral-50 border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-4">
              <p className="text-xs font-semibold tracking-widest uppercase text-[#009B50]">
                Misi Strategis
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#171717] mt-1">
                Misi KPA Kota Tangerang
              </h2>
            </div>
            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {profile.mission.map((m, idx) => (
                <div
                  key={idx}
                  className="p-5 rounded-xl bg-white border border-neutral-200 space-y-2"
                >
                  <span className="font-mono text-xs font-semibold text-[#E5242B]">
                    0{idx + 1}
                  </span>
                  <p className="text-sm text-neutral-700 leading-relaxed">{m}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-10 border-t border-neutral-200">
            <div className="mb-8">
              <p className="text-xs font-semibold tracking-widest uppercase text-[#E5242B]">
                Nilai-Nilai Utama
              </p>
              <h2 className="text-2xl font-bold text-[#171717] mt-1">
                Prinsip Kerja Pengurus & Relawan
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {profile.values.map((val, idx) => (
                <div
                  key={idx}
                  className="p-6 rounded-xl bg-white border border-neutral-200 space-y-2"
                >
                  <ShieldCheck className="w-5 h-5 text-[#009B50]" />
                  <h3 className="text-base font-bold text-[#171717]">{val.title}</h3>
                  <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
                    {val.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Struktur Kepengurusan (Modern Organizational Chart) */}
      <section className="py-16 border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold tracking-widest uppercase text-[#009B50]">
                Struktur Kepengurusan
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#171717] mt-1">
                BPH & Divisi Pengurus KPA Kota Tangerang
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/bergabung')}
              className="px-4 py-2 rounded-md bg-[#F9C928] hover:bg-[#e5b61f] text-[#171717] text-xs font-bold cursor-pointer whitespace-nowrap w-fit"
            >
              Bergabung Menjadi Penggerak
            </button>
          </div>

          {/* Interactive Modern Org Chart Tree */}
          <div className="p-6 sm:p-10 rounded-2xl bg-neutral-50 border border-neutral-200 space-y-8">
            {topLeaders.map((leader) => {
              const directReports = getChildren(leader.id);
              return (
                <div key={leader.id} className="flex flex-col items-center">
                  {/* Top Node */}
                  <div className="w-full max-w-md bg-white rounded-xl border border-[#171717] p-5 shadow-sm text-center">
                    <div className="min-w-0 space-y-1">
                      <p className="text-xs font-semibold text-[#009B50]">{leader.division}</p>
                      <h3 className="text-base font-bold text-[#171717]">
                        {leader.name}
                      </h3>
                      <p className="text-xs text-neutral-600">{leader.roleTitle}</p>
                    </div>
                  </div>

                  {directReports.length > 0 && (
                    <>
                      <div className="w-px h-8 bg-neutral-300" aria-hidden="true" />
                      <div className="w-full border-t border-neutral-300 pt-8">
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                          {directReports.map((node) => {
                            const subUnits = getChildren(node.id);
                            return (
                              <div key={node.id} className="space-y-4">
                                <div className="bg-white rounded-xl border border-neutral-200 p-5 space-y-2.5">
                                  <div className="flex items-center justify-between text-xs text-neutral-500">
                                    <span className="font-semibold text-[#171717]">
                                      {node.division}
                                    </span>
                                    {node.isDummy && <span>Preview</span>}
                                  </div>
                                  <h4 className="text-sm font-bold text-[#171717]">
                                    {node.name}
                                  </h4>
                                  <p className="text-xs font-medium text-[#009B50]">
                                    {node.roleTitle}
                                  </p>
                                  <p className="text-xs text-neutral-600 leading-relaxed">
                                    {node.bio}
                                  </p>
                                </div>

                                {subUnits.map((sub) => (
                                  <div
                                    key={sub.id}
                                    className="ml-4 pl-3.5 border-l border-neutral-300"
                                  >
                                    <div className="bg-white rounded-xl border border-neutral-200 p-4 space-y-1.5">
                                      <p className="text-[11px] font-semibold text-neutral-500">
                                        {sub.roleTitle}
                                        {sub.isDummy ? ' · Preview' : ''}
                                      </p>
                                      <h5 className="text-sm font-bold text-[#171717]">
                                        {sub.name}
                                      </h5>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Penanggung Jawab (PJ) Program KPA & Kontak WhatsApp */}
      {programCoordinators.length > 0 && (
        <section className="py-16 bg-neutral-50 border-b border-neutral-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold tracking-widest uppercase text-[#E5242B]">
                  Narahubung Program Resmi
                </p>
                <h2 className="text-2xl sm:text-3xl font-bold text-[#171717] mt-1">
                  Program KPA Kota Tangerang
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('/kontak')}
                className="px-4 py-2 rounded-md border border-neutral-300 bg-white hover:border-[#171717] text-[#171717] text-xs font-semibold cursor-pointer whitespace-nowrap w-fit"
              >
                Buka Pusat Kontak & Formulir WA
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {programCoordinators.map((item, idx) => (
                <article
                  key={item.id}
                  className="bg-white rounded-xl border border-neutral-200 p-6 flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs text-neutral-500">
                      <span className="font-mono font-semibold text-[#E5242B]">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="font-medium text-[#009B50]">{item.categoryTag}</span>
                    </div>
                    <h3 className="text-lg font-bold text-[#171717]">{item.programName}</h3>
                    {item.description && (
                      <p className="text-xs text-neutral-600 leading-relaxed">
                        {item.description}
                      </p>
                    )}
                    {item.id === 'pj-1' && (
                      <figure className="pt-2 space-y-1.5">
                        <MediaFrame
                          src="/assets/aistudio/Cover_program_DYP_2_98dbc711.jpg"
                          alt="Program DYP (Dekap Yatim Palestina)"
                          className="w-full aspect-video rounded-lg border border-neutral-200"
                          imgClassName="w-full h-full object-cover object-center"
                        />
                      </figure>
                    )}
                    {item.id === 'pj-3' && (
                      <figure className="pt-2 space-y-1.5">
                        <MediaFrame
                          src="/assets/aistudio/Penyaluran_Bagi-Bagi_Qurban_2024_di_Lebanon_4bd184c6.jpg"
                          alt="Penyaluran Bagi-Bagi Qurban di Lebanon 2024"
                          className="w-full aspect-square rounded-lg border border-neutral-200"
                          imgClassName="w-full h-full object-cover object-top"
                        />
                        <figcaption className="text-[11px] text-neutral-500 leading-snug">
                          Penyaluran Bagi-Bagi Qurban di Lebanon 2024
                        </figcaption>
                      </figure>
                    )}
                    {item.id === 'pj-12' && (
                      <figure className="pt-2 space-y-1.5">
                        <MediaFrame
                          src="/assets/aistudio/Workshop_Jurnalistik_KPA_2e515de9.jpg"
                          alt="Workshop Jurnalistik KPA"
                          className="w-full aspect-[2/1] rounded-lg border border-neutral-200"
                          imgClassName="w-full h-full object-cover object-center"
                        />
                        <figcaption className="text-[11px] text-neutral-500 leading-snug">
                          Workshop Jurnalistik KPA
                        </figcaption>
                      </figure>
                    )}
                  </div>

                  <div className="pt-3 border-t border-neutral-100 space-y-2">
                    {item.contacts.map((c) => (
                      <div
                        key={`${item.id}-${c.name}`}
                        className="flex items-center justify-between gap-3 text-xs"
                      >
                        <p className="font-semibold text-[#171717] truncate min-w-0">{c.name}</p>
                        {c.whatsapp && (
                          <a
                            href={buildWhatsAppUrl(
                              c.whatsapp,
                              `Assalamu'alaikum ${c.name}, saya ingin mengetahui informasi program "${item.programName}" KPA Kota Tangerang.`
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3 py-1.5 rounded-md bg-[#009B50] hover:bg-[#008243] text-white font-semibold inline-flex items-center gap-1.5 shrink-0 transition-colors"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                            <span>Chat WA</span>
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Penghargaan & Pencapaian */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div>
            <p className="text-xs font-semibold tracking-widest uppercase text-[#E5242B]">
              Penghargaan & Pencapaian
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#171717] mt-1">
              Apresiasi atas Gerakan Kemanusiaan
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {awards.map((award) => (
              <div
                key={award.id}
                className="rounded-xl border border-neutral-200 overflow-hidden flex flex-col sm:flex-row bg-neutral-50/40"
              >
                <MediaFrame
                  src={award.imageUrl}
                  alt={award.title}
                  className="sm:w-44 h-44 sm:h-auto shrink-0"
                />
                <div className="p-6 space-y-2">
                  <div className="flex items-center gap-2 text-xs text-neutral-500">
                    <AwardIcon className="w-3.5 h-3.5 text-[#F9C928]" />
                    <span>{award.issuer}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono">{award.year}</span>
                    {award.isDummy && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>Preview</span>
                      </>
                    )}
                  </div>
                  <h3 className="text-base font-bold text-[#171717]">{award.title}</h3>
                  <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
                    {award.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
