import { useEffect, useState, type FormEvent } from 'react';
import { Lock, ShieldCheck, UserPlus } from 'lucide-react';
import type { PublicAdminUser } from '../../types.ts';
import { claimInitialAdmin, fetchAuthStatus, loginAdmin } from '../../lib/api.ts';

interface AdminAuthGateProps {
  onAuthenticated: (token: string, user: PublicAdminUser) => void;
  onNavigateHome: () => void;
}

export function AdminAuthGate({ onAuthenticated, onNavigateHome }: AdminAuthGateProps) {
  const [loading, setLoading] = useState(true);
  const [needsInitialSetup, setNeedsInitialSetup] = useState(false);
  const [hasEnvPasscode, setHasEnvPasscode] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;
    fetchAuthStatus()
      .then((res) => {
        if (!mounted) return;
        setNeedsInitialSetup(res.needsInitialSetup);
        setHasEnvPasscode(res.hasEnvPasscode);
      })
      .catch((err) => {
        if (!mounted) return;
        setError(err instanceof Error ? err.message : 'Gagal memuat status autentikasi.');
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const result = needsInitialSetup
        ? await claimInitialAdmin({ name, email, password })
        : await loginAdmin({ email, password });
      onAuthenticated(result.token, result.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Autentikasi gagal.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center p-6">
        <p className="text-sm text-neutral-500">Memeriksa sesi autentikasi admin...</p>
      </div>
    );
  }

  return (
    <div className="min-h-[80vh] bg-neutral-50 flex items-center justify-center px-4 py-14">
      <div className="w-full max-w-md bg-white rounded-2xl border border-neutral-200 p-7 sm:p-8 space-y-6 shadow-xs">
        <div className="space-y-2">
          <div className="w-11 h-11 rounded-xl bg-[#171717] text-[#F9C928] flex items-center justify-center">
            {needsInitialSetup ? (
              <UserPlus className="w-5 h-5" />
            ) : (
              <Lock className="w-5 h-5" />
            )}
          </div>
          <h1 className="text-2xl font-bold text-[#171717]">
            {needsInitialSetup
              ? 'Aktivasi Super Admin Pertama'
              : 'Login Dashboard Admin KPA'}
          </h1>
          <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
            {needsInitialSetup
              ? 'Belum ada akun admin terdaftar. Buat akun Super Admin pertama untuk mengunci dan mengelola Digital Hub KPA Kota Tangerang.'
              : hasEnvPasscode
                ? 'Masukkan email pengurus dan passcode admin yang dikonfigurasi pada environment server.'
                : 'Masuk menggunakan akun pengurus terotorisasi untuk mengelola data KPA Kota Tangerang.'}
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="p-3 rounded-lg bg-[#E5242B]/10 border border-[#E5242B]/30 text-xs text-[#b91c22]"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {needsInitialSetup && (
            <div className="space-y-1.5">
              <label htmlFor="adm-name" className="block text-xs font-semibold text-[#171717]">
                Nama Lengkap Super Admin
              </label>
              <input
                id="adm-name"
                type="text"
                required
                minLength={2}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Contoh: Bunda Nancy / Pengurus Inti"
                className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-md"
              />
            </div>
          )}

          <div className="space-y-1.5">
            <label htmlFor="adm-email" className="block text-xs font-semibold text-[#171717]">
              Email Pengurus
            </label>
            <input
              id="adm-email"
              type="email"
              required={!hasEnvPasscode}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@kpakotatangerang.org"
              className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-md"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="adm-pass" className="block text-xs font-semibold text-[#171717]">
              {hasEnvPasscode ? 'Passcode / Kata Sandi Admin' : 'Kata Sandi (min. 8 karakter)'}
            </label>
            <input
              id="adm-pass"
              type="password"
              required
              minLength={needsInitialSetup ? 8 : 1}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-md"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 px-4 rounded-md bg-[#171717] hover:bg-neutral-800 disabled:opacity-60 text-white text-sm font-semibold cursor-pointer"
          >
            {submitting
              ? 'Memproses...'
              : needsInitialSetup
                ? 'Klaim & Aktifkan Super Admin'
                : 'Masuk Dashboard'}
          </button>
        </form>

        <div className="pt-4 border-t border-neutral-200 flex items-center justify-between text-xs text-neutral-500">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-[#009B50]" />
            <span>Sesi aman tersimpan di memori</span>
          </span>
          <button
            type="button"
            onClick={onNavigateHome}
            className="font-semibold text-[#171717] hover:underline cursor-pointer"
          >
            ← Beranda
          </button>
        </div>
      </div>
    </div>
  );
}
