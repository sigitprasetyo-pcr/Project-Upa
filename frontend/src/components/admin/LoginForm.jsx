import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, User, ArrowRight, Tv } from 'lucide-react';

export default function LoginForm() {
  const navigate = useNavigate();
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('');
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
    <div className="min-h-screen w-full bg-surface-container-lowest text-on-surface flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-surface-container rounded-xl border border-surface-container-highest p-8 shadow-2xl">
        <div className="flex items-center gap-3 mb-6">
          <img
            src="/default-logo.png"
            alt="Logo Perpustakaan"
            className="w-11 h-11 object-contain shrink-0"
          />
          <div>
            <h1 className="font-display text-[22px] font-bold text-on-surface">
              SLiMS TV Admin
            </h1>
            <p className="text-[12px] text-on-surface-variant uppercase tracking-wider">
              Panel Kontrol Telemetri (1 Akun Admin)
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-error-container/40 border border-error/40 text-error text-[13px]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[12px] text-on-surface-variant uppercase tracking-wider mb-1.5 font-semibold">
              Username Admin
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-outline absolute left-3.5 top-3" />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                className="w-full bg-surface-container-low border border-surface-container-highest rounded-lg pl-10 pr-4 py-2.5 text-[14px] text-on-surface focus:outline-none focus:border-secondary"
                placeholder="admin"
              />
            </div>
          </div>

          <div>
            <label className="block text-[12px] text-on-surface-variant uppercase tracking-wider mb-1.5 font-semibold">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-outline absolute left-3.5 top-3" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full bg-surface-container-low border border-surface-container-highest rounded-lg pl-10 pr-4 py-2.5 text-[14px] text-on-surface focus:outline-none focus:border-secondary"
                placeholder="••••••••"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 rounded-lg bg-secondary hover:bg-secondary-fixed text-on-secondary font-bold text-[14px] flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
          >
            <span>{loading ? 'Memverifikasi...' : 'Masuk ke Panel Admin'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="mt-6 pt-4 border-t border-surface-container-highest flex items-center justify-between text-[12px]">
          <span className="text-outline">Default: admin / admin123</span>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="text-secondary hover:underline flex items-center gap-1.5 font-medium"
          >
            <Tv className="w-3.5 h-3.5" />
            <span>Kembali ke Layar TV</span>
          </button>
        </div>
      </div>
    </div>
  );
}
