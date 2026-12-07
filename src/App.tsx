import { useCallback, useEffect, useState } from 'react';
import type { PublicSitePayload } from './types.ts';
import { fetchPublicOverview } from './lib/api.ts';
import { Navbar } from './components/Navbar.tsx';
import { Footer } from './components/Footer.tsx';
import { FloatingWhatsApp } from './components/FloatingWhatsApp.tsx';
import { WelcomeSplash } from './components/WelcomeSplash.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { AboutPage } from './pages/AboutPage.tsx';
import { ActivitiesPage } from './pages/ActivitiesPage.tsx';
import { AdaraPage } from './pages/AdaraPage.tsx';
import { ProgramsHubPage } from './pages/ProgramsHubPage.tsx';
import { FundraisingPage } from './pages/FundraisingPage.tsx';
import { DocumentationPage } from './pages/DocumentationPage.tsx';
import { SupportersStoriesPage } from './pages/SupportersStoriesPage.tsx';
import { VolunteerJoinPage } from './pages/VolunteerJoinPage.tsx';
import { WakafOrbitPage } from './pages/WakafOrbitPage.tsx';
import { ContactPage } from './pages/ContactPage.tsx';
import { AdminDashboardPage } from './pages/AdminDashboardPage.tsx';

function normalizePath(pathname: string): string {
  if (!pathname || pathname === '/') return '/';
  return pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;
}

export default function App() {
  const [currentPath, setCurrentPath] = useState<string>(() =>
    normalizePath(window.location.pathname)
  );
  const [showWelcome, setShowWelcome] = useState<boolean>(
    () => normalizePath(window.location.pathname) !== '/admin'
  );
  const [siteData, setSiteData] = useState<PublicSitePayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadData = useCallback(async () => {
    try {
      setError('');
      const payload = await fetchPublicOverview();
      setSiteData(payload);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Tidak dapat memuat data dari server KPA Kota Tangerang.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    const onPopState = () => {
      setCurrentPath(normalizePath(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((targetPath: string) => {
    const normalized = normalizePath(targetPath);
    if (normalized !== normalizePath(window.location.pathname)) {
      window.history.pushState({}, '', normalized);
    }
    setCurrentPath(normalized);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6 gap-4">
        <img
          src="/assets/aistudio/atuk_82_3024a726.png"
          alt="Logo KPA Kota Tangerang"
          className="h-14 w-auto object-contain"
        />
        <p className="text-sm font-medium text-neutral-600">
          Memuat Digital Hub KPA Kota Tangerang...
        </p>
      </div>
    );
  }

  if (error || !siteData) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6 text-center space-y-4">
        <h1 className="text-xl font-bold text-[#171717]">
          Koneksi ke Server Terputus
        </h1>
        <p className="text-sm text-neutral-600 max-w-md">
          {error || 'Terjadi gangguan saat memuat informasi organisasi.'}
        </p>
        <button
          type="button"
          onClick={() => {
            setLoading(true);
            loadData();
          }}
          className="px-5 py-2.5 rounded-md bg-[#171717] text-white text-xs font-semibold cursor-pointer"
        >
          Muat Ulang Halaman
        </button>
      </div>
    );
  }

  const renderPage = () => {
    if (currentPath === '/') {
      return <HomePage data={siteData} onNavigate={navigate} />;
    }
    if (currentPath === '/tentang') {
      return <AboutPage data={siteData} onNavigate={navigate} />;
    }
    if (currentPath === '/kegiatan') {
      return <ActivitiesPage data={siteData} />;
    }
    if (currentPath === '/adara') {
      return <AdaraPage data={siteData} onNavigate={navigate} />;
    }
    if (currentPath === '/program') {
      return <ProgramsHubPage data={siteData} onNavigate={navigate} />;
    }
    if (currentPath === '/fundraising') {
      return <FundraisingPage data={siteData} onNavigate={navigate} />;
    }
    if (currentPath.startsWith('/fundraising/')) {
      const slug = currentPath.slice('/fundraising/'.length);
      return (
        <FundraisingPage
          data={siteData}
          selectedSlug={slug}
          onNavigate={navigate}
        />
      );
    }
    if (currentPath === '/dokumentasi') {
      return <DocumentationPage data={siteData} onNavigate={navigate} />;
    }
    if (currentPath === '/mitra-donatur') {
      return <SupportersStoriesPage data={siteData} onNavigate={navigate} />;
    }
    if (currentPath === '/bergabung') {
      return <VolunteerJoinPage data={siteData} />;
    }
    if (currentPath === '/wakaf-orbit') {
      return <WakafOrbitPage data={siteData} />;
    }
    if (currentPath === '/kontak') {
      return <ContactPage data={siteData} />;
    }
    if (currentPath === '/admin') {
      return <AdminDashboardPage onRefreshPublic={loadData} onNavigate={navigate} />;
    }

    return <HomePage data={siteData} onNavigate={navigate} />;
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#171717]">
      <WelcomeSplash
        visible={showWelcome}
        vision={siteData.profile.vision}
        onDismiss={() => setShowWelcome(false)}
      />
      <Navbar currentPath={currentPath} onNavigate={navigate} />
      <main className="flex-1">{renderPage()}</main>
      <Footer profile={siteData.profile} onNavigate={navigate} />
      <FloatingWhatsApp
        phoneNumber={siteData.profile.whatsappNumber}
        currentPath={currentPath}
      />
    </div>
  );
}
