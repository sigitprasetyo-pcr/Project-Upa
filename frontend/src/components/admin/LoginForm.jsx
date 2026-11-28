import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, User, ArrowRight, Tv, Eye, EyeOff, AlertCircle, ShieldCheck } from 'lucide-react';

export default function LoginForm() {
  const navigate = useNavigate();
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || data.devBackendOffline) {
        if (res.status === 503 || res.status === 500 || data.devBackendOffline) {
          setError('Backend belum aktif (port 4000). Jalankan "docker compose up -d --build" terlebih dahulu.');
        } else {
          setError(data.error || 'Gagal login');
        }
        return;
      }
      localStorage.setItem('slims_tv_admin_token', data.token);
      localStorage.setItem('slims_tv_admin_user', JSON.stringify(data.admin));
      navigate('/admin');
    } catch (_) {
      setError('Tidak dapat terhubung ke server backend');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative min-h-screen w-full bg-surface-container-lowest text-on-surface flex flex-col items-center justify-center p-6 overflow-hidden">
      {/* Subtle Ambient Glow */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(68,226,205,0.09),transparent_58%)]" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,rgba(251,191,36,0.05),transparent_52%)]" />

      <div className="relative w-full max-w-[430px] bg-surface-container/95 backdrop-blur-md rounded-2xl border border-surface-variant/55 p-8 shadow-[0_24px_64px_-16px_rgba(0,0,0,0.65)]">
        {/* Top Header */}
        <div className="flex items-center justify-between gap-3 pb-6 mb-6 border-b border-surface-variant/40">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-12 h-12 rounded-xl bg-surface-container-low border border-surface-variant/45 p-1.5 flex items-center justify-center shrink-0">
              <img
                src="/default-logo.png"
                alt="Logo Perpustakaan"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="min-w-0">
              <h1 className="font-display text-[21px] leading-tight font-bold text-on-surface tracking-tight">
                SLiMS TV Admin
              </h1>
              <p className="text-[11px] text-on-surface-variant uppercase tracking-[0.09em] mt-1 truncate">
                Panel Kontrol Telemetri
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-secondary/10 border border-secondary/30 text-secondary text-[10px] font-semibold tracking-wider uppercase shrink-0">
            <ShieldCheck className="w-3 h-3" />
            <span>Auth</span>
          </span>
        </div>

        {error && (
          <div className="mb-5 p-3.5 rounded-xl bg-error-container/35 border border-error/40 text-error text-[13px] flex items-start gap-2.5 leading-snug">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[11px] text-on-surface-variant uppercase tracking-[0.09em] mb-1.5 font-semibold">
              Username Admin
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-outline absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                autoComplete="username"
                className="w-full bg-surface-container-low border border-surface-variant/50 hover:border-surface-variant/80 rounded-xl pl-10 pr-4 py-2.5 text-[14px] text-on-surface placeholder:text-outline/60 focus:outline-none focus:border-secondary focus:bg-surface-container-lowest transition-colors"
                placeholder="admin"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] text-on-surface-variant uppercase tracking-[0.09em] mb-1.5 font-semibold">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-outline absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
                className="w-full bg-surface-container-low border border-surface-variant/50 hover:border-surface-variant/80 rounded-xl pl-10 pr-10 py-2.5 text-[14px] text-on-surface placeholder:text-outline/60 focus:outline-none focus:border-secondary focus:bg-surface-container-lowest transition-colors"
                placeholder="••••••••"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Sembunyikan password' : 'Lihat password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-outline hover:text-on-surface p-1 rounded-md transition-colors cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 py-2.5 px-4 rounded-xl bg-secondary hover:bg-secondary/90 active:scale-[0.99] text-on-secondary font-bold text-[14px] flex items-center justify-center gap-2 transition-all shadow-[0_0_22px_-4px_rgba(68,226,205,0.4)] cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
          >
            <span>{loading ? 'Memverifikasi...' : 'Masuk ke Panel Admin'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="mt-6 pt-4 border-t border-surface-variant/40 flex flex-wrap items-center justify-between gap-2 text-[12px]">
          <span className="text-on-surface-variant/80 bg-surface-container-low px-2.5 py-1 rounded-lg border border-surface-variant/35 font-mono text-[11px]">
            Default: admin / admin123
          </span>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="text-secondary hover:bg-secondary/10 px-2.5 py-1 rounded-lg flex items-center gap-1.5 font-medium transition-colors cursor-pointer"
          >
            <Tv className="w-3.5 h-3.5" />
            <span>Kembali ke Layar TV</span>
          </button>
        </div>
      </div>

      <p className="relative mt-5 text-[11px] text-outline tracking-[0.08em] uppercase text-center">
        SLiMS Smart TV Telemetry • 1 Akun Admin Terproteksi
      </p>
    </div>
  );
}
