import { useState, type FormEvent } from 'react';
import { CheckCircle2, Handshake, MessageCircle, Shield, Users } from 'lucide-react';
import type { PublicSitePayload, VolunteerContributionType } from '../types.ts';
import { submitVolunteerApplication } from '../lib/api.ts';
import { buildWhatsAppUrl } from '../lib/format.ts';

const SECRETARY_NAME = 'Mutia';
const SECRETARY_WHATSAPP = '+62 838-7060-1869';

interface VolunteerJoinPageProps {
  data: PublicSitePayload;
}

const CONTRIBUTION_ROLES: {
  type: VolunteerContributionType;
  description: string;
}[] = [
  {
    type: 'Relawan Kegiatan',
    description:
      'Mendukung persiapan teknis, logistik, dan pelaksanaan agenda kemanusiaan di lapangan.',
  },
  {
    type: 'Duta KPA',
    description:
      'Menjadi penyampai pesan kecintaan Al-Aqsha di lingkungan sekolah, kampus, majelis, atau kantor.',
  },
  {
    type: 'Penggerak Komunitas',
    description:
      'Menginisiasi kegiatan edukasi dan aksi solidaritas bersama komunitas di wilayah masing-masing.',
  },
  {
    type: 'Kolaborator Program',
    description:
      'Berkontribusi melalui keahlian media, desain, penulisan, IT, atau manajemen acara.',
  },
  {
    type: 'Mitra Organisasi',
    description:
      'Menjalin sinergi kelembagaan antara DKM masjid, sekolah, komunitas, atau lembaga sosial dengan KPA.',
  },
];

