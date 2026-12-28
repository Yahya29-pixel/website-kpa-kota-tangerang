import { useMemo, useState } from 'react';
import {
  Download,
  Eye,
  Info,
  MessageCircle,
  Search,
  Trash2,
  UserCheck,
  Users,
} from 'lucide-react';
import type { AdminOverviewPayload } from '../../lib/api.ts';
import { adminRequest } from '../../lib/api.ts';
import type { UserRole } from '../../types.ts';
import { buildWhatsAppUrl } from '../../lib/format.ts';

interface AdminVisitorsTabProps {
  token: string;
  data: AdminOverviewPayload;
  onRefresh: () => Promise<void>;
  notify: (msg: string, isError?: boolean) => void;
  currentRole: UserRole;
}

function escapeCsvCell(raw: string): string {
  const safe = raw ?? '';
  // Prevent CSV formula injection
  const neutralized = /^[=+\-@\t\r]/.test(safe) ? `'${safe}` : safe;
  return `"${neutralized.replace(/"/g, '""')}"`;
}

function getLast7DaysWib(): Array<{ key: string; label: string }> {
  const items: Array<{ key: string; label: string }> = [];
  const baseMs = Date.now() + 7 * 60 * 60 * 1000;
  for (let i = 6; i >= 0; i -= 1) {
    const d = new Date(baseMs - i * 86_400_000);
    const key = d.toISOString().slice(0, 10);
    const label = `${key.slice(8, 10)}/${key.slice(5, 7)}`;
    items.push({ key, label });
  }
  return items;
}

function formatDateTimeId(iso: string | null): string {
  if (!iso) return '-';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(d);
}

