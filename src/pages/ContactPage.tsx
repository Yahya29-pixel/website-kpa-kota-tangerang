import { useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  Facebook,
  Instagram,
  Landmark,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  UserCheck,
} from 'lucide-react';
import type { PublicSitePayload } from '../types.ts';
import { DonationAccountsCard } from '../components/DonationAccountsCard.tsx';
import { ProgramCoordinatorCard } from '../components/ProgramCoordinatorCard.tsx';
import { submitVisitorContact } from '../lib/api.ts';
import { buildWhatsAppUrl, formatBuGreeting, sanitizeExternalUrl } from '../lib/format.ts';

interface ContactPageProps {
  data: PublicSitePayload;
}

export function ContactPage({ data }: ContactPageProps) {
  const { profile, programCoordinators = [] } = data;
  const [name, setName] = useState('');
  const [visitorWa, setVisitorWa] = useState('');
  const [selectedTarget, setSelectedTarget] = useState('admin-utama');
  const [topic, setTopic] = useState('Informasi Program & Donasi');
  const [message, setMessage] = useState('');

  // Buku Tamu state
  const [guestName, setGuestName] = useState('');
  const [guestWa, setGuestWa] = useState('');
  const [guestMsg, setGuestMsg] = useState('');
  const [guestSaving, setGuestSaving] = useState(false);
  const [guestSaved, setGuestSaved] = useState(false);
  const [guestError, setGuestError] = useState('');

  const handleGuestSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setGuestError('');
    setGuestSaving(true);
    try {
      await submitVisitorContact({
        name: guestName.trim() || 'Pengunjung Website',
        whatsapp: guestWa.trim(),
        source: 'Buku Tamu Website',
        message: guestMsg.trim(),
      });
      setGuestSaved(true);
      setGuestName('');
      setGuestWa('');
      setGuestMsg('');
    } catch (err) {
      setGuestError(err instanceof Error ? err.message : 'Gagal menyimpan data kunjungan.');
    } finally {
      setGuestSaving(false);
    }
  };

  const handleQuickWaClick = () => {
    const trimmed = visitorWa.trim();
    if (trimmed && /^[0-9+\-\s()]{8,25}$/.test(trimmed)) {
      void submitVisitorContact({
        name: name.trim() || 'Pengunjung Website',
        whatsapp: trimmed,
        source: 'Kontak Cepat WA',
        message: `${topic}${message.trim() ? ` — ${message.trim()}` : ''}`,
      }).catch(() => undefined);
    }
  };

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
    ? `Assalamu'alaikum ${formatBuGreeting(activeTarget.contactName)} (PJ ${activeTarget.programName}), saya ${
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

              {profile.paymentInfo &&
                ((profile.paymentInfo.accounts && profile.paymentInfo.accounts.length > 0) ||
                  (profile.paymentInfo.bankName && profile.paymentInfo.accountNumber)) && (
                  <DonationAccountsCard paymentInfo={profile.paymentInfo} variant="compact" />
                )}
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
                    <label htmlFor="c-wa" className="block text-xs font-semibold text-[#171717]">
                      No. WhatsApp Anda (Opsional)
                    </label>
                    <input
                      id="c-wa"
                      type="tel"
                      value={visitorWa}
                      onChange={(e) => setVisitorWa(e.target.value)}
                      placeholder="08xxxxxxxxxx"
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-neutral-300 rounded-md font-mono"
                    />
                  </div>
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
                    onClick={handleQuickWaClick}
                    className="px-6 py-3 rounded-md bg-[#009B50] hover:bg-[#008243] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Lanjutkan ke WhatsApp</span>
                  </a>
                </div>
              </div>

              {/* Buku Tamu & Tinggalkan No. WA */}
              <div className="mt-6 p-6 sm:p-7 rounded-2xl border border-neutral-200 bg-white space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <p className="text-[11px] font-semibold tracking-widest uppercase text-[#009B50]">
                      Buku Tamu Pengunjung
                    </p>
                    <h2 className="text-lg font-bold text-[#171717]">
                      Ingin Dihubungi atau Mendapat Info Kegiatan KPA?
                    </h2>
                    <p className="text-xs text-neutral-600">
                      Tinggalkan nomor WhatsApp Anda secara sukarela agar tim KPA Kota Tangerang
                      dapat mengirimkan info kajian, aksi solidaritas, dan laporan penyaluran.
                    </p>
                  </div>
                  <UserCheck className="w-5 h-5 text-[#009B50] shrink-0" />
                </div>

                {guestSaved ? (
                  <div className="p-4 rounded-xl bg-[#009B50]/10 border border-[#009B50]/30 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#006b37]">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>Terima kasih! Nomor WhatsApp Anda telah tercatat dengan aman.</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setGuestSaved(false)}
                      className="text-xs font-semibold text-[#171717] underline cursor-pointer"
                    >
                      Isi lagi
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleGuestSubmit} className="space-y-3">
                    {guestError && (
                      <p className="text-xs text-[#b91c22] bg-[#E5242B]/10 border border-[#E5242B]/25 rounded-md px-3 py-2">
                        {guestError}
                      </p>
                    )}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        required
                        minLength={2}
                        maxLength={120}
                        value={guestName}
                        onChange={(e) => setGuestName(e.target.value)}
                        placeholder="Nama lengkap *"
                        className="px-3.5 py-2.5 text-sm border border-neutral-300 rounded-md"
                      />
                      <input
                        type="tel"
                        required
                        value={guestWa}
                        onChange={(e) => setGuestWa(e.target.value)}
                        placeholder="Nomor WhatsApp * (08xxx)"
                        className="px-3.5 py-2.5 text-sm border border-neutral-300 rounded-md font-mono"
                      />
                    </div>
                    <div className="flex flex-col sm:flex-row gap-3">
                      <input
                        type="text"
                        maxLength={400}
                        value={guestMsg}
                        onChange={(e) => setGuestMsg(e.target.value)}
                        placeholder="Keperluan / info yang diminati (opsional)"
                        className="flex-1 px-3.5 py-2.5 text-sm border border-neutral-300 rounded-md"
                      />
                      <button
                        type="submit"
                        disabled={guestSaving}
                        className="px-5 py-2.5 rounded-md bg-[#171717] hover:bg-neutral-800 disabled:opacity-60 text-white text-xs font-bold whitespace-nowrap cursor-pointer"
                      >
                        {guestSaving ? 'Menyimpan...' : 'Simpan No. WA'}
                      </button>
                    </div>
                  </form>
                )}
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
                  <ProgramCoordinatorCard
                    key={pj.id}
                    item={pj}
                    index={idx}
                    messageMode="contact"
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