export function VolunteerJoinPage({ data: _data }: VolunteerJoinPageProps) {
  const [fullName, setFullName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [domicile, setDomicile] = useState('');
  const [contributionType, setContributionType] =
    useState<VolunteerContributionType>('Relawan Kegiatan');
  const [reason, setReason] = useState('');
  const [orgExperience, setOrgExperience] = useState('');
  const [privacyConsent, setPrivacyConsent] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedResult, setSubmittedResult] = useState<{
    id: string;
    fullName: string;
    whatsapp: string;
    email: string;
    domicile: string;
    contributionType: string;
    reason: string;
    orgExperience: string;
  } | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    const snapshot = {
      fullName: fullName.trim(),
      whatsapp: whatsapp.trim(),
      email: email.trim(),
      domicile: domicile.trim(),
      contributionType,
      reason: reason.trim(),
      orgExperience: orgExperience.trim(),
    };
    try {
      const res = await submitVolunteerApplication({
        ...snapshot,
        privacyConsent,
      });
      setSubmittedResult({
        id: res.id,
        ...snapshot,
        fullName: res.fullName,
        contributionType: res.contributionType,
      });
      setFullName('');
      setWhatsapp('');
      setEmail('');
      setDomicile('');
      setReason('');
      setOrgExperience('');
      setPrivacyConsent(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengirim pendaftaran.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white min-h-screen">
      {/* Hero */}
      <section className="bg-[#171717] text-white py-14 sm:py-18">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <p className="text-xs font-semibold tracking-widest uppercase text-[#F9C928]">
            Rekrutmen Relawan & Duta KPA Kota Tangerang
          </p>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight max-w-3xl">
            Jadilah Bagian dari Gerakan Kebaikan.
          </h1>
          <p className="text-sm sm:text-base text-neutral-300 max-w-2xl leading-relaxed">
            Luaskan Jaringan, Optimalkan Gerak, Mudahkan Masyarakat Bantu Palestina. Pilih
            peran kontribusi terbaik Anda bersama KPA Kota Tangerang.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-14 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Left: Contribution Roles */}
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-2">
              <h2 className="text-2xl font-bold text-[#171717]">
                Pilihan Peran Kontribusi
              </h2>
              <p className="text-sm text-neutral-600">
                Setiap peran memiliki ruang kontribusi nyata untuk menguatkan edukasi dan
                penyaluran kecintaan Palestina.
              </p>
            </div>

            <div className="space-y-3">
              {CONTRIBUTION_ROLES.map((item) => (
                <button
                  key={item.type}
                  type="button"
                  onClick={() => setContributionType(item.type)}
                  className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                    contributionType === item.type
                      ? 'border-[#171717] bg-neutral-50'
                      : 'border-neutral-200 bg-white hover:border-neutral-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-[#171717]">{item.type}</span>
                    {contributionType === item.type && (
                      <span className="text-xs font-semibold text-[#009B50]">Dipilih</span>
                    )}
                  </div>
                  <p className="text-xs text-neutral-600 mt-1 leading-relaxed">
                    {item.description}
                  </p>
                </button>
              ))}
            </div>

            <div className="p-5 rounded-xl bg-neutral-50 border border-neutral-200 flex items-start gap-3">
              <Shield className="w-5 h-5 text-[#009B50] shrink-0 mt-0.5" />
              <p className="text-xs text-neutral-600 leading-relaxed">
                Data pendaftar disimpan aman di server database KPA dan diteruskan kepada{' '}
                <strong>
                  Sekretaris KPA ({SECRETARY_NAME}, {SECRETARY_WHATSAPP})
                </strong>{' '}
                untuk verifikasi serta koordinasi relawan/pengurus.
              </p>
            </div>
          </div>

          {/* Right: Registration Form */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-neutral-200 bg-white p-6 sm:p-8 shadow-xs">
              {submittedResult ? (
                <div className="py-6 space-y-5">
                  <div className="w-12 h-12 rounded-full bg-[#009B50]/15 text-[#009B50] flex items-center justify-center">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-2xl font-bold text-[#171717]">
                      Pendaftaran Berhasil Tersimpan
                    </h3>
                    <p className="text-sm text-neutral-600 leading-relaxed">
                      Terima kasih, <strong>{submittedResult.fullName}</strong>. Data
                      pendaftaran Anda sebagai{' '}
                      <strong>{submittedResult.contributionType}</strong> telah tercatat di
                      sistem database KPA Kota Tangerang (ID: {submittedResult.id}). Klik
                      tombol di bawah untuk mengirimkan data pendaftaran langsung ke WhatsApp{' '}
                      <strong>
                        Sekretaris KPA ({SECRETARY_NAME} · {SECRETARY_WHATSAPP})
                      </strong>
                      .
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <a
                      href={buildWhatsAppUrl(
                        SECRETARY_WHATSAPP,
                        [
                          `Assalamu'alaikum Bu ${SECRETARY_NAME} (Sekretaris KPA Kota Tangerang),`,
                          `Saya baru saja mendaftar sebagai calon relawan/pengurus melalui website resmi KPA:`,
                          `• ID Pendaftaran: ${submittedResult.id}`,
                          `• Nama Lengkap: ${submittedResult.fullName}`,
                          `• No. WhatsApp: ${submittedResult.whatsapp}`,
                          `• Email: ${submittedResult.email}`,
                          `• Domisili: ${submittedResult.domicile}`,
                          `• Pilihan Kontribusi: ${submittedResult.contributionType}`,
                          `• Alasan Bergabung: ${submittedResult.reason}`,
                          ...(submittedResult.orgExperience
                            ? [`• Pengalaman: ${submittedResult.orgExperience}`]
                            : []),
                          `Mohon arahan selanjutnya. Terima kasih.`,
                        ].join('\n')
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-5 py-3 rounded-md bg-[#009B50] hover:bg-[#008243] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>Kirim ke WA Sekretaris ({SECRETARY_NAME})</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => setSubmittedResult(null)}
                      className="px-4 py-3 rounded-md border border-neutral-300 text-xs font-semibold text-[#171717] hover:bg-neutral-50 cursor-pointer"
                    >
                      Daftarkan Orang Lain
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="flex items-center justify-between border-b border-neutral-200 pb-4">
                    <div>
                      <h2 className="text-xl font-bold text-[#171717]">
                        Formulir Pendaftaran Relawan & Pengurus KPA
                      </h2>
                      <p className="text-xs text-neutral-500 mt-0.5">
                        Kolom bertanda * wajib diisi. Konfirmasi dikirim ke WA Sekretaris KPA ({SECRETARY_NAME}, {SECRETARY_WHATSAPP}).
                      </p>
                    </div>
                    <Users className="w-5 h-5 text-[#009B50] shrink-0" />
                  </div>

                  {error && (
                    <div
                      role="alert"
                      className="p-3.5 rounded-lg bg-[#E5242B]/10 border border-[#E5242B]/30 text-xs sm:text-sm text-[#b91c22]"
                    >
                      {error}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="vol-name"
                        className="block text-xs font-semibold text-[#171717]"
                      >
                        Nama Lengkap *
                      </label>
                      <input
                        id="vol-name"
                        type="text"
                        required
                        minLength={2}
                        maxLength={120}
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Nama lengkap Anda"
                        className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#171717]"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="vol-wa"
                        className="block text-xs font-semibold text-[#171717]"
                      >
                        Nomor WhatsApp *
                      </label>
                      <input
                        id="vol-wa"
                        type="tel"
                        required
                        value={whatsapp}
                        onChange={(e) => setWhatsapp(e.target.value)}
                        placeholder="08xxxxxxxxxx"
                        className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#171717]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="vol-email"
                        className="block text-xs font-semibold text-[#171717]"
                      >
                        Email *
                      </label>
                      <input
                        id="vol-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="nama@email.com"
                        className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#171717]"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="vol-domicile"
                        className="block text-xs font-semibold text-[#171717]"
                      >
                        Domisili (Kecamatan / Kota) *
                      </label>
                      <input
                        id="vol-domicile"
                        type="text"
                        required
                        minLength={3}
                        value={domicile}
                        onChange={(e) => setDomicile(e.target.value)}
                        placeholder="Contoh: Pinang, Kota Tangerang"
                        className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#171717]"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="vol-role"
                      className="block text-xs font-semibold text-[#171717]"
                    >
                      Pilihan Kontribusi *
                    </label>
                    <select
                      id="vol-role"
                      value={contributionType}
                      onChange={(e) =>
                        setContributionType(e.target.value as VolunteerContributionType)
                      }
                      className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-[#171717]"
                    >
                      {CONTRIBUTION_ROLES.map((r) => (
                        <option key={r.type} value={r.type}>
                          {r.type}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="vol-reason"
                      className="block text-xs font-semibold text-[#171717]"
                    >
                      Alasan Bergabung & Harapan Kontribusi *
                    </label>
                    <textarea
                      id="vol-reason"
                      required
                      minLength={10}
                      maxLength={1200}
                      rows={4}
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      placeholder="Ceritakan motivasi Anda bergabung bersama KPA Kota Tangerang..."
                      className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#171717]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="vol-exp"
                      className="block text-xs font-semibold text-[#171717]"
                    >
                      Pengalaman Organisasi / Komunitas (Opsional)
                    </label>
                    <input
                      id="vol-exp"
                      type="text"
                      maxLength={800}
                      value={orgExperience}
                      onChange={(e) => setOrgExperience(e.target.value)}
                      placeholder="Contoh: Relawan kemanusiaan, pengurus DKM, organisasi kampus"
                      className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#171717]"
                    />
                  </div>

                  <label className="flex items-start gap-2.5 text-xs text-neutral-700 cursor-pointer pt-1">
                    <input
                      type="checkbox"
                      required
                      checked={privacyConsent}
                      onChange={(e) => setPrivacyConsent(e.target.checked)}
                      className="mt-0.5 rounded border-neutral-300"
                    />
                    <span>
                      Saya menyetujui penggunaan data pribadi ini oleh pengurus KPA Kota
                      Tangerang untuk keperluan verifikasi, koordinasi relawan, dan
                      kegiatan kemanusiaan. *
                    </span>
                  </label>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3.5 px-5 rounded-md bg-[#F9C928] hover:bg-[#e5b61f] disabled:opacity-60 text-[#171717] text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <Handshake className="w-4 h-4" />
                    <span>
                      {submitting
                        ? 'Menyimpan Pendaftaran...'
                        : 'Kirim Pendaftaran Relawan / Duta KPA'}
                    </span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