export function AdminVisitorsTab({
  token,
  data,
  onRefresh,
  notify,
  currentRole,
}: AdminVisitorsTabProps) {
  const [search, setSearch] = useState('');
  const [sourceFilter, setSourceFilter] = useState('Semua');

  const stats = data.visitorStats || {
    totalVisits: 0,
    uniqueVisitors: 0,
    todayVisits: 0,
    lastVisitAt: null,
    dailyCounts: {},
  };
  const contacts = data.visitorContacts || [];

  const filteredContacts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return contacts.filter((c) => {
      const matchSource = sourceFilter === 'Semua' || c.source === sourceFilter;
      const matchQuery =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.whatsapp.toLowerCase().includes(q) ||
        c.message.toLowerCase().includes(q);
      return matchSource && matchQuery;
    });
  }, [contacts, search, sourceFilter]);

  const last7Days = useMemo(() => {
    const days = getLast7DaysWib();
    return days.map((day) => ({
      ...day,
      count: stats.dailyCounts?.[day.key] || 0,
    }));
  }, [stats.dailyCounts]);

  const maxDailyCount = Math.max(1, ...last7Days.map((d) => d.count));

  const handleDelete = async (id: string, name: string) => {
    try {
      await adminRequest(token, `/api/admin/visitor-contacts/${id}`, {
        method: 'DELETE',
      });
      await onRefresh();
      notify(`Kontak "${name}" dihapus dari log pengunjung.`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Gagal menghapus kontak.', true);
    }
  };

  const handleExportCsv = () => {
    const header = ['Nama', 'No. WhatsApp', 'Sumber', 'Catatan', 'Waktu'];
    const rows = filteredContacts.map((c) => [
      escapeCsvCell(c.name),
      escapeCsvCell(c.whatsapp),
      escapeCsvCell(c.source),
      escapeCsvCell(c.message),
      escapeCsvCell(formatDateTimeId(c.submittedAt)),
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `kontak-wa-pengunjung-kpa-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const uniqueSources = ['Semua', ...Array.from(new Set(contacts.map((c) => c.source)))];
  const canDelete = currentRole === 'super_admin' || currentRole === 'admin';

  return (
    <div className="space-y-6">
      {/* KPI Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-xl bg-white border border-neutral-200 space-y-1.5">
          <div className="flex items-center justify-between text-neutral-500">
            <span className="text-xs font-medium">Total Kunjungan</span>
            <Eye className="w-4 h-4 text-[#009B50]" />
          </div>
          <p className="font-mono text-2xl font-bold text-[#171717] tabular-nums">
            {stats.totalVisits}
          </p>
        </div>

        <div className="p-5 rounded-xl bg-white border border-neutral-200 space-y-1.5">
          <div className="flex items-center justify-between text-neutral-500">
            <span className="text-xs font-medium">Pengunjung Unik</span>
            <Users className="w-4 h-4 text-[#171717]" />
          </div>
          <p className="font-mono text-2xl font-bold text-[#171717] tabular-nums">
            {stats.uniqueVisitors}
          </p>
        </div>

        <div className="p-5 rounded-xl bg-white border border-neutral-200 space-y-1.5">
          <div className="flex items-center justify-between text-neutral-500">
            <span className="text-xs font-medium">Kunjungan Hari Ini</span>
            <Eye className="w-4 h-4 text-[#F9C928]" />
          </div>
          <p className="font-mono text-2xl font-bold text-[#171717] tabular-nums">
            {stats.todayVisits}
          </p>
        </div>

        <div className="p-5 rounded-xl bg-white border border-neutral-200 space-y-1.5">
          <div className="flex items-center justify-between text-neutral-500">
            <span className="text-xs font-medium">No. WA Tercatat</span>
            <UserCheck className="w-4 h-4 text-[#009B50]" />
          </div>
          <p className="font-mono text-2xl font-bold text-[#171717] tabular-nums">
            {contacts.length}
          </p>
        </div>
      </div>

      {/* Privacy Transparency Notice */}
      <div className="p-4 rounded-xl bg-neutral-50 border border-neutral-200 flex items-start gap-3">
        <Info className="w-4 h-4 text-[#009B50] shrink-0 mt-0.5" />
        <p className="text-xs text-neutral-700 leading-relaxed">
          Jumlah kunjungan dan pengunjung unik dihitung otomatis setiap kali website dibuka
          (kunjungan terakhir: <strong>{formatDateTimeId(stats.lastVisitAt)}</strong>). Demi
          privasi dan aturan keamanan browser, nomor WhatsApp pengunjung hanya tercatat dari
          pengunjung yang secara sukarela mengisinya melalui formulir{' '}
          <strong>Buku Tamu</strong>, <strong>Pendaftaran Relawan / Pengurus</strong>, atau{' '}
          <strong>Pemesanan Store KPA</strong>.
        </p>
      </div>

      {/* 7-day Visits Bar Chart */}
      <div className="p-6 rounded-xl bg-white border border-neutral-200 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-bold text-[#171717]">
            Grafik Kunjungan 7 Hari Terakhir
          </h2>
          <span className="text-xs text-neutral-500">Zona waktu WIB</span>
        </div>
        <div className="grid grid-cols-7 gap-2 items-end h-36 pt-4">
          {last7Days.map((day) => {
            const pct = Math.max(4, Math.round((day.count / maxDailyCount) * 100));
            return (
              <div key={day.key} className="flex flex-col items-center gap-1.5 h-full justify-end">
                <span className="text-[11px] font-mono font-bold text-[#171717] tabular-nums">
                  {day.count}
                </span>
                <div className="w-full max-w-[44px] flex-1 flex items-end bg-neutral-100 rounded-md overflow-hidden">
                  <div
                    className="w-full bg-[#009B50] rounded-t-sm transition-all"
                    style={{ height: `${day.count > 0 ? pct : 3}%` }}
                  />
                </div>
                <span className="text-[10px] font-medium text-neutral-500 tabular-nums">
                  {day.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Visitor WhatsApp Table */}
      <div className="p-6 rounded-xl bg-white border border-neutral-200 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-[#171717]">
              Daftar Nomor WhatsApp Pengunjung
            </h2>
            <p className="text-xs text-neutral-500">
              Menampilkan {filteredContacts.length} dari {contacts.length} kontak tercatat.
            </p>
          </div>
          {filteredContacts.length > 0 && (
            <button
              type="button"
              onClick={handleExportCsv}
              className="px-3.5 py-2 rounded-md border border-neutral-300 hover:border-[#171717] bg-white text-xs font-semibold text-[#171717] inline-flex items-center gap-1.5 w-fit cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama, nomor WA, atau catatan..."
              className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm border border-neutral-300 rounded-md"
            />
          </div>
          <select
            value={sourceFilter}
            onChange={(e) => setSourceFilter(e.target.value)}
            className="px-3 py-2 text-xs sm:text-sm border border-neutral-300 rounded-md bg-white"
          >
            {uniqueSources.map((src) => (
              <option key={src} value={src}>
                {src === 'Semua' ? 'Semua Sumber' : src}
              </option>
            ))}
          </select>
        </div>

        {filteredContacts.length === 0 ? (
          <div className="py-10 text-center text-xs sm:text-sm text-neutral-500 border border-dashed border-neutral-200 rounded-lg">
            Belum ada nomor WhatsApp pengunjung yang tercatat sesuai filter ini.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-neutral-200 text-neutral-500 text-xs uppercase tracking-wider">
                  <th className="py-2.5 pr-4 font-semibold">Nama</th>
                  <th className="py-2.5 pr-4 font-semibold">No. WhatsApp</th>
                  <th className="py-2.5 pr-4 font-semibold">Sumber</th>
                  <th className="py-2.5 pr-4 font-semibold">Catatan</th>
                  <th className="py-2.5 pr-4 font-semibold">Waktu</th>
                  <th className="py-2.5 text-right font-semibold">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {filteredContacts.map((c) => (
                  <tr key={c.id} className="align-top">
                    <td className="py-3 pr-4 font-semibold text-[#171717] whitespace-nowrap">
                      {c.name}
                    </td>
                    <td className="py-3 pr-4 font-mono tabular-nums whitespace-nowrap">
                      {c.whatsapp}
                    </td>
                    <td className="py-3 pr-4 text-xs text-neutral-600 whitespace-nowrap">
                      {c.source}
                    </td>
                    <td className="py-3 pr-4 text-xs text-neutral-600 max-w-xs break-words">
                      {c.message || '-'}
                    </td>
                    <td className="py-3 pr-4 text-xs text-neutral-500 whitespace-nowrap">
                      {formatDateTimeId(c.submittedAt)}
                    </td>
                    <td className="py-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <a
                          href={buildWhatsAppUrl(
                            c.whatsapp,
                            `Assalamu'alaikum ${c.name}, terima kasih telah mengunjungi website KPA Kota Tangerang.`
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded bg-[#009B50] hover:bg-[#008243] text-white text-[11px] font-semibold"
                        >
                          <MessageCircle className="w-3 h-3" />
                          <span>Chat</span>
                        </a>
                        {canDelete && (
                          <button
                            type="button"
                            onClick={() => handleDelete(c.id, c.name)}
                            className="p-1.5 text-neutral-400 hover:text-[#E5242B] cursor-pointer"
                            aria-label={`Hapus kontak ${c.name}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
