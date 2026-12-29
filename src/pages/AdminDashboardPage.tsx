import { useCallback, useEffect, useState } from 'react';
import {
  Award,
  BarChart3,
  Eye,
  FileText,
  HandHeart,
  Landmark,
  LogOut,
  Settings,
  Shield,
  Users,
  Calendar,
} from 'lucide-react';
import type { PublicAdminUser } from '../types.ts';
import { adminRequest, type AdminOverviewPayload } from '../lib/api.ts';
import { AdminAuthGate } from '../components/admin/AdminAuthGate.tsx';
import {
  OrgStructureTab,
  ProfileSettingsTab,
  StoriesAwardsInstagramTab,
  WakafOrbitTab,
} from '../components/admin/AdminContentTabs.tsx';
import {
  ActivitiesAdminTab,
  DonorsVolunteersAdminTab,
  DocumentsAdminTab,
  FundraisingAdminTab,
  UsersAndSystemTab,
} from '../components/admin/AdminOperationsTabs.tsx';
import { AdminVisitorsTab } from '../components/admin/AdminVisitorsTab.tsx';

interface AdminDashboardPageProps {
  onRefreshPublic: () => Promise<void>;
  onNavigate: (path: string) => void;
}

type AdminTab =
  | 'overview'
  | 'visitors'
  | 'profile'
  | 'org'
  | 'activities'
  | 'fundraising'
  | 'donors'
  | 'wakaf'
  | 'stories'
  | 'documents'
  | 'users';

