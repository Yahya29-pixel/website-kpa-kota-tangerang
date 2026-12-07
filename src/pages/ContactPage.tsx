import { useState } from 'react';
import { ExternalLink, Facebook, Instagram, Landmark, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import type { PublicSitePayload } from '../types.ts';
import { buildWhatsAppUrl, sanitizeExternalUrl } from '../lib/format.ts';

interface ContactPageProps {
  data: PublicSitePayload;
}

export function ContactPage({ data }: ContactPageProps) {
  const { profile } = data;
  const [name, setName] = useState('');
  const [topic, setTopic] = useState('Informasi Program & Donasi');
  const [message, setMessage] = useState('');

  const handleWhatsAppSend = () => {
    const composed = `Assalamu'alaikum Admin KPA Kota Tangerang, saya ${
      name || 'Sahabat KPA'
    } ingin menanyakan perihal "${topic}". ${message}`.trim();
    window.open(
      buildWhatsAppUrl(profile.whatsappNumber, composed),
      '_blank',
      'noopener,noreferrer'
    );
  };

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
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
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
                    <p className="font-mono tabular-nums mt-0.5">{profile.whatsappNumber}</p>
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
                  Kirim Pesan Cepat via WhatsApp Admin
                </h2>
                <p className="text-xs text-neutral-600">
                  Isi topik pertanyaan Anda, lalu klik tombol di bawah untuk langsung
                  terhubung dengan Admin KPA Kota Tangerang.
                </p>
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
                  <select
                    id="c-topic"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-neutral-300 rounded-md"
                  >
                    <option value="Informasi Program & Donasi">Informasi Program & Donasi</option>
                    <option value="Kolaborasi Acara / Kajian Masjid">
                      Kolaborasi Acara / Kajian Masjid
                    </option>
                    <option value="Sinergi Wakaf Orbit KPA">Sinergi Wakaf Orbit KPA</option>
                    <option value="Relawan & Duta KPA">Relawan & Duta KPA</option>
                  </select>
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

              <button
                type="button"
                onClick={handleWhatsAppSend}
                className="px-6 py-3 rounded-md bg-[#009B50] hover:bg-[#008243] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Lanjutkan ke WhatsApp Admin</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
