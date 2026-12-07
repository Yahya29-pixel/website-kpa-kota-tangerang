import { useState, type FormEvent } from 'react';
import { Lock, Plus, Trash2, Upload } from 'lucide-react';
import type { AdminOverviewPayload } from '../../lib/api.ts';
import { adminRequest, uploadFileToServer } from '../../lib/api.ts';
import { formatDateId, formatRupiah } from '../../lib/format.ts';
import {
  ACTIVITY_CATEGORIES,
  type ActivityCategory,
  type DocumentCategory,
  type DonorEntityType,
  type FundraisingStatus,
  type UserRole,
  type VolunteerStatus,
} from '../../types.ts';

interface TabProps {
  token: string;
  data: AdminOverviewPayload;
  onRefresh: () => Promise<void>;
  notify: (msg: string, isError?: boolean) => void;
  currentRole: UserRole;
}

export function ActivitiesAdminTab({ token, data, onRefresh, notify }: TabProps) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ActivityCategory>('Milad KPA');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [location, setLocation] = useState('');
  const [coverImage, setCoverImage] = useState('');
  const [description, setDescription] = useState('');
  const [objective, setObjective] = useState('');
  const [impact, setImpact] = useState('');

  // Adara Activity Form
  const [adTitle, setAdTitle] = useState('');
  const [adLoc, setAdLoc] = useState('');
  const [adSummary, setAdSummary] = useState('');
  const [adContent, setAdContent] = useState('');

  const handleCoverUpload = async (file: File) => {
    try {
      const res = await uploadFileToServer(token, file, true);
      setCoverImage(res.url);
      notify('Foto cover kegiatan berhasil diunggah.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Gagal upload.', true);
    }
  };

  const handleCreateActivity = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await adminRequest(token, '/api/admin/activities', {
        method: 'POST',
        body: {
          title,
          category,
          date,
          location,
          coverImage: coverImage || '/src/assets/images/program_ota_alquran_1796451599790.jpg',
          description,
          objective,
          impact,
          galleryImages: coverImage ? [coverImage] : [],
          isDummy: false,
        },
      });
      setTitle('');
      setLocation('');
      setDescription('');
      setObjective('');
      setImpact('');
      setCoverImage('');
      await onRefresh();
      notify('Kegiatan KPA baru berhasil dipublikasikan.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Gagal menambah kegiatan.', true);
    }
  };

  const handleCreateAdara = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await adminRequest(token, '/api/admin/adara-activities', {
        method: 'POST',
        body: {
          title: adTitle,
          category: 'Kolaborasi Adara',
          date: new Date().toISOString().slice(0, 10),
          location: adLoc,
          coverImage: '/src/assets/images/sinergi_wakaf_orbit_1796451598769.jpg',
          summary: adSummary,
          content: adContent,
          externalUrl: data.profile.adaraWebsiteUrl,
          isDummy: false,
        },
      });
      setAdTitle('');
      setAdLoc('');
      setAdSummary('');
      setAdContent('');
      await onRefresh();
      notify('Kegiatan Adara baru berhasil ditambahkan.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Gagal menambah kegiatan Adara.', true);
    }
  };

  return (
    <div className="space-y-8">
      <div className="p-6 rounded-xl border border-neutral-200 bg-white space-y-4">
        <h2 className="text-lg font-bold text-[#171717]">Publikasikan Kegiatan KPA</h2>
        <form onSubmit={handleCreateActivity} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              required
              placeholder="Nama Kegiatan"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="px-3 py-2 text-sm border border-neutral-300 rounded-md"
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as ActivityCategory)}
              className="px-3 py-2 text-sm border border-neutral-300 rounded-md bg-white"
            >
              {ACTIVITY_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="px-3 py-2 text-sm border border-neutral-300 rounded-md"
            />
            <input
              required
              placeholder="Lokasi Kegiatan"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="px-3 py-2 text-sm border border-neutral-300 rounded-md"
            />
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <input
              placeholder="URL Foto Cover (atau unggah di sebelah)"
              value={coverImage}
              onChange={(e) => setCoverImage(e.target.value)}
              className="flex-1 px-3 py-2 text-sm border border-neutral-300 rounded-md"
            />
            <label className="px-3 py-2 rounded-md border border-neutral-300 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer hover:bg-neutral-50">
              <Upload className="w-3.5 h-3.5" />
              <span>Upload Cover</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleCoverUpload(f);
                }}
              />
            </label>
          </div>
          <textarea
            required
            rows={2}
            placeholder="Deskripsi kegiatan"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              required
              placeholder="Tujuan kegiatan"
              value={objective}
              onChange={(e) => setObjective(e.target.value)}
              className="px-3 py-2 text-sm border border-neutral-300 rounded-md"
            />
            <input
              required
              placeholder="Hasil & dampak kegiatan"
              value={impact}
              onChange={(e) => setImpact(e.target.value)}
              className="px-3 py-2 text-sm border border-neutral-300 rounded-md"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 rounded-md bg-[#171717] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Simpan Kegiatan KPA</span>
          </button>
        </form>

        <div className="divide-y divide-neutral-100 pt-2">
          {data.activities.map((a) => (
            <div key={a.id} className="py-2.5 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-bold text-[#171717]">
                  {a.title} {a.isDummy ? '(Preview)' : ''}
                </p>
                <p className="text-[11px] text-neutral-500">
                  {a.category} · {formatDateId(a.date)} · {a.location}
                </p>
              </div>
              <button
                type="button"
                onClick={async () => {
                  await adminRequest(token, `/api/admin/activities/${a.id}`, {
                    method: 'DELETE',
                  });
                  await onRefresh();
                }}
                className="text-neutral-400 hover:text-[#E5242B] cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Kegiatan Adara */}
      <div className="p-6 rounded-xl border border-[#00A9B5]/30 bg-white space-y-4">
        <h2 className="text-lg font-bold text-[#00828b]">Kelola Kegiatan Adara</h2>
        <form onSubmit={handleCreateAdara} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              required
              placeholder="Judul Kegiatan Adara"
              value={adTitle}
              onChange={(e) => setAdTitle(e.target.value)}
              className="px-3 py-2 text-sm border border-neutral-300 rounded-md"
            />
            <input
              required
              placeholder="Lokasi"
              value={adLoc}
              onChange={(e) => setAdLoc(e.target.value)}
              className="px-3 py-2 text-sm border border-neutral-300 rounded-md"
            />
          </div>
          <input
            required
            placeholder="Ringkasan singkat"
            value={adSummary}
            onChange={(e) => setAdSummary(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
          />
          <textarea
            required
            rows={2}
            placeholder="Konten lengkap berita/publikasi Adara"
            value={adContent}
            onChange={(e) => setAdContent(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
          />
          <button
            type="submit"
            className="px-5 py-2.5 rounded-md bg-[#00A9B5] text-white text-xs font-semibold cursor-pointer"
          >
            + Tambah Publikasi Adara
          </button>
        </form>
        <div className="divide-y divide-neutral-100">
          {data.adaraActivities.map((ad) => (
            <div key={ad.id} className="py-2.5 flex items-center justify-between gap-4">
              <span className="text-xs font-semibold text-[#171717]">
                {ad.title} ({formatDateId(ad.date)})
              </span>
              <button
                type="button"
                onClick={async () => {
                  await adminRequest(token, `/api/admin/adara-activities/${ad.id}`, {
                    method: 'DELETE',
                  });
                  await onRefresh();
                }}
                className="text-neutral-400 hover:text-[#E5242B] cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function FundraisingAdminTab({ token, data, onRefresh, notify }: TabProps) {
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [description, setDescription] = useState('');
  const [targetAmount, setTargetAmount] = useState('100000000');
  const [collectedAmount, setCollectedAmount] = useState('0');
  const [status, setStatus] = useState<FundraisingStatus>('Aktif');
  const [deadline, setDeadline] = useState('2026-12-31');
  const [beneficiaries, setBeneficiaries] = useState('');

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await adminRequest(token, '/api/admin/fundraising', {
        method: 'POST',
        body: {
          title,
          summary,
          description,
          targetAmount: Number(targetAmount),
          collectedAmount: Number(collectedAmount),
          status,
          deadline,
          beneficiaries,
          coverImage: '/src/assets/images/success_story_impact_1796451599292.jpg',
          isDummy: false,
        },
      });
      setTitle('');
      setSummary('');
      setDescription('');
      await onRefresh();
      notify('Program fundraising baru berhasil dibuat.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Gagal membuat program.', true);
    }
  };

  const handleQuickCollectedUpdate = async (id: string, currentCollected: number) => {
    const add = window.prompt('Masukkan jumlah nominal baru (angka saja, Rp):', String(currentCollected));
    if (add === null) return;
    const prog = data.fundraisingPrograms.find((p) => p.id === id);
    if (!prog) return;
    await adminRequest(token, `/api/admin/fundraising/${id}`, {
      method: 'PUT',
      body: { ...prog, collectedAmount: Number(add) || 0, isDummy: false },
    });
    await onRefresh();
    notify('Progres dana terkumpul berhasil diperbarui.');
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleAdd}
        className="p-6 rounded-xl border border-neutral-200 bg-white space-y-4"
      >
        <h2 className="text-lg font-bold text-[#171717]">Buat Program Fundraising Baru</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            required
            placeholder="Judul Program Fundraising"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="px-3 py-2 text-sm border border-neutral-300 rounded-md"
          />
          <input
            required
            placeholder="Target Penerima Manfaat"
            value={beneficiaries}
            onChange={(e) => setBeneficiaries(e.target.value)}
            className="px-3 py-2 text-sm border border-neutral-300 rounded-md"
          />
          <input
            type="number"
            required
            placeholder="Target Donasi (Rp)"
            value={targetAmount}
            onChange={(e) => setTargetAmount(e.target.value)}
            className="px-3 py-2 text-sm border border-neutral-300 rounded-md font-mono"
          />
          <input
            type="number"
            required
            placeholder="Dana Terkumpul Awal (Rp)"
            value={collectedAmount}
            onChange={(e) => setCollectedAmount(e.target.value)}
            className="px-3 py-2 text-sm border border-neutral-300 rounded-md font-mono"
          />
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as FundraisingStatus)}
            className="px-3 py-2 text-sm border border-neutral-300 rounded-md bg-white"
          >
            <option value="Aktif">Aktif</option>
            <option value="Tercapai">Tercapai</option>
            <option value="Selesai">Selesai</option>
            <option value="Draft">Draft</option>
          </select>
          <input
            type="date"
            value={deadline}
            onChange={(e) => setDeadline(e.target.value)}
            className="px-3 py-2 text-sm border border-neutral-300 rounded-md"
          />
        </div>
        <input
          required
          placeholder="Ringkasan singkat program"
          value={summary}
          onChange={(e) => setSummary(e.target.value)}
          className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
        />
        <textarea
          required
          rows={3}
          placeholder="Deskripsi lengkap & rencana penyaluran"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
        />
        <button
          type="submit"
          className="px-5 py-2.5 rounded-md bg-[#F9C928] text-[#171717] text-xs font-bold cursor-pointer"
        >
          + Terbitkan Program Fundraising
        </button>
      </form>

      <div className="rounded-xl border border-neutral-200 bg-white divide-y divide-neutral-200">
        {data.fundraisingPrograms.map((p) => (
          <div
            key={p.id}
            className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div>
              <p className="text-sm font-bold text-[#171717]">
                {p.title} {p.isDummy ? '(Preview)' : ''}
              </p>
              <p className="text-xs text-neutral-600 tabular-nums">
                {formatRupiah(p.collectedAmount)} / {formatRupiah(p.targetAmount)} · Status:{' '}
                <strong>{p.status}</strong>
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleQuickCollectedUpdate(p.id, p.collectedAmount)}
                className="px-3 py-1.5 rounded-md border border-neutral-300 text-xs font-semibold hover:bg-neutral-50 cursor-pointer"
              >
                Update Dana
              </button>
              <button
                type="button"
                onClick={async () => {
                  await adminRequest(token, `/api/admin/fundraising/${p.id}`, {
                    method: 'DELETE',
                  });
                  await onRefresh();
                }}
                className="p-2 text-neutral-400 hover:text-[#E5242B] cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function DonorsVolunteersAdminTab({ token, data, onRefresh, notify }: TabProps) {
  const [name, setName] = useState('');
  const [entityType, setEntityType] = useState<DonorEntityType>('Donatur Individu');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [programSupported, setProgramSupported] = useState('');
  const [totalAmount, setTotalAmount] = useState('0');
  const [contributionHistory, setContributionHistory] = useState('');
  const [publicConsent, setPublicConsent] = useState(false);

  const handleAddDonor = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await adminRequest(token, '/api/admin/donors', {
        method: 'POST',
        body: {
          name,
          entityType,
          phone,
          email,
          programSupported,
          totalAmount: Number(totalAmount),
          contributionHistory,
          publicConsent,
          isDummy: false,
        },
      });
      setName('');
      setPhone('');
      setEmail('');
      setContributionHistory('');
      setPublicConsent(false);
      await onRefresh();
      notify('Data donatur/mitra berhasil disimpan secara privat.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Gagal menyimpan donatur.', true);
    }
  };

  return (
    <div className="space-y-8">
      {/* Private Donors & Partners Database */}
      <div className="p-6 rounded-xl border border-neutral-200 bg-white space-y-4">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#009B50]">
          <Lock className="w-4 h-4" />
          <span>Database Privat Terproteksi (Hanya Admin)</span>
        </div>
        <h2 className="text-lg font-bold text-[#171717]">Database Donatur & Mitra</h2>

        <form onSubmit={handleAddDonor} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              required
              placeholder="Nama Donatur / Mitra"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="px-3 py-2 text-sm border border-neutral-300 rounded-md"
            />
            <select
              value={entityType}
              onChange={(e) => setEntityType(e.target.value as DonorEntityType)}
              className="px-3 py-2 text-sm border border-neutral-300 rounded-md bg-white"
            >
              <option value="Donatur Individu">Donatur Individu</option>
              <option value="Donatur Komunitas">Donatur Komunitas</option>
              <option value="Mitra Lembaga">Mitra Lembaga</option>
              <option value="Mitra Korporasi">Mitra Korporasi</option>
              <option value="Mitra Masjid/Sekolah">Mitra Masjid/Sekolah</option>
            </select>
            <input
              required
              placeholder="Kontak / WhatsApp"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="px-3 py-2 text-sm border border-neutral-300 rounded-md"
            />
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="px-3 py-2 text-sm border border-neutral-300 rounded-md"
            />
            <input
              required
              placeholder="Program yang Didukung"
              value={programSupported}
              onChange={(e) => setProgramSupported(e.target.value)}
              className="px-3 py-2 text-sm border border-neutral-300 rounded-md"
            />
            <input
              type="number"
              placeholder="Total Kontribusi (Rp)"
              value={totalAmount}
              onChange={(e) => setTotalAmount(e.target.value)}
              className="px-3 py-2 text-sm border border-neutral-300 rounded-md font-mono"
            />
          </div>
          <input
            placeholder="Riwayat kontribusi / catatan"
            value={contributionHistory}
            onChange={(e) => setContributionHistory(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
          />
          <label className="flex items-center gap-2 text-xs text-neutral-700 cursor-pointer">
            <input
              type="checkbox"
              checked={publicConsent}
              onChange={(e) => setPublicConsent(e.target.checked)}
            />
            <span>
              Setujui publikasi nama pada halaman Mitra & Donatur (kontak & email tetap
              dirahasiakan)
            </span>
          </label>
          <button
            type="submit"
            className="px-5 py-2 rounded-md bg-[#171717] text-white text-xs font-semibold cursor-pointer"
          >
            + Tambah Donatur / Mitra
          </button>
        </form>

        <div className="overflow-x-auto pt-2">
          <table className="w-full text-left text-xs border-t border-neutral-200">
            <thead className="bg-neutral-50 text-neutral-500 uppercase">
              <tr>
                <th className="py-2.5 px-3">Nama & Jenis</th>
                <th className="py-2.5 px-3">Kontak (Privat)</th>
                <th className="py-2.5 px-3">Program & Riwayat</th>
                <th className="py-2.5 px-3">Total</th>
                <th className="py-2.5 px-3">Publikasi</th>
                <th className="py-2.5 px-3">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {data.donors.map((d) => (
                <tr key={d.id}>
                  <td className="py-2.5 px-3">
                    <p className="font-bold text-[#171717]">{d.name}</p>
                    <p className="text-neutral-500">
                      {d.entityType} {d.isDummy ? '· Preview' : ''}
                    </p>
                  </td>
                  <td className="py-2.5 px-3 font-mono">
                    <p>{d.phone}</p>
                    <p className="text-neutral-500 font-sans">{d.email}</p>
                  </td>
                  <td className="py-2.5 px-3">
                    <p className="font-medium">{d.programSupported}</p>
                    <p className="text-neutral-500">{d.contributionHistory}</p>
                  </td>
                  <td className="py-2.5 px-3 font-mono tabular-nums font-semibold">
                    {formatRupiah(d.totalAmount)}
                  </td>
                  <td className="py-2.5 px-3">
                    {d.publicConsent ? 'Nama Publik' : 'Privat Penuh'}
                  </td>
                  <td className="py-2.5 px-3">
                    <button
                      type="button"
                      onClick={async () => {
                        await adminRequest(token, `/api/admin/donors/${d.id}`, {
                          method: 'DELETE',
                        });
                        await onRefresh();
                      }}
                      className="text-neutral-400 hover:text-[#E5242B] cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Volunteer Applications */}
      <div className="p-6 rounded-xl border border-neutral-200 bg-white space-y-4">
        <h2 className="text-lg font-bold text-[#171717]">
          Pendaftaran Relawan & Duta KPA ({data.volunteers.length})
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-t border-neutral-200">
            <thead className="bg-neutral-50 text-neutral-500 uppercase">
              <tr>
                <th className="py-2.5 px-3">Pendaftar</th>
                <th className="py-2.5 px-3">Kontak & Domisili</th>
                <th className="py-2.5 px-3">Peran & Alasan</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3">Hapus</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {data.volunteers.map((v) => (
                <tr key={v.id}>
                  <td className="py-2.5 px-3">
                    <p className="font-bold text-[#171717]">{v.fullName}</p>
                    <p className="text-neutral-500">
                      {formatDateId(v.submittedAt)} {v.isDummy ? '· Preview' : ''}
                    </p>
                  </td>
                  <td className="py-2.5 px-3">
                    <p className="font-mono">{v.whatsapp}</p>
                    <p className="text-neutral-500">{v.email}</p>
                    <p className="text-neutral-500">{v.domicile}</p>
                  </td>
                  <td className="py-2.5 px-3 max-w-xs">
                    <p className="font-semibold text-[#009B50]">{v.contributionType}</p>
                    <p className="text-neutral-600">{v.reason}</p>
                  </td>
                  <td className="py-2.5 px-3">
                    <select
                      value={v.status}
                      onChange={async (e) => {
                        await adminRequest(token, `/api/admin/volunteers/${v.id}`, {
                          method: 'PUT',
                          body: { status: e.target.value as VolunteerStatus },
                        });
                        await onRefresh();
                        notify('Status relawan diperbarui.');
                      }}
                      className="px-2 py-1 border border-neutral-300 rounded bg-white text-xs"
                    >
                      <option value="Menunggu Review">Menunggu Review</option>
                      <option value="Diterima">Diterima</option>
                      <option value="Aktif">Aktif</option>
                      <option value="Arsip">Arsip</option>
                    </select>
                  </td>
                  <td className="py-2.5 px-3">
                    <button
                      type="button"
                      onClick={async () => {
                        await adminRequest(token, `/api/admin/volunteers/${v.id}`, {
                          method: 'DELETE',
                        });
                        await onRefresh();
                      }}
                      className="text-neutral-400 hover:text-[#E5242B] cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function DocumentsAdminTab({ token, data, onRefresh, notify }: TabProps) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<DocumentCategory>('Galeri Foto');
  const [subCategory, setSubCategory] = useState('Foto Kegiatan');
  const [year, setYear] = useState(String(new Date().getFullYear()));
  const [fileUrl, setFileUrl] = useState('');
  const [description, setDescription] = useState('');
  const [isPublic, setIsPublic] = useState(true);
  const [allowDownload, setAllowDownload] = useState(true);

  const handleUpload = async (file: File) => {
    try {
      const res = await uploadFileToServer(token, file, isPublic);
      setFileUrl(res.url);
      notify(`Berkas "${res.filename}" berhasil diunggah ke server.`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Gagal unggah berkas.', true);
    }
  };

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await adminRequest(token, '/api/admin/documents', {
        method: 'POST',
        body: {
          title,
          category,
          subCategory,
          year: Number(year),
          fileUrl,
          thumbnailUrl: category === 'Galeri Foto' ? fileUrl : '',
          description,
          isPublic,
          allowDownload,
          isDummy: false,
        },
      });
      setTitle('');
      setFileUrl('');
      setDescription('');
      await onRefresh();
      notify('Dokumen / media berhasil ditambahkan ke pusat dokumentasi.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Gagal menyimpan dokumen.', true);
    }
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleAdd}
        className="p-6 rounded-xl border border-neutral-200 bg-white space-y-4"
      >
        <h2 className="text-lg font-bold text-[#171717]">
          Unggah Foto, Video, Materi PDF & LPJ
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            required
            placeholder="Judul Dokumen / Foto / Video"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="px-3 py-2 text-sm border border-neutral-300 rounded-md"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as DocumentCategory)}
            className="px-3 py-2 text-sm border border-neutral-300 rounded-md bg-white"
          >
            <option value="Galeri Foto">Galeri Foto</option>
            <option value="Galeri Video">Galeri Video</option>
            <option value="Materi PDF">Materi PDF</option>
            <option value="Laporan Pertanggungjawaban">Laporan Pertanggungjawaban</option>
          </select>
          <input
            required
            placeholder="Sub-kategori (cth: LPJ KPA / Foto Penyaluran)"
            value={subCategory}
            onChange={(e) => setSubCategory(e.target.value)}
            className="px-3 py-2 text-sm border border-neutral-300 rounded-md"
          />
          <input
            type="number"
            required
            value={year}
            onChange={(e) => setYear(e.target.value)}
            className="px-3 py-2 text-sm border border-neutral-300 rounded-md font-mono"
          />
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={isPublic}
              onChange={(e) => setIsPublic(e.target.checked)}
            />
            <span>Tampilkan di Publik (Hapus centang untuk dokumen internal privat)</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={allowDownload}
              onChange={(e) => setAllowDownload(e.target.checked)}
            />
            <span>Izinkan Download</span>
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <input
            required
            placeholder="URL Berkas (atau unggah JPG/PNG/MP4/PDF)"
            value={fileUrl}
            onChange={(e) => setFileUrl(e.target.value)}
            className="flex-1 px-3 py-2 text-sm border border-neutral-300 rounded-md"
          />
          <label className="px-3.5 py-2 rounded-md border border-neutral-300 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer hover:bg-neutral-50">
            <Upload className="w-3.5 h-3.5" />
            <span>Upload Berkas</span>
            <input
              type="file"
              accept="image/*,video/mp4,application/pdf"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleUpload(f);
              }}
            />
          </label>
        </div>

        <textarea
          rows={2}
          placeholder="Deskripsi ringkas dokumentasi"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
        />

        <button
          type="submit"
          className="px-5 py-2.5 rounded-md bg-[#171717] text-white text-xs font-semibold cursor-pointer"
        >
          + Simpan Dokumentasi
        </button>
      </form>

      <div className="rounded-xl border border-neutral-200 bg-white divide-y divide-neutral-200">
        {data.documents.map((d) => (
          <div key={d.id} className="p-4 flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-bold text-[#171717]">
                {d.title} {!d.isPublic ? '· [INTERNAL PRIVAT]' : ''}
              </p>
              <p className="text-xs text-neutral-500">
                {d.category} · {d.subCategory} · {d.year}
              </p>
            </div>
            <button
              type="button"
              onClick={async () => {
                await adminRequest(token, `/api/admin/documents/${d.id}`, {
                  method: 'DELETE',
                });
                await onRefresh();
              }}
              className="text-neutral-400 hover:text-[#E5242B] cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function UsersAndSystemTab({ token, data, onRefresh, notify, currentRole }: TabProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<UserRole>('editor');
  const [password, setPassword] = useState('');

  const handleAddUser = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await adminRequest(token, '/api/admin/users', {
        method: 'POST',
        body: { name, email, role, password },
      });
      setName('');
      setEmail('');
      setPassword('');
      await onRefresh();
      notify('Pengguna admin baru berhasil ditambahkan.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Gagal menambah pengguna.', true);
    }
  };

  return (
    <div className="space-y-6">
      <div className="p-6 rounded-xl border border-neutral-200 bg-white space-y-4">
        <h2 className="text-lg font-bold text-[#171717]">
          Manajemen Pengguna & Hak Akses (RBAC)
        </h2>
        {currentRole !== 'super_admin' ? (
          <p className="text-xs text-neutral-600">
            Hanya akun dengan peran <strong>super_admin</strong> yang dapat menambahkan atau
            menghapus pengguna admin.
          </p>
        ) : (
          <form onSubmit={handleAddUser} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <input
              required
              placeholder="Nama Pengurus"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="px-3 py-2 text-sm border border-neutral-300 rounded-md"
            />
            <input
              type="email"
              required
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="px-3 py-2 text-sm border border-neutral-300 rounded-md"
            />
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as UserRole)}
              className="px-3 py-2 text-sm border border-neutral-300 rounded-md bg-white"
            >
              <option value="editor">Editor (Konten & Kegiatan)</option>
              <option value="admin">Admin (Penuh kecuali User)</option>
              <option value="super_admin">Super Admin (Penuh)</option>
            </select>
            <input
              type="password"
              required
              minLength={8}
              placeholder="Password (min. 8 char)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="px-3 py-2 text-sm border border-neutral-300 rounded-md"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-md bg-[#171717] text-white text-xs font-semibold cursor-pointer sm:col-span-4 w-fit"
            >
              + Tambah Pengurus Admin
            </button>
          </form>
        )}

        <div className="divide-y divide-neutral-200 pt-2">
          {data.users.map((u) => (
            <div key={u.id} className="py-3 flex items-center justify-between gap-4 text-xs">
              <div>
                <p className="font-bold text-[#171717]">{u.name}</p>
                <p className="text-neutral-500">
                  {u.email} · Peran: <strong className="uppercase">{u.role}</strong>
                </p>
              </div>
              {currentRole === 'super_admin' && (
                <button
                  type="button"
                  onClick={async () => {
                    await adminRequest(token, `/api/admin/users/${u.id}`, {
                      method: 'DELETE',
                    });
                    await onRefresh();
                  }}
                  className="text-neutral-400 hover:text-[#E5242B] cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Backend Architecture Info */}
      <div className="p-6 rounded-xl border border-neutral-200 bg-neutral-50 space-y-2 text-xs text-neutral-700 leading-relaxed">
        <h3 className="text-sm font-bold text-[#171717]">
          Status Backend & Opsi Integrasi Cloud
        </h3>
        <p>
          Saat ini aplikasi terhubung langsung dengan server backend Express + penyimpanan
          persisten server-side (<code>data/kpa-database.json</code> dan direktori unggahan
          terpisah publik/privat). Autentikasi menggunakan hashing <code>scrypt</code> dan
          token sesi bertanda tangan HMAC-SHA256.
        </p>
        <p>
          Untuk deployment berskala cloud dengan Firebase Firestore/Storage, Anda dapat
          menyetujui provisi Firebase atau menetapkan variabel <code>ADMIN_PASSCODE</code>{' '}
          dan <code>SESSION_SECRET</code> di panel Secrets server.
        </p>
      </div>
    </div>
  );
}