export function AdminDashboardPage({
  onRefreshPublic,
  onNavigate,
}: AdminDashboardPageProps) {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<PublicAdminUser | null>(null);
  const [adminData, setAdminData] = useState<AdminOverviewPayload | null>(null);
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [toast, setToast] = useState<{ msg: string; isError?: boolean } | null>(null);

  const notify = useCallback((msg: string, isError = false) => {
    setToast({ msg, isError });
    window.setTimeout(() => setToast(null), 4500);
  }, []);

  const loadAdminData = useCallback(async () => {
    if (!token) return;
    const overview = await adminRequest<AdminOverviewPayload>(token, '/api/admin/overview');
    setAdminData(overview);
    await onRefreshPublic();
  }, [token, onRefreshPublic]);

  useEffect(() => {
    if (!token) return;
    loadAdminData().catch((err) => {
      notify(err instanceof Error ? err.message : 'Gagal memuat data admin.', true);
    });
  }, [token, loadAdminData, notify]);

  if (!token || !user) {
    return (
      <div data-no-translate>
        <AdminAuthGate
          onAuthenticated={(newToken, loggedUser) => {
            setToken(newToken);
            setUser(loggedUser);
          }}
          onNavigateHome={() => onNavigate('/')}
        />
      </div>
    );
  }

  const tabs: { id: AdminTab; label: string; icon: typeof BarChart3 }[] = [
    { id: 'overview', label: 'Statistik', icon: BarChart3 },
    { id: 'visitors', label: 'Pengunjung & Kontak WA', icon: Eye },
    { id: 'profile', label: 'Profil, Visi & Kontak', icon: Settings },
    { id: 'org', label: 'Struktur & PJ Program', icon: Users },
    { id: 'activities', label: 'Kegiatan KPA & Adara', icon: Calendar },
    { id: 'fundraising', label: 'Fundraising', icon: HandHeart },
    { id: 'donors', label: 'Donatur & Relawan', icon: Shield },
    { id: 'wakaf', label: 'Sinergi Wakaf Orbit', icon: Landmark },
    { id: 'stories', label: 'Story, Award & Medsos', icon: Award },
    { id: 'documents', label: 'Dokumentasi & PDF', icon: FileText },
    { id: 'users', label: 'Pengguna & RBAC', icon: Shield },
  ];

  return (
    <div data-no-translate className="min-h-screen bg-neutral-50">
      {/* Top Admin Header */}
      <div className="bg-[#171717] text-white border-b border-neutral-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#F9C928] uppercase tracking-wider">
              Dashboard Admin · Peran: {user.role}
            </p>
            <h1 className="text-lg font-bold">
              Pengelolaan Digital Hub KPA Kota Tangerang
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs text-neutral-300 hidden sm:inline">
              {user.name} ({user.email})
            </span>
            <button
              type="button"
              onClick={() => {
                setToken(null);
                setUser(null);
                setAdminData(null);
              }}
              className="px-3.5 py-2 rounded-md border border-neutral-700 hover:bg-neutral-800 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Keluar</span>
            </button>
          </div>
        </div>
      </div>

      {toast && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
          <div
            role="status"
            className={`p-3.5 rounded-lg text-xs sm:text-sm font-medium border ${
              toast.isError
                ? 'bg-[#E5242B]/10 border-[#E5242B]/30 text-[#b91c22]'
                : 'bg-[#009B50]/10 border-[#009B50]/30 text-[#006b37]'
            }`}
          >
            {toast.msg}
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Sidebar Navigation */}
        <aside className="lg:col-span-3 bg-white rounded-xl border border-neutral-200 p-2 space-y-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-xs font-semibold text-left transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#171717] text-white'
                    : 'text-neutral-700 hover:bg-neutral-100'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </aside>

        {/* Main Content */}
        <main className="lg:col-span-9">
          {!adminData ? (
            <div className="p-8 bg-white rounded-xl border border-neutral-200 text-sm text-neutral-500">
              Memuat data backend KPA...
            </div>
          ) : (
            <>
              {activeTab === 'overview' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                    {[
                      { label: 'Total Kunjungan', value: adminData.visitorStats?.totalVisits || 0 },
                      { label: 'Pengunjung Unik', value: adminData.visitorStats?.uniqueVisitors || 0 },
                      { label: 'No. WA Tercatat', value: adminData.visitorContacts?.length || 0 },
                      { label: 'Kegiatan', value: adminData.stats.totalActivities },
                      { label: 'Relawan', value: adminData.stats.totalVolunteers },
                      { label: 'Donatur', value: adminData.stats.totalDonors },
                      { label: 'Mitra', value: adminData.stats.totalPartners },
                      { label: 'Program Selesai', value: adminData.stats.totalProgramsCompleted },
                    ].map((st) => (
                      <div
                        key={st.label}
                        className="p-5 rounded-xl bg-white border border-neutral-200 space-y-1"
                      >
                        <p className="font-mono text-2xl font-bold text-[#171717] tabular-nums">
                          {st.value}
                        </p>
                        <p className="text-xs text-neutral-600 font-medium">{st.label}</p>
                      </div>
                    ))}
                  </div>

                  <div className="p-6 rounded-xl bg-white border border-neutral-200 flex flex-wrap items-center justify-between gap-4">
                    <div className="space-y-1 max-w-xl">
                      <h2 className="text-base font-bold text-[#171717]">
                        Pantau Jumlah Pengunjung & Kontak WhatsApp
                      </h2>
                      <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
                        Lihat grafik kunjungan harian 7 hari terakhir serta daftar nomor WhatsApp
                        yang diisi pengunjung secara sukarela dari Buku Tamu, Pendaftaran Relawan,
                        dan Pemesanan Store.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveTab('visitors')}
                      className="px-4 py-2.5 rounded-md bg-[#009B50] hover:bg-[#008243] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Eye className="w-4 h-4" />
                      <span>Buka Pengunjung & WA</span>
                    </button>
                  </div>

                  <div className="p-6 rounded-xl bg-white border border-neutral-200 space-y-3">
                    <h2 className="text-base font-bold text-[#171717]">
                      Panduan Pengelolaan Data Contoh (Preview)
                    </h2>
                    <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
                      Data awal yang ditandai <strong>Preview</strong> merupakan contoh
                      struktur untuk membantu peninjauan layout. Anda dapat menghapus atau
                      memperbarui setiap entri melalui tab manajemen di sebelah kiri.
                      Seluruh perubahan tersimpan langsung di database server dan langsung
                      memperbarui tampilan publik website.
                    </p>
                  </div>
                </div>
              )}

              {activeTab === 'visitors' && (
                <AdminVisitorsTab
                  token={token}
                  data={adminData}
                  onRefresh={loadAdminData}
                  notify={notify}
                  currentRole={user.role}
                />
              )}

              {activeTab === 'profile' && (
                <ProfileSettingsTab
                  token={token}
                  data={adminData}
                  onRefresh={loadAdminData}
                  notify={notify}
                />
              )}

              {activeTab === 'org' && (
                <OrgStructureTab
                  token={token}
                  data={adminData}
                  onRefresh={loadAdminData}
                  notify={notify}
                />
              )}

              {activeTab === 'activities' && (
                <ActivitiesAdminTab
                  token={token}
                  data={adminData}
                  onRefresh={loadAdminData}
                  notify={notify}
                  currentRole={user.role}
                />
              )}

              {activeTab === 'fundraising' && (
                <FundraisingAdminTab
                  token={token}
                  data={adminData}
                  onRefresh={loadAdminData}
                  notify={notify}
                  currentRole={user.role}
                />
              )}

              {activeTab === 'donors' && (
                <DonorsVolunteersAdminTab
                  token={token}
                  data={adminData}
                  onRefresh={loadAdminData}
                  notify={notify}
                  currentRole={user.role}
                />
              )}

              {activeTab === 'wakaf' && (
                <WakafOrbitTab
                  token={token}
                  data={adminData}
                  onRefresh={loadAdminData}
                  notify={notify}
                />
              )}

              {activeTab === 'stories' && (
                <StoriesAwardsInstagramTab
                  token={token}
                  data={adminData}
                  onRefresh={loadAdminData}
                  notify={notify}
                />
              )}

              {activeTab === 'documents' && (
                <DocumentsAdminTab
                  token={token}
                  data={adminData}
                  onRefresh={loadAdminData}
                  notify={notify}
                  currentRole={user.role}
                />
              )}

              {activeTab === 'users' && (
                <UsersAndSystemTab
                  token={token}
                  data={adminData}
                  onRefresh={loadAdminData}
                  notify={notify}
                  currentRole={user.role}
                />
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}
