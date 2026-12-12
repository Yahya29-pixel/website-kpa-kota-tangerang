import { useState } from 'react';
import { ArrowLeft, Calendar, Check, CheckCircle2, Copy, MessageCircle, ShieldCheck, Users } from 'lucide-react';
import type { PublicSitePayload } from '../types.ts';
import { BsiLogo } from '../components/BsiLogo.tsx';
import { MediaFrame } from '../components/MediaFrame.tsx';
import { buildWhatsAppUrl, formatBuGreeting, formatDateId, formatRupiah } from '../lib/format.ts';

interface FundraisingPageProps {
  data: PublicSitePayload;
  selectedSlug?: string;
  onNavigate: (path: string) => void;
}

export function FundraisingPage({ data, selectedSlug, onNavigate }: FundraisingPageProps) {
  const { fundraisingPrograms, profile, programCoordinators = [] } = data;
  const selectedProgram = selectedSlug
    ? fundraisingPrograms.find((p) => p.slug === selectedSlug || p.id === selectedSlug)
    : undefined;

  const [copiedRek, setCopiedRek] = useState(false);

  const hasBankInfo = Boolean(
    profile.paymentInfo.bankName && profile.paymentInfo.accountNumber
  );

  const handleCopyAccount = () => {
    if (!profile.paymentInfo.accountNumber) return;
    navigator.clipboard?.writeText(profile.paymentInfo.accountNumber).catch(() => undefined);
    setCopiedRek(true);
    setTimeout(() => setCopiedRek(false), 2000);
  };

  const findPjContacts = (keywords: string[]) =>
    programCoordinators.filter((pj) =>
      keywords.some((kw) => pj.programName.toLowerCase().includes(kw))
    );

  const defaultDonationPjs = findPjContacts(['donasi palestina', 'fundraising kpa', 'ota dyp', 'ota haq', 'bbq']);

  // Detail View
  if (selectedProgram) {
    const pct = Math.min(
      100,
      Math.round(
        (selectedProgram.collectedAmount / Math.max(1, selectedProgram.targetAmount)) * 100
      )
    );
    const titleLower = selectedProgram.title.toLowerCase();
    const matchedKeywords = ['donasi palestina', 'fundraising kpa'];
    if (titleLower.includes('ota') || titleLower.includes('orang tua asuh')) {
      matchedKeywords.unshift('ota dyp', 'ota haq');
    }
    if (titleLower.includes('qurban') || titleLower.includes('bbq')) {
      matchedKeywords.unshift('bbq');
    }
    const relatedPjs = findPjContacts(matchedKeywords);
    const primaryContact =
      relatedPjs[0]?.contacts[0]?.whatsapp || profile.whatsappNumber;
    const primaryName = relatedPjs[0]?.contacts[0]?.name || 'Admin KPA Kota Tangerang';
    const waDonateUrl = buildWhatsAppUrl(
      primaryContact,
      `Assalamu'alaikum ${formatBuGreeting(primaryName)}, saya ingin berdonasi dan mendukung program "${selectedProgram.title}" KPA Kota Tangerang. Mohon informasi panduan penyalurannya.`
    );

    return (
      <div className="bg-white min-h-screen py-10 sm:py-14">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <button
            type="button"
            onClick={() => onNavigate('/fundraising')}
            className="inline-flex items-center gap-2 text-xs font-semibold text-neutral-600 hover:text-[#171717] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Daftar Program Fundraising</span>
          </button>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 space-y-6">
              <MediaFrame
                src={selectedProgram.coverImage}
                alt={selectedProgram.title}
                className="h-72 sm:h-96 w-full rounded-2xl border border-neutral-200"
              />

              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-500">
                  <span className="font-semibold text-[#009B50]">
                    {selectedProgram.category}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>Status: {selectedProgram.status}</span>
                  {selectedProgram.isDummy && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>Data Contoh Preview</span>
                    </>
                  )}
                </div>
                <h1 className="text-2xl sm:text-4xl font-extrabold text-[#171717] leading-tight">
                  {selectedProgram.title}
                </h1>
              </div>

              <div className="space-y-3 pt-2 border-t border-neutral-200">
                <h2 className="text-base font-bold text-[#171717]">
                  Deskripsi & Rencana Penyaluran
                </h2>
                <p className="text-sm sm:text-base text-neutral-700 leading-relaxed whitespace-pre-line">
                  {selectedProgram.description}
                </p>
              </div>
            </div>

            {/* Donation Sidebar */}
            <aside className="lg:col-span-5 rounded-2xl border border-neutral-200 bg-neutral-50 p-6 sm:p-7 space-y-6 sticky top-24">
              <div className="space-y-3">
                <div className="flex items-baseline justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                    Dana Terkumpul
                  </span>
                  <span className="font-mono text-sm font-bold text-[#009B50] tabular-nums">
                    {pct}%
                  </span>
                </div>
                <p className="font-mono text-2xl sm:text-3xl font-bold text-[#171717] tabular-nums">
                  {formatRupiah(selectedProgram.collectedAmount)}
                </p>
                <div className="h-2.5 w-full bg-neutral-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#009B50] rounded-full"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <p className="text-xs text-neutral-600 tabular-nums">
                  Target Penghimpunan: {formatRupiah(selectedProgram.targetAmount)}
                </p>
              </div>

              <div className="space-y-2.5 pt-4 border-t border-neutral-200 text-xs sm:text-sm text-neutral-700">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-[#009B50] shrink-0" />
                  <span>Penerima Manfaat: {selectedProgram.beneficiaries || '-'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-[#E5242B] shrink-0" />
                  <span>Batas Periode: {formatDateId(selectedProgram.deadline)}</span>
                </div>
              </div>

              {/* Payment Information (Admin Configured Only — No Fake Accounts) */}
              <div className="p-4 rounded-xl bg-white border border-neutral-200 space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-[#171717]">
                  <ShieldCheck className="w-4 h-4 text-[#009B50]" />
                  <span>Informasi Penyaluran Donasi</span>
                </div>
                {hasBankInfo ? (
                  <div className="text-xs text-neutral-700 space-y-2.5 pt-1">
                    <BsiLogo />
                    <div className="space-y-1">
                      <p>
                        Bank: <span className="font-semibold">{profile.paymentInfo.bankName}</span>
                      </p>
                      <p className="font-mono tabular-nums font-semibold text-base text-[#171717]">
                        {profile.paymentInfo.accountNumber}
                      </p>
                      <p>a.n. {profile.paymentInfo.accountHolder}</p>
                    </div>
                    {profile.paymentInfo.qrisImageUrl && (
                      <MediaFrame
                        src={profile.paymentInfo.qrisImageUrl}
                        alt="QRIS Resmi KPA Kota Tangerang"
                        className="mt-2 h-44 w-44 rounded-lg border border-neutral-200"
                      />
                    )}
                    {profile.paymentInfo.instructions && (
                      <p className="text-neutral-500 pt-1">
                        {profile.paymentInfo.instructions}
                      </p>
                    )}
                  </div>
                ) : (
                  <p className="text-xs text-neutral-600 leading-relaxed">
                    {profile.paymentInfo.instructions}
                  </p>
                )}
              </div>

              <a
                href={waDonateUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3.5 px-5 rounded-md bg-[#F9C928] hover:bg-[#e5b61f] text-[#171717] text-sm font-bold flex items-center justify-center gap-2 transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Dukung via WA {primaryName}</span>
              </a>

              {relatedPjs.length > 0 && (
                <div className="pt-3 border-t border-neutral-200 space-y-2">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
                    Kontak PJ Program Terkait
                  </p>
                  <div className="space-y-1.5">
                    {relatedPjs.map((pj) =>
                      pj.contacts.map((c) => (
                        <a
                          key={`${pj.id}-${c.name}`}
                          href={buildWhatsAppUrl(
                            c.whatsapp,
                            `Assalamu'alaikum ${formatBuGreeting(c.name)}, saya ingin mendukung program "${selectedProgram.title}" (${pj.programName}).`
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-white border border-neutral-200 hover:border-[#009B50] text-xs transition-colors"
                        >
                          <span className="min-w-0">
                            <span className="font-semibold text-[#171717] block truncate">
                              {c.name}
                            </span>
                            <span className="text-[11px] text-neutral-500">{pj.programName}</span>
                          </span>
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#009B50] text-white font-semibold shrink-0">
                            <MessageCircle className="w-3.5 h-3.5" />
                            <span>Chat WA</span>
                          </span>
                        </a>
                      ))
                    )}
                  </div>
                </div>
              )}
            </aside>
          </div>
        </div>
      </div>
    );
  }

  // List View
  return (
    <div className="bg-white min-h-screen">
      <section className="bg-[#171717] text-white py-14 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <p className="text-xs font-semibold tracking-widest uppercase text-[#F9C928]">
            Transparansi & Amanah Kemanusiaan
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Program Fundraising KPA Kota Tangerang
          </h1>
          <p className="text-sm sm:text-base text-neutral-300 max-w-2xl">
            Pantau capaian setiap penggalangan dana dan salurkan kontribusi Anda melalui
            kanal resmi KPA Kota Tangerang.
          </p>
        </div>
      </section>

      <section className="py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {fundraisingPrograms.map((prog) => {
              const pct = Math.min(
                100,
                Math.round((prog.collectedAmount / Math.max(1, prog.targetAmount)) * 100)
              );
              const titleLower = prog.title.toLowerCase();
              const matchedPj =
                titleLower.includes('ota') || titleLower.includes('orang tua asuh')
                  ? findPjContacts(['ota dyp', 'ota haq'])[0]
                  : findPjContacts(['donasi palestina', 'fundraising kpa'])[0];
              const listContactPhone =
                matchedPj?.contacts[0]?.whatsapp || profile.whatsappNumber;
              const listContactName =
                matchedPj?.contacts[0]?.name || 'Admin KPA Kota Tangerang';
              const waUrl = buildWhatsAppUrl(
                listContactPhone,
                `Assalamu'alaikum ${formatBuGreeting(listContactName)}, saya ingin mendukung program "${prog.title}" KPA Kota Tangerang.`
              );

              return (
                <article
                  key={prog.id}
                  className="rounded-xl border border-neutral-200 bg-white overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <MediaFrame
                      src={prog.coverImage}
                      alt={prog.title}
                      className="h-52 w-full"
                    />
                    <div className="p-6 space-y-3">
                      <div className="flex items-center justify-between text-xs text-neutral-500">
                        <span>{prog.category}</span>
                        <span
                          className={`inline-flex items-center gap-1 font-semibold ${
                            prog.status === 'Tercapai' || prog.status === 'Selesai'
                              ? 'text-[#009B50]'
                              : 'text-[#171717]'
                          }`}
                        >
                          {(prog.status === 'Tercapai' || prog.status === 'Selesai') && (
                            <CheckCircle2 className="w-3.5 h-3.5" />
                          )}
                          {prog.status}
                        </span>
                      </div>
                      <h2 className="text-lg font-bold text-[#171717] leading-snug">
                        {prog.title}
                      </h2>
                      <p className="text-sm text-neutral-600 leading-relaxed line-clamp-3">
                        {prog.summary}
                      </p>
                    </div>
                  </div>

                  <div className="px-6 pb-6 space-y-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-neutral-500">Terkumpul</span>
                        <span className="font-mono font-bold text-[#171717] tabular-nums">
                          {pct}%
                        </span>
                      </div>
                      <div className="h-2 w-full bg-neutral-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#009B50] rounded-full"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <div className="flex items-center justify-between text-xs text-neutral-600 tabular-nums">
                        <span className="font-semibold text-[#171717]">
                          {formatRupiah(prog.collectedAmount)}
                        </span>
                        <span>Target {formatRupiah(prog.targetAmount)}</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => onNavigate(`/fundraising/${prog.slug}`)}
                        className="py-2.5 px-3 rounded-md border border-neutral-300 hover:border-[#171717] text-xs font-semibold text-[#171717] cursor-pointer"
                      >
                        Detail Program
                      </button>
                      <a
                        href={waUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="py-2.5 px-3 rounded-md bg-[#F9C928] hover:bg-[#e5b61f] text-xs font-bold text-[#171717] text-center"
                      >
                        Dukung Program
                      </a>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {hasBankInfo && (
            <div className="p-6 rounded-2xl border border-neutral-200 bg-neutral-50 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
              <div className="flex items-start sm:items-center gap-4">
                <BsiLogo />
                <div className="space-y-1">
                  <p className="text-xs font-semibold tracking-widest uppercase text-[#009B50]">
                    Rekening Resmi Donasi KPA
                  </p>
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <span className="text-sm font-bold text-[#171717]">
                      {profile.paymentInfo.bankName}
                    </span>
                    <span className="font-mono text-xl sm:text-2xl font-extrabold text-[#171717] tabular-nums tracking-tight">
                      {profile.paymentInfo.accountNumber}
                    </span>
                    <span className="text-sm font-semibold text-neutral-700">
                      a.n. {profile.paymentInfo.accountHolder}
                    </span>
                  </div>
                  {profile.paymentInfo.instructions && (
                    <p className="text-xs text-neutral-600 max-w-2xl">
                      {profile.paymentInfo.instructions}
                    </p>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={handleCopyAccount}
                className="px-4 py-2.5 rounded-md border border-neutral-300 hover:border-[#171717] bg-white text-xs font-semibold text-[#171717] inline-flex items-center gap-1.5 cursor-pointer transition-colors w-fit shrink-0"
              >
                {copiedRek ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#009B50]" />
                    <span>Nomor Tersalin</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Salin Nomor Rekening</span>
                  </>
                )}
              </button>
            </div>
          )}

          {defaultDonationPjs.length > 0 && (
            <div className="pt-8 border-t border-neutral-200 space-y-5">
              <div>
                <p className="text-xs font-semibold tracking-widest uppercase text-[#009B50]">
                  Konfirmasi & Konsultasi Donasi Langsung
                </p>
                <h2 className="text-xl sm:text-2xl font-bold text-[#171717] mt-1">
                  Kontak WhatsApp PJ Program Fundraising & Donasi
                </h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {defaultDonationPjs.map((pj) => (
                  <div
                    key={pj.id}
                    className="p-5 rounded-xl border border-neutral-200 bg-neutral-50 space-y-3"
                  >
                    <p className="text-sm font-bold text-[#171717]">{pj.programName}</p>
                    <div className="space-y-2">
                      {pj.contacts.map((c) => (
                        <a
                          key={`${pj.id}-${c.name}`}
                          href={buildWhatsAppUrl(
                            c.whatsapp,
                            `Assalamu'alaikum ${formatBuGreeting(c.name)}, saya ingin berkonsultasi mengenai donasi program ${pj.programName} KPA Kota Tangerang.`
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-white border border-neutral-200 hover:border-[#009B50] text-xs transition-colors"
                        >
                          <span className="font-semibold text-[#171717] truncate">{c.name}</span>
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#009B50] text-white font-semibold shrink-0">
                            <MessageCircle className="w-3.5 h-3.5" />
                            <span>Chat WA</span>
                          </span>
                        </a>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
