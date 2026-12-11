import { useState } from 'react';
import { ExternalLink, Facebook, Instagram, Landmark, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import type { PublicSitePayload } from '../types.ts';
import { buildWhatsAppUrl, sanitizeExternalUrl } from '../lib/format.ts';

interface ContactPageProps {
  data: PublicSitePayload;
}

export function ContactPage({ data }: ContactPageProps) {
  const { profile, programCoordinators = [] } = data;
  const [name, setName] = useState('');
  const [selectedTarget, setSelectedTarget] = useState('admin-utama');
  const [topic, setTopic] = useState('Informasi Program & Donasi');
  const [message, setMessage] = useState('');

  const pjOptions = programCoordinators.flatMap((pj) =>
    pj.contacts
      .filter((c) => Boolean(c.whatsapp))
      .map((c, idx) => ({
        key: `${pj.id}::${idx}`,
        programName: pj.programName,
        contactName: c.name,
        whatsapp: c.whatsapp,
        label: `${pj.programName} — ${c.name}`,
      }))
  );

  const activeTarget = pjOptions.find((opt) => opt.key === selectedTarget);
  const targetPhone = activeTarget ? activeTarget.whatsapp : profile.whatsappNumber;
  const targetGreeting = activeTarget
    ? `Assalamu'alaikum ${activeTarget.contactName} (PJ ${activeTarget.programName}), saya ${
        name || 'Sahabat KPA'
      } ingin menanyakan perihal "${topic}". ${message}`.trim()
    : `Assalamu'alaikum Admin KPA Kota Tangerang, saya ${
        name || 'Sahabat KPA'
      } ingin menanyakan perihal "${topic}". ${message}`.trim();
  const composedWaUrl = buildWhatsAppUrl(targetPhone, targetGreeting);

  return (
    <div className="bg-white min-h-screen">
      <section className="bg-[#171717] text-white py-14 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <p className="text-xs font-semibold tracking-widest uppercase text-[#F9C928]">
            Sekretariat & Layanan Publik
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Hubungi KPA Kota Tangerang
          </h1>
          <p className="text-sm sm:text-base text-neutral-300 max-w-2xl">
            Kami terbuka untuk silaturahmi, konsultasi donasi, kolaborasi acara edukasi,
            dan kemitraan lembaga.
          </p>
        </div>
      </section>

      <section className="py-14 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-5 space-y-6">
              <div className="p-6 rounded-2xl border border-neutral-200 space-y-5">
                <h2 className="text-lg font-bold text-[#171717]">Kanal Resmi Organisasi</h2>

                <div className="space-y-4 text-sm text-neutral-700">
                  <div className="flex items-start gap-3">
                    <MapPin className="w-5 h-5 text-[#E5242B] shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-[#171717]">Alamat Sekretariat</p>
                      <p className="leading-relaxed mt-0.5">{profile.secretariatAddress}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Phone className="w-5 h-5 text-[#009B50] shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-[#171717]">WhatsApp Resmi</p>
                      <a
                        href={buildWhatsAppUrl(
                          profile.whatsappNumber,
                          'Assalamu\'alaikum Admin KPA Kota Tangerang, saya ingin menghubungi sekretariat.'
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-mono tabular-nums mt-0.5 inline-block text-[#009B50] hover:underline"
                      >
                        {profile.whatsappNumber}
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Mail className="w-5 h-5 text-[#171717] shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-[#171717]">Email Sekretariat</p>
                      <p className="mt-0.5">{profile.email}</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Instagram className="w-5 h-5 text-[#E5242B] shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-[#171717]">Instagram Resmi</p>
                      <a
                        href={sanitizeExternalUrl(profile.instagramUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[#009B50] hover:underline mt-0.5"
                      >
                        <span>@kpakotatangerang</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Facebook className="w-5 h-5 text-[#171717] shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-[#171717]">Facebook Fanpage Resmi</p>
                      <a
                        href={sanitizeExternalUrl(profile.facebookUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[#009B50] hover:underline mt-0.5"
                      >
                        <span>KPA Kota Tangerang</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Landmark className="w-5 h-5 text-[#F9C928] shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-[#171717]">Website Wakaf Orbit</p>
                      <a
                        href={sanitizeExternalUrl(profile.wakafOrbitUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[#009B50] hover:underline mt-0.5"
                      >
                        <span>wakaforbit.org</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="p-6 sm:p-8 rounded-2xl border border-neutral-200 bg-neutral-50 space-y-5">
                <div className="space-y-1">
                  <h2 className="text-xl font-bold text-[#171717]">
                    Kirim Pesan Cepat via WhatsApp PJ / Admin
                  </h2>
                  <p className="text-xs text-neutral-600">
                    Pilih PJ Program atau Admin yang ingin dihubungi, lalu klik tombol di bawah
                    untuk langsung terhubung ke nomor WhatsApp terkait.
                  </p>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="c-target" className="block text-xs font-semibold text-[#171717]">
                    Tujuan Kontak (PJ Program / Admin)
                  </label>
                  <select
                    id="c-target"
                    value={selectedTarget}
                    onChange={(e) => {
                      const val = e.target.value;
                      setSelectedTarget(val);
                      const found = pjOptions.find((o) => o.key === val);
                      if (found) {
                        setTopic(found.programName);
                      }
                    }}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-neutral-300 rounded-md"
                  >
                    <option value="admin-utama">
                      Admin Sekretariat KPA
                    </option>
                    {pjOptions.map((opt) => (
                      <option key={opt.key} value={opt.key}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label htmlFor="c-name" className="block text-xs font-semibold text-[#171717]">
                      Nama Anda
                    </label>
                    <input
                      id="c-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Nama lengkap"
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-neutral-300 rounded-md"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="c-topic" className="block text-xs font-semibold text-[#171717]">
                      Topik
                    </label>
                    <input
                      id="c-topic"
                      type="text"
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                      placeholder="Topik pesan Anda"
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-neutral-300 rounded-md"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="c-msg" className="block text-xs font-semibold text-[#171717]">
                    Pesan Tambahan
                  </label>
                  <textarea
                    id="c-msg"
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tuliskan pesan atau rencana kolaborasi Anda..."
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-neutral-300 rounded-md"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <p className="text-xs text-neutral-600">
                    Tujuan WA:{' '}
                    <span className="font-semibold text-[#171717]">
                      {activeTarget
                        ? `${activeTarget.contactName} (PJ ${activeTarget.programName})`
                        : 'Admin Sekretariat KPA'}
                    </span>
                  </p>
                  <a
                    href={composedWaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-6 py-3 rounded-md bg-[#009B50] hover:bg-[#008243] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Lanjutkan ke WhatsApp</span>
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Direktori PJ Program KPA */}
          {programCoordinators.length > 0 && (
            <div className="pt-10 border-t border-neutral-200 space-y-6">
              <div className="space-y-1.5">
                <p className="text-xs font-semibold tracking-widest uppercase text-[#E5242B]">
                  Kontak Langsung Program
                </p>
                <h2 className="text-2xl sm:text-3xl font-bold text-[#171717]">
                  Direktori WhatsApp PJ Program KPA
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {programCoordinators.map((pj, idx) => (
                  <article
                    key={pj.id}
                    className="rounded-xl border border-neutral-200 bg-neutral-50/50 p-5 flex flex-col justify-between space-y-4"
                  >
                    <div className="space-y-1">
                      <p className="text-xs font-mono font-semibold text-[#009B50]">
                        {String(idx + 1).padStart(2, '0')} · {pj.categoryTag}
                      </p>
                      <h3 className="text-base font-bold text-[#171717]">{pj.programName}</h3>
                    </div>

                    <div className="space-y-2 pt-2 border-t border-neutral-200">
                      {pj.contacts.map((c) => (
                        <div
                          key={`${pj.id}-${c.name}`}
                          className="flex items-center justify-between gap-2 text-xs bg-white p-2.5 rounded-lg border border-neutral-200"
                        >
                          <p className="font-semibold text-[#171717] truncate min-w-0">{c.name}</p>
                          {c.whatsapp && (
                            <a
                              href={buildWhatsAppUrl(
                                c.whatsapp,
                                `Assalamu'alaikum ${c.name}, saya ingin menghubungi PJ ${pj.programName} KPA Kota Tangerang.`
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
          )}
        </div>
      </section>
    </div>
  );
}
