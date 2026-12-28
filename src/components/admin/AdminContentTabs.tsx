import { useState, type FormEvent } from 'react';
import { ExternalLink, MessageCircle, Plus, RefreshCw, Save, Trash2, Upload } from 'lucide-react';
import type { AdminOverviewPayload } from '../../lib/api.ts';
import { adminRequest, uploadFileToServer } from '../../lib/api.ts';
import type {
  Award,
  FacebookPost,
  InstagramPost,
  NewsArticle,
  OrgMember,
  OrganizationProfile,
  ProgramContactPerson,
  ProgramCoordinator,
  SuccessStory,
  WakafOrbitContent,
} from '../../types.ts';

interface TabProps {
  token: string;
  data: AdminOverviewPayload;
  onRefresh: () => Promise<void>;
  notify: (msg: string, isError?: boolean) => void;
}

export function ProfileSettingsTab({ token, data, onRefresh, notify }: TabProps) {
  const [form, setForm] = useState<OrganizationProfile>(data.profile);
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await adminRequest(token, '/api/admin/profile', { method: 'PUT', body: form });
      await onRefresh();
      notify('Profil organisasi, kontak, tautan, & pembayaran berhasil diperbarui.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Gagal menyimpan profil.', true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="p-6 rounded-xl border border-neutral-200 bg-white space-y-4">
        <h2 className="text-lg font-bold text-[#171717]">
          Profil, Visi, Misi & Sejarah KPA
        </h2>
        <div className="p-3.5 rounded-lg bg-neutral-50 border border-neutral-200 text-xs">
          <span className="font-semibold text-[#009B50]">Misi Resmi (Tetap): </span>
          <span className="font-bold text-[#171717]">{form.vision}</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-semibold">Nama Organisasi</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold">Headline Tentang KPA</label>
            <input
              type="text"
              value={form.aboutHeadline}
              onChange={(e) => setForm({ ...form, aboutHeadline: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-xs font-semibold">Ringkasan Profil</label>
          <textarea
            rows={2}
            value={form.aboutSummary}
            onChange={(e) => setForm({ ...form, aboutSummary: e.target.value })}
            className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
          />
        </div>

        <div className="space-y-1">
          <label className="text-xs font-semibold">Sejarah KPA Kota Tangerang</label>
          <textarea
            rows={4}
            value={form.history}
            onChange={(e) => setForm({ ...form, history: e.target.value })}
            className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
          />
        </div>

        <div className="space-y-1">
          <label className="text-xs font-semibold">
            Daftar Misi KPA (1 baris = 1 poin misi)
          </label>
          <textarea
            rows={4}
            value={form.mission.join('\n')}
            onChange={(e) =>
              setForm({
                ...form,
                mission: e.target.value.split('\n').filter((s) => s.trim() !== ''),
              })
            }
            className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
          />
        </div>
      </div>

      <div className="p-6 rounded-xl border border-neutral-200 bg-white space-y-4">
        <h2 className="text-lg font-bold text-[#171717]">
          Kontak, WhatsApp, Media Sosial & Tautan Resmi
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-semibold">Nomor WhatsApp Resmi</label>
            <input
              type="text"
              value={form.whatsappNumber}
              onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md font-mono"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold">Email Sekretariat</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold">URL Instagram Resmi KPA</label>
            <input
              type="url"
              value={form.instagramUrl}
              onChange={(e) => setForm({ ...form, instagramUrl: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold">URL Facebook Fanpage KPA</label>
            <input
              type="url"
              value={form.facebookUrl}
              onChange={(e) => setForm({ ...form, facebookUrl: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold">URL Website Wakaf Orbit</label>
            <input
              type="url"
              value={form.wakafOrbitUrl}
              onChange={(e) => setForm({ ...form, wakafOrbitUrl: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold">URL Website Resmi Adara</label>
            <input
              type="url"
              value={form.adaraWebsiteUrl}
              onChange={(e) => setForm({ ...form, adaraWebsiteUrl: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
            />
          </div>
        </div>
        <div className="space-y-1">
          <label className="text-xs font-semibold">Alamat Sekretariat</label>
          <input
            type="text"
            value={form.secretariatAddress}
            onChange={(e) => setForm({ ...form, secretariatAddress: e.target.value })}
            className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
          />
        </div>
      </div>

      <div className="p-6 rounded-xl border border-neutral-200 bg-white space-y-4">
        <h2 className="text-lg font-bold text-[#171717]">
          Informasi Pembayaran Resmi & Offset Statistik
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-semibold">Nama Bank (Opsional)</label>
            <input
              type="text"
              value={form.paymentInfo.bankName}
              onChange={(e) =>
                setForm({
                  ...form,
                  paymentInfo: { ...form.paymentInfo, bankName: e.target.value },
                })
              }
              placeholder="Contoh: Bank Syariah Indonesia"
              className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold">Nomor Rekening</label>
            <input
              type="text"
              value={form.paymentInfo.accountNumber}
              onChange={(e) =>
                setForm({
                  ...form,
                  paymentInfo: { ...form.paymentInfo, accountNumber: e.target.value },
                })
              }
              className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md font-mono"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold">Atas Nama Rekening</label>
            <input
              type="text"
              value={form.paymentInfo.accountHolder}
              onChange={(e) =>
                setForm({
                  ...form,
                  paymentInfo: { ...form.paymentInfo, accountHolder: e.target.value },
                })
              }
              className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
            />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-semibold">Nama Konfirmasi Donasi (WA)</label>
            <input
              type="text"
              value={form.paymentInfo.confirmationName || ''}
              onChange={(e) =>
                setForm({
                  ...form,
                  paymentInfo: { ...form.paymentInfo, confirmationName: e.target.value },
                })
              }
              placeholder="Contoh: Kanti"
              className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold">No. WA Konfirmasi Donasi</label>
            <input
              type="text"
              value={form.paymentInfo.confirmationWhatsapp || ''}
              onChange={(e) =>
                setForm({
                  ...form,
                  paymentInfo: { ...form.paymentInfo, confirmationWhatsapp: e.target.value },
                })
              }
              placeholder="Contoh: +62 815-1328-1245"
              className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md font-mono"
            />
          </div>
        </div>

        <div className="space-y-2 pt-2 border-t border-neutral-100">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-neutral-700">
              Daftar Rekening Donasi (a.n. Yayasan Adara Relief International)
            </p>
            <button
              type="button"
              onClick={() =>
                setForm({
                  ...form,
                  paymentInfo: {
                    ...form.paymentInfo,
                    accounts: [
                      ...(form.paymentInfo.accounts || []),
                      {
                        bankName: '',
                        accountNumber: '',
                        accountHolder: form.paymentInfo.accountHolder || 'Yayasan Adara Relief International',
                      },
                    ],
                  },
                })
              }
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-neutral-300 text-xs font-semibold hover:bg-neutral-50 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Tambah Rekening</span>
            </button>
          </div>
          {(form.paymentInfo.accounts || []).map((acc, idx) => (
            <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
              <input
                type="text"
                value={acc.bankName}
                placeholder="Nama Bank / E-Wallet"
                onChange={(e) => {
                  const next = [...(form.paymentInfo.accounts || [])];
                  next[idx] = { ...next[idx], bankName: e.target.value };
                  setForm({ ...form, paymentInfo: { ...form.paymentInfo, accounts: next } });
                }}
                className="sm:col-span-3 px-3 py-2 text-xs border border-neutral-300 rounded-md"
              />
              <input
                type="text"
                value={acc.accountNumber}
                placeholder="Nomor Rekening"
                onChange={(e) => {
                  const next = [...(form.paymentInfo.accounts || [])];
                  next[idx] = { ...next[idx], accountNumber: e.target.value };
                  setForm({ ...form, paymentInfo: { ...form.paymentInfo, accounts: next } });
                }}
                className="sm:col-span-4 px-3 py-2 text-xs border border-neutral-300 rounded-md font-mono"
              />
              <input
                type="text"
                value={acc.accountHolder}
                placeholder="Atas Nama"
                onChange={(e) => {
                  const next = [...(form.paymentInfo.accounts || [])];
                  next[idx] = { ...next[idx], accountHolder: e.target.value };
                  setForm({ ...form, paymentInfo: { ...form.paymentInfo, accounts: next } });
                }}
                className="sm:col-span-4 px-3 py-2 text-xs border border-neutral-300 rounded-md"
              />
              <button
                type="button"
                onClick={() => {
                  const next = (form.paymentInfo.accounts || []).filter((_, i) => i !== idx);
                  setForm({ ...form, paymentInfo: { ...form.paymentInfo, accounts: next } });
                }}
                aria-label="Hapus rekening"
                className="sm:col-span-1 p-2 text-neutral-400 hover:text-[#E5242B] cursor-pointer justify-self-end"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>

        <div className="space-y-1">
          <label className="text-xs font-semibold">Instruksi Donasi</label>
          <textarea
            rows={2}
            value={form.paymentInfo.instructions}
            onChange={(e) =>
              setForm({
                ...form,
                paymentInfo: { ...form.paymentInfo, instructions: e.target.value },
              })
            }
            className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
          />
        </div>

        <div className="pt-3 border-t border-neutral-200">
          <p className="text-xs font-semibold text-neutral-600 mb-2">
            Tambahan Data Historis Terverifikasi (ditambahkan ke hitungan database langsung)
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {[
              { key: 'extraActivities', label: '+ Kegiatan' },
              { key: 'extraVolunteers', label: '+ Relawan' },
              { key: 'extraDonors', label: '+ Donatur' },
              { key: 'extraPartners', label: '+ Mitra' },
              { key: 'extraProgramsCompleted', label: '+ Program Selesai' },
            ].map((item) => (
              <div key={item.key} className="space-y-1">
                <label className="text-[11px] font-medium text-neutral-600">
                  {item.label}
                </label>
                <input
                  type="number"
                  min={0}
                  value={form.baselineStats[item.key as keyof typeof form.baselineStats]}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      baselineStats: {
                        ...form.baselineStats,
                        [item.key]: Number(e.target.value) || 0,
                      },
                    })
                  }
                  className="w-full px-2.5 py-1.5 text-sm border border-neutral-300 rounded-md font-mono"
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      <button
        type="submit"
        disabled={saving}
        className="px-6 py-3 rounded-md bg-[#F9C928] hover:bg-[#e5b61f] text-[#171717] text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
      >
        <Save className="w-4 h-4" />
        <span>{saving ? 'Menyimpan...' : 'Simpan Pengaturan Organisasi'}</span>
      </button>
    </form>
  );
}

function parseContactLines(raw: string): ProgramContactPerson[] {
  return raw
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [namePart, phonePart] = line.split('|').map((s) => s.trim());
      return { name: namePart || '', whatsapp: phonePart || '' };
    })
    .filter((c) => Boolean(c.name));
}

export function OrgStructureTab({ token, data, onRefresh, notify }: TabProps) {
  const [name, setName] = useState('');
  const [roleTitle, setRoleTitle] = useState('');
  const [division, setDivision] = useState('');
  const [parentId, setParentId] = useState<string>('');
  const [photoUrl, setPhotoUrl] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [bio, setBio] = useState('');

  // PJ Program state
  const [pjProgramName, setPjProgramName] = useState('');
  const [pjCategoryTag, setPjCategoryTag] = useState('');
  const [pjCoverImage, setPjCoverImage] = useState('');
  const [pjDescription, setPjDescription] = useState('');
  const [pjContactsText, setPjContactsText] = useState('');
  const [editingPjId, setEditingPjId] = useState<string | null>(null);

  const handleUpload = async (file: File) => {
    try {
      const res = await uploadFileToServer(token, file, true);
      setPhotoUrl(res.url);
      notify('Foto pengurus berhasil diunggah.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Upload gagal.', true);
    }
  };

  const handleUploadPjCover = async (file: File) => {
    try {
      const res = await uploadFileToServer(token, file, true);
      setPjCoverImage(res.url);
      notify('Foto cover program berhasil diunggah.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Upload cover gagal.', true);
    }
  };

  const handleAdd = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const contacts: ProgramContactPerson[] = whatsapp.trim()
        ? [{ name: name.trim(), whatsapp: whatsapp.trim() }]
        : [];
      await adminRequest<OrgMember>(token, '/api/admin/org-members', {
        method: 'POST',
        body: {
          name,
          roleTitle,
          division,
          parentId: parentId || null,
          photoUrl,
          bio,
          order: data.orgMembers.length + 1,
          isDummy: false,
          contacts,
        },
      });
      setName('');
      setRoleTitle('');
      setDivision('');
      setWhatsapp('');
      setBio('');
      setPhotoUrl('');
      await onRefresh();
      notify('Pengurus baru ditambahkan ke struktur organisasi.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Gagal menambah pengurus.', true);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await adminRequest(token, `/api/admin/org-members/${id}`, { method: 'DELETE' });
      await onRefresh();
      notify('Pengurus dihapus dari struktur.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Gagal menghapus.', true);
    }
  };

  const handleSavePj = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const contacts = parseContactLines(pjContactsText);
      const payload = {
        programName: pjProgramName,
        categoryTag: pjCategoryTag || 'Program KPA',
        coverImage: pjCoverImage,
        description: pjDescription,
        contacts,
      };
      if (editingPjId) {
        await adminRequest<ProgramCoordinator>(
          token,
          `/api/admin/program-coordinators/${editingPjId}`,
          { method: 'PUT', body: payload }
        );
        notify('Informasi PJ Program & kontak WA berhasil diperbarui.');
      } else {
        await adminRequest<ProgramCoordinator>(token, '/api/admin/program-coordinators', {
          method: 'POST',
          body: {
            ...payload,
            order: (data.programCoordinators?.length || 0) + 1,
          },
        });
        notify('PJ Program baru berhasil ditambahkan.');
      }
      setEditingPjId(null);
      setPjProgramName('');
      setPjCategoryTag('');
      setPjCoverImage('');
      setPjDescription('');
      setPjContactsText('');
      await onRefresh();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Gagal menyimpan PJ Program.', true);
    }
  };

  const handleDeletePj = async (id: string) => {
    try {
      await adminRequest(token, `/api/admin/program-coordinators/${id}`, { method: 'DELETE' });
      await onRefresh();
      notify('PJ Program dihapus.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Gagal menghapus PJ Program.', true);
    }
  };

  return (
    <div className="space-y-8">
      <div className="space-y-6">
        <form
          onSubmit={handleAdd}
          className="p-6 rounded-xl border border-neutral-200 bg-white space-y-4"
        >
          <h2 className="text-lg font-bold text-[#171717]">Tambah Pengurus / Bidang</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              type="text"
              required
              placeholder="Nama Pengurus"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="px-3 py-2 text-sm border border-neutral-300 rounded-md"
            />
            <input
              type="text"
              required
              placeholder="Jabatan (Contoh: Sekretaris)"
              value={roleTitle}
              onChange={(e) => setRoleTitle(e.target.value)}
              className="px-3 py-2 text-sm border border-neutral-300 rounded-md"
            />
            <input
              type="text"
              required
              placeholder="Divisi / Bidang (Contoh: Divisi Public Relation)"
              value={division}
              onChange={(e) => setDivision(e.target.value)}
              className="px-3 py-2 text-sm border border-neutral-300 rounded-md"
            />
            <select
              value={parentId}
              onChange={(e) => setParentId(e.target.value)}
              className="px-3 py-2 text-sm border border-neutral-300 rounded-md bg-white"
            >
              <option value="">Pimpinan Puncak (Root)</option>
              {data.orgMembers.map((m) => (
                <option key={m.id} value={m.id}>
                  Di bawah: {m.name} ({m.roleTitle})
                </option>
              ))}
            </select>
            <input
              type="text"
              placeholder="Nomor WhatsApp (opsional, cth: +62 812-xxxx-xxxx)"
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              className="px-3 py-2 text-sm border border-neutral-300 rounded-md font-mono sm:col-span-2"
            />
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <input
              type="text"
              placeholder="URL Foto (opsional)"
              value={photoUrl}
              onChange={(e) => setPhotoUrl(e.target.value)}
              className="flex-1 px-3 py-2 text-sm border border-neutral-300 rounded-md"
            />
            <label className="px-3 py-2 rounded-md border border-neutral-300 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer hover:bg-neutral-50">
              <Upload className="w-3.5 h-3.5" />
              <span>Upload Foto</span>
              <input
                type="file"
                accept="image/*"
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
            placeholder="Tugas singkat / profil"
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
          />
          <button
            type="submit"
            className="px-5 py-2.5 rounded-md bg-[#171717] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah ke Bagan Struktur</span>
          </button>
        </form>

        <div className="rounded-xl border border-neutral-200 bg-white divide-y divide-neutral-200">
          {data.orgMembers.map((m) => (
            <div key={m.id} className="p-4 flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-bold text-[#171717]">
                  {m.name} {m.isDummy ? '(Preview)' : ''}
                </p>
                <p className="text-xs text-neutral-600">
                  {m.roleTitle} · {m.division}
                </p>
                {m.contacts && m.contacts.length > 0 && (
                  <p className="text-xs font-mono text-[#009B50] mt-0.5">
                    WA: {m.contacts.map((c) => c.whatsapp).join(' · ')}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => handleDelete(m.id)}
                className="p-2 text-neutral-500 hover:text-[#E5242B] cursor-pointer"
                aria-label={`Hapus ${m.name}`}
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Kelola PJ Program KPA & Kontak WhatsApp */}
      <div className="space-y-4 pt-6 border-t border-neutral-200">
        <form
          onSubmit={handleSavePj}
          className="p-6 rounded-xl border border-neutral-200 bg-white space-y-4"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-[#171717]">
              {editingPjId ? 'Edit PJ Program & Kontak WA' : 'Tambah PJ Program KPA'}
            </h2>
            {editingPjId && (
              <button
                type="button"
                onClick={() => {
                  setEditingPjId(null);
                  setPjProgramName('');
                  setPjCategoryTag('');
                  setPjCoverImage('');
                  setPjDescription('');
                  setPjContactsText('');
                }}
                className="text-xs font-semibold text-neutral-500 hover:text-[#171717] cursor-pointer"
              >
                Batal Edit
              </button>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input
              type="text"
              required
              placeholder="Nama Program (cth: OTA DYP)"
              value={pjProgramName}
              onChange={(e) => setPjProgramName(e.target.value)}
              className="px-3 py-2 text-sm border border-neutral-300 rounded-md"
            />
            <input
              type="text"
              placeholder="Kategori Program (cth: Pendidikan & Santunan)"
              value={pjCategoryTag}
              onChange={(e) => setPjCategoryTag(e.target.value)}
              className="px-3 py-2 text-sm border border-neutral-300 rounded-md"
            />
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <input
              type="text"
              placeholder="URL / Path Foto Cover Program (opsional)"
              value={pjCoverImage}
              onChange={(e) => setPjCoverImage(e.target.value)}
              className="flex-1 px-3 py-2 text-sm border border-neutral-300 rounded-md"
            />
            <label className="px-3 py-2 rounded-md border border-neutral-300 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer hover:bg-neutral-50">
              <Upload className="w-3.5 h-3.5" />
              <span>Upload Cover Program</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleUploadPjCover(f);
                }}
              />
            </label>
          </div>
          <input
            type="text"
            placeholder="Keterangan singkat program"
            value={pjDescription}
            onChange={(e) => setPjDescription(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
          />
          <div className="space-y-1">
            <label className="text-xs font-semibold text-neutral-700">
              Daftar Kontak PJ (1 baris per orang, format: Nama | +62 8xx-xxxx-xxxx)
            </label>
            <textarea
              rows={3}
              required
              placeholder="Nurul Devanni | +62 813-6825-2683"
              value={pjContactsText}
              onChange={(e) => setPjContactsText(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md font-mono"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 rounded-md bg-[#009B50] hover:bg-[#008243] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>{editingPjId ? 'Simpan Perubahan PJ' : 'Tambah PJ Program'}</span>
          </button>
        </form>

        <div className="rounded-xl border border-neutral-200 bg-white divide-y divide-neutral-200">
          {(data.programCoordinators || []).map((pj) => (
            <div key={pj.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <p className="text-sm font-bold text-[#171717]">
                  {pj.programName} <span className="text-xs font-normal text-neutral-500">· {pj.categoryTag}</span>
                </p>
                <div className="flex flex-wrap gap-2 text-xs text-neutral-700">
                  {pj.contacts.map((c) => (
                    <span key={`${pj.id}-${c.name}`} className="inline-flex items-center gap-1">
                      <MessageCircle className="w-3 h-3 text-[#009B50]" />
                      <span className="font-medium">{c.name}</span>
                      <span className="font-mono text-neutral-500">({c.whatsapp})</span>
                    </span>
                  ))}
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setEditingPjId(pj.id);
                    setPjProgramName(pj.programName);
                    setPjCategoryTag(pj.categoryTag);
                    setPjCoverImage(pj.coverImage || '');
                    setPjDescription(pj.description);
                    setPjContactsText(
                      pj.contacts.map((c) => `${c.name} | ${c.whatsapp}`).join('\n')
                    );
                  }}
                  className="px-3 py-1.5 rounded border border-neutral-300 text-xs font-semibold hover:border-[#171717] cursor-pointer"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDeletePj(pj.id)}
                  className="p-2 text-neutral-500 hover:text-[#E5242B] cursor-pointer"
                  aria-label={`Hapus ${pj.programName}`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function WakafOrbitTab({ token, data, onRefresh, notify }: TabProps) {
  const [form, setForm] = useState<WakafOrbitContent>(data.wakafOrbit);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await adminRequest(token, '/api/admin/wakaf-orbit', {
        method: 'PUT',
        body: { ...form, isDummy: false },
      });
      await onRefresh();
      notify('Konten Sinergi Wakaf Orbit KPA berhasil diperbarui.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Gagal menyimpan Wakaf Orbit.', true);
    }
  };

  return (
    <form
      onSubmit={handleSave}
      className="p-6 rounded-xl border border-neutral-200 bg-white space-y-4"
    >
      <h2 className="text-lg font-bold text-[#171717]">Kelola Sinergi Wakaf Orbit KPA</h2>
      <div className="space-y-1">
        <label className="text-xs font-semibold">Judul Program</label>
        <input
          type="text"
          value={form.headline}
          onChange={(e) => setForm({ ...form, headline: e.target.value })}
          className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
        />
      </div>
      <div className="space-y-1">
        <label className="text-xs font-semibold">Subjudul</label>
        <input
          type="text"
          value={form.subheadline}
          onChange={(e) => setForm({ ...form, subheadline: e.target.value })}
          className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
        />
      </div>
      <div className="space-y-1">
        <label className="text-xs font-semibold">Penjelasan Program</label>
        <textarea
          rows={4}
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
        />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1">
          <label className="text-xs font-semibold">Narahubung</label>
          <input
            type="text"
            value={form.contactPerson}
            onChange={(e) => setForm({ ...form, contactPerson: e.target.value })}
            className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
          />
        </div>
        <div className="space-y-1">
          <label className="text-xs font-semibold">Pesan Otomatis WhatsApp</label>
          <input
            type="text"
            value={form.whatsappConsultMessage}
            onChange={(e) => setForm({ ...form, whatsappConsultMessage: e.target.value })}
            className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
          />
        </div>
      </div>
      <button
        type="submit"
        className="px-5 py-2.5 rounded-md bg-[#F9C928] hover:bg-[#e5b61f] text-[#171717] text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
      >
        <Save className="w-4 h-4" />
        <span>Simpan Perubahan Wakaf Orbit</span>
      </button>
    </form>
  );
}

export function StoriesAwardsInstagramTab({ token, data, onRefresh, notify }: TabProps) {
  const [storyTitle, setStoryTitle] = useState('');
  const [storyProgram, setStoryProgram] = useState('');
  const [storyMetric, setStoryMetric] = useState('');
  const [storyNarrative, setStoryNarrative] = useState('');
  const [storyQuote, setStoryQuote] = useState('');
  const [storyName, setStoryName] = useState('');
  const [storyRole, setStoryRole] = useState('');

  const [awardTitle, setAwardTitle] = useState('');
  const [awardIssuer, setAwardIssuer] = useState('');
  const [awardYear, setAwardYear] = useState('2025');
  const [awardDesc, setAwardDesc] = useState('');

  const [igUrl, setIgUrl] = useState(data.profile.instagramUrl);
  const [igMediaUrl, setIgMediaUrl] = useState('');
  const [igType, setIgType] = useState<'photo' | 'video' | 'reels'>('photo');
  const [igCaption, setIgCaption] = useState('');

  const [fbUrl, setFbUrl] = useState(
    data.profile.facebookUrl || 'https://www.facebook.com/KPAKotaTangerang'
  );
  const [fbMediaUrl, setFbMediaUrl] = useState('');
  const [fbType, setFbType] = useState<'photo' | 'video' | 'article'>('photo');
  const [fbCaption, setFbCaption] = useState('');

  const [newsTitle, setNewsTitle] = useState('');
  const [newsSource, setNewsSource] = useState('Adara Relief International');
  const [newsUrl, setNewsUrl] = useState('');
  const [newsDate, setNewsDate] = useState(new Date().toISOString().slice(0, 10));
  const [newsCover, setNewsCover] = useState('');
  const [newsSummary, setNewsSummary] = useState('');
  const [syncingNews, setSyncingNews] = useState(false);

  const addStory = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await adminRequest<SuccessStory>(token, '/api/admin/stories', {
        method: 'POST',
        body: {
          title: storyTitle,
          programName: storyProgram,
          impactMetric: storyMetric,
          narrative: storyNarrative,
          beneficiaryQuote: storyQuote,
          beneficiaryName: storyName,
          beneficiaryRole: storyRole,
          coverImage: '/src/assets/images/success_story_impact_1796451599292.jpg',
          isDummy: false,
        },
      });
      setStoryTitle('');
      setStoryNarrative('');
      setStoryQuote('');
      await onRefresh();
      notify('Success story berhasil ditambahkan.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Gagal menambah story.', true);
    }
  };

  const addAward = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await adminRequest<Award>(token, '/api/admin/awards', {
        method: 'POST',
        body: {
          title: awardTitle,
          issuer: awardIssuer,
          year: awardYear,
          description: awardDesc,
          imageUrl: '/src/assets/images/sinergi_wakaf_orbit_1796451598769.jpg',
          isDummy: false,
        },
      });
      setAwardTitle('');
      setAwardIssuer('');
      setAwardDesc('');
      await onRefresh();
      notify('Penghargaan berhasil ditambahkan.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Gagal menambah penghargaan.', true);
    }
  };

  const handleIgMediaUpload = async (file: File) => {
    try {
      const res = await uploadFileToServer(token, file, true);
      setIgMediaUrl(res.url);
      notify('Media Instagram berhasil diunggah.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Gagal upload.', true);
    }
  };

  const addIgPost = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await adminRequest<InstagramPost>(token, '/api/admin/instagram', {
        method: 'POST',
        body: {
          postUrl: igUrl,
          mediaType: igType,
          mediaUrl: igMediaUrl || '/src/assets/images/hero_alaqsha_tangerang_1796451597494.jpg',
          caption: igCaption,
          isDummy: false,
        },
      });
      setIgCaption('');
      setIgMediaUrl('');
      await onRefresh();
      notify('Postingan feed Instagram berhasil ditambahkan.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Gagal menambah feed IG.', true);
    }
  };

  const handleFbMediaUpload = async (file: File) => {
    try {
      const res = await uploadFileToServer(token, file, true);
      setFbMediaUrl(res.url);
      notify('Media Facebook berhasil diunggah.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Gagal upload.', true);
    }
  };

  const addFbPost = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await adminRequest<FacebookPost>(token, '/api/admin/facebook', {
        method: 'POST',
        body: {
          postUrl: fbUrl,
          mediaType: fbType,
          mediaUrl: fbMediaUrl || '/assets/aistudio/image_34082366.png',
          caption: fbCaption,
          isDummy: false,
        },
      });
      setFbCaption('');
      setFbMediaUrl('');
      await onRefresh();
      notify('Postingan Fanpage Facebook berhasil ditambahkan.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Gagal menambah feed Facebook.', true);
    }
  };

  const syncAdaraNews = async () => {
    setSyncingNews(true);
    try {
      const res = await adminRequest<{ addedCount: number }>(
        token,
        '/api/admin/news/sync-adara',
        { method: 'POST' }
      );
      await onRefresh();
      notify(
        res.addedCount > 0
          ? `${res.addedCount} berita terbaru dari adararelief.com berhasil disinkronkan.`
          : 'Berita dari adararelief.com sudah mutakhir.'
      );
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Gagal menyinkronkan berita Adara.', true);
    } finally {
      setSyncingNews(false);
    }
  };

  const addNewsArticle = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await adminRequest<NewsArticle>(token, '/api/admin/news', {
        method: 'POST',
        body: {
          title: newsTitle,
          sourceName: newsSource,
          articleUrl: newsUrl,
          publishedAt: newsDate,
          coverImage: newsCover,
          summary: newsSummary,
        },
      });
      setNewsTitle('');
      setNewsUrl('');
      setNewsCover('');
      setNewsSummary('');
      await onRefresh();
      notify('Berita & liputan media berhasil ditambahkan.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Gagal menambah berita.', true);
    }
  };

  return (
    <div className="space-y-8">
      {/* Success Stories */}
      <div className="p-6 rounded-xl border border-neutral-200 bg-white space-y-4">
        <h2 className="text-lg font-bold text-[#171717]">Kelola Success Story</h2>
        <form onSubmit={addStory} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              required
              placeholder="Judul Kisah"
              value={storyTitle}
              onChange={(e) => setStoryTitle(e.target.value)}
              className="px-3 py-2 text-sm border border-neutral-300 rounded-md"
            />
            <input
              required
              placeholder="Nama Program"
              value={storyProgram}
              onChange={(e) => setStoryProgram(e.target.value)}
              className="px-3 py-2 text-sm border border-neutral-300 rounded-md"
            />
            <input
              required
              placeholder="Metrik Dampak (cth: 200 Keluarga)"
              value={storyMetric}
              onChange={(e) => setStoryMetric(e.target.value)}
              className="px-3 py-2 text-sm border border-neutral-300 rounded-md"
            />
          </div>
          <textarea
            required
            rows={2}
            placeholder="Narasi dampak kegiatan"
            value={storyNarrative}
            onChange={(e) => setStoryNarrative(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
          />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              required
              placeholder="Kutipan Testimoni"
              value={storyQuote}
              onChange={(e) => setStoryQuote(e.target.value)}
              className="px-3 py-2 text-sm border border-neutral-300 rounded-md"
            />
            <input
              required
              placeholder="Nama Pemberi Testimoni"
              value={storyName}
              onChange={(e) => setStoryName(e.target.value)}
              className="px-3 py-2 text-sm border border-neutral-300 rounded-md"
            />
            <input
              required
              placeholder="Peran / Jabatan"
              value={storyRole}
              onChange={(e) => setStoryRole(e.target.value)}
              className="px-3 py-2 text-sm border border-neutral-300 rounded-md"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 rounded-md bg-[#171717] text-white text-xs font-semibold cursor-pointer"
          >
            + Tambah Success Story
          </button>
        </form>
        <div className="divide-y divide-neutral-100 pt-2">
          {data.successStories.map((s) => (
            <div key={s.id} className="py-2.5 flex items-center justify-between gap-4">
              <span className="text-xs font-semibold text-[#171717]">
                {s.title} {s.isDummy ? '(Preview)' : ''}
              </span>
              <button
                type="button"
                onClick={async () => {
                  await adminRequest(token, `/api/admin/stories/${s.id}`, { method: 'DELETE' });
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

      {/* Penghargaan */}
      <div className="p-6 rounded-xl border border-neutral-200 bg-white space-y-4">
        <h2 className="text-lg font-bold text-[#171717]">Kelola Penghargaan</h2>
        <form onSubmit={addAward} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <input
            required
            placeholder="Judul Penghargaan"
            value={awardTitle}
            onChange={(e) => setAwardTitle(e.target.value)}
            className="px-3 py-2 text-sm border border-neutral-300 rounded-md sm:col-span-2"
          />
          <input
            required
            placeholder="Pemberi Apresiasi"
            value={awardIssuer}
            onChange={(e) => setAwardIssuer(e.target.value)}
            className="px-3 py-2 text-sm border border-neutral-300 rounded-md"
          />
          <input
            required
            placeholder="Tahun"
            value={awardYear}
            onChange={(e) => setAwardYear(e.target.value)}
            className="px-3 py-2 text-sm border border-neutral-300 rounded-md"
          />
          <input
            required
            placeholder="Deskripsi singkat"
            value={awardDesc}
            onChange={(e) => setAwardDesc(e.target.value)}
            className="px-3 py-2 text-sm border border-neutral-300 rounded-md sm:col-span-3"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-md bg-[#171717] text-white text-xs font-semibold cursor-pointer"
          >
            + Tambah Penghargaan
          </button>
        </form>
        <div className="divide-y divide-neutral-100">
          {data.awards.map((a) => (
            <div key={a.id} className="py-2.5 flex items-center justify-between gap-4">
              <span className="text-xs font-semibold text-[#171717]">
                {a.title} ({a.year})
              </span>
              <button
                type="button"
                onClick={async () => {
                  await adminRequest(token, `/api/admin/awards/${a.id}`, { method: 'DELETE' });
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

      {/* Instagram Feed */}
      <div className="p-6 rounded-xl border border-neutral-200 bg-white space-y-4">
        <h2 className="text-lg font-bold text-[#171717]">
          Kelola Feed Instagram (@kpakotatangerang)
        </h2>
        <form onSubmit={addIgPost} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="url"
              required
              placeholder="URL Posting Instagram"
              value={igUrl}
              onChange={(e) => setIgUrl(e.target.value)}
              className="px-3 py-2 text-sm border border-neutral-300 rounded-md"
            />
            <select
              value={igType}
              onChange={(e) => setIgType(e.target.value as 'photo' | 'video' | 'reels')}
              className="px-3 py-2 text-sm border border-neutral-300 rounded-md bg-white"
            >
              <option value="photo">Foto</option>
              <option value="reels">Reels</option>
              <option value="video">Video</option>
            </select>
            <label className="px-3 py-2 rounded-md border border-neutral-300 text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer hover:bg-neutral-50">
              <Upload className="w-3.5 h-3.5" />
              <span>{igMediaUrl ? 'Media Terunggah ✓' : 'Upload Foto/Video'}</span>
              <input
                type="file"
                accept="image/*,video/mp4"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleIgMediaUpload(f);
                }}
              />
            </label>
          </div>
          <input
            type="text"
            required
            placeholder="Caption posting Instagram"
            value={igCaption}
            onChange={(e) => setIgCaption(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-md bg-[#171717] text-white text-xs font-semibold cursor-pointer"
          >
            + Tambah ke Grid Instagram
          </button>
        </form>
        <div className="divide-y divide-neutral-100">
          {(data.instagramPosts || []).map((p) => (
            <div key={p.id} className="py-2.5 flex items-center justify-between gap-4">
              <span className="text-xs text-[#171717] line-clamp-1">{p.caption}</span>
              <button
                type="button"
                onClick={async () => {
                  await adminRequest(token, `/api/admin/instagram/${p.id}`, {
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

      {/* Facebook Fanpage Feed */}
      <div className="p-6 rounded-xl border border-neutral-200 bg-white space-y-4">
        <h2 className="text-lg font-bold text-[#171717]">
          Kelola Feed Fanpage Facebook (KPAKotaTangerang)
        </h2>
        <form onSubmit={addFbPost} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="url"
              required
              placeholder="URL Postingan Fanpage Facebook"
              value={fbUrl}
              onChange={(e) => setFbUrl(e.target.value)}
              className="px-3 py-2 text-sm border border-neutral-300 rounded-md"
            />
            <select
              value={fbType}
              onChange={(e) => setFbType(e.target.value as 'photo' | 'video' | 'article')}
              className="px-3 py-2 text-sm border border-neutral-300 rounded-md bg-white"
            >
              <option value="photo">Foto</option>
              <option value="video">Video</option>
              <option value="article">Artikel / Status</option>
            </select>
            <label className="px-3 py-2 rounded-md border border-neutral-300 text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer hover:bg-neutral-50">
              <Upload className="w-3.5 h-3.5" />
              <span>{fbMediaUrl ? 'Media Terunggah ✓' : 'Upload Foto/Video'}</span>
              <input
                type="file"
                accept="image/*,video/mp4"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleFbMediaUpload(f);
                }}
              />
            </label>
          </div>
          <input
            type="text"
            required
            placeholder="Caption postingan Fanpage Facebook"
            value={fbCaption}
            onChange={(e) => setFbCaption(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-md bg-[#171717] text-white text-xs font-semibold cursor-pointer"
          >
            + Tambah ke Grid Fanpage Facebook
          </button>
        </form>
        <div className="divide-y divide-neutral-100">
          {(data.facebookPosts || []).map((p) => (
            <div key={p.id} className="py-2.5 flex items-center justify-between gap-4">
              <span className="text-xs text-[#171717] line-clamp-1">{p.caption}</span>
              <button
                type="button"
                onClick={async () => {
                  await adminRequest(token, `/api/admin/facebook/${p.id}`, {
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

      {/* Berita & Liputan Media (Adara Relief & Sumber Lain) */}
      <div className="p-6 rounded-xl border border-neutral-200 bg-white space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-[#171717]">
              Kelola Berita & Liputan Media (Adara Relief & Sumber Lain)
            </h2>
            <p className="text-xs text-neutral-500 mt-0.5">
              Menampilkan maksimal 3 berita teratas di Beranda dan halaman Adara Relief.
            </p>
          </div>
          <button
            type="button"
            onClick={syncAdaraNews}
            disabled={syncingNews}
            className="px-4 py-2 rounded-md bg-[#00A9B5] hover:bg-[#008d97] disabled:opacity-60 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${syncingNews ? 'animate-spin' : ''}`} />
            <span>
              {syncingNews ? 'Menyinkronkan...' : 'Sinkronkan Berita dari adararelief.com'}
            </span>
          </button>
        </div>

        <form onSubmit={addNewsArticle} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              required
              placeholder="Judul Berita"
              value={newsTitle}
              onChange={(e) => setNewsTitle(e.target.value)}
              className="px-3 py-2 text-sm border border-neutral-300 rounded-md sm:col-span-2"
            />
            <input
              type="text"
              required
              placeholder="Nama Media / Sumber"
              value={newsSource}
              onChange={(e) => setNewsSource(e.target.value)}
              className="px-3 py-2 text-sm border border-neutral-300 rounded-md"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="url"
              required
              placeholder="URL Artikel Berita (https://...)"
              value={newsUrl}
              onChange={(e) => setNewsUrl(e.target.value)}
              className="px-3 py-2 text-sm border border-neutral-300 rounded-md"
            />
            <input
              type="url"
              placeholder="URL Gambar Sampul (opsional)"
              value={newsCover}
              onChange={(e) => setNewsCover(e.target.value)}
              className="px-3 py-2 text-sm border border-neutral-300 rounded-md"
            />
            <input
              type="date"
              required
              value={newsDate}
              onChange={(e) => setNewsDate(e.target.value)}
              className="px-3 py-2 text-sm border border-neutral-300 rounded-md"
            />
          </div>
          <textarea
            required
            rows={2}
            placeholder="Ringkasan singkat berita tentang KPA Kota Tangerang"
            value={newsSummary}
            onChange={(e) => setNewsSummary(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-md bg-[#171717] text-white text-xs font-semibold cursor-pointer"
          >
            + Tambah Berita Liputan
          </button>
        </form>

        <div className="divide-y divide-neutral-100">
          {(data.newsArticles || []).map((n) => (
            <div key={n.id} className="py-3 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#171717] truncate">{n.title}</p>
                <p className="text-xs text-neutral-500 truncate">
                  {n.sourceName} · {n.publishedAt}
                </p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <a
                  href={n.articleUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-neutral-400 hover:text-[#00828b]"
                  title="Buka artikel"
                >
                  <ExternalLink className="w-4 h-4" />
                </a>
                <button
                  type="button"
                  onClick={async () => {
                    await adminRequest(token, `/api/admin/news/${n.id}`, {
                      method: 'DELETE',
                    });
                    await onRefresh();
                  }}
                  className="text-neutral-400 hover:text-[#E5242B] cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
