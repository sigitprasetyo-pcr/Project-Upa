import React, { useEffect, useState } from 'react';
import { WifiOff } from 'lucide-react';
import { formatClockWib, formatDateId } from '../../utils/formatters.js';

export default function TvHeader({
  config,
  connectionStatus
}) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const isCabang = config?.activeMode === 'cabang';
  const isOnline = connectionStatus === 'LIVE';
  const resolvedSubtitle =
    !config?.headerSubtitle || config.headerSubtitle === 'MISSION-CONTROL TELEMETRY'
      ? 'Kampus Bina Widya, Jl. Bangau Sakti KM. 12,5, Simpang Baru, Binawidya, Kota Pekanbaru, Riau 28293'
      : config.headerSubtitle;
  const resolvedLogoSrc =
    !config?.logoUrl ||
    config.logoUrl === '/default-logo.png' ||
    config.logoUrl === '/uploads/logo_1795801574619.png'
      ? '/dashboard-logo.png'
      : config.logoUrl;

  return (
    <header className="h-[86px] px-4 bg-gradient-to-r from-[#0e1422] via-[#151e32] to-[#0e1422] flex items-center justify-between border-b border-white/[0.08] shadow-[0_6px_24px_rgba(0,0,0,0.35)] shrink-0">
      {/* Left: Logo, Title & Mode Badge */}
      <div className="flex items-center gap-4 min-w-0">
        <img
          key={resolvedLogoSrc}
          src={resolvedLogoSrc}
          alt="Logo Perpustakaan"
          className="h-[70px] w-auto max-w-[440px] object-contain shrink-0 drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)]"
          onError={(e) => {
            const img = e.currentTarget;
            if (
              img.dataset.fallbackStage !== 'dashboard' &&
              img.getAttribute('src') !== '/dashboard-logo.png'
            ) {
              img.dataset.fallbackStage = 'dashboard';
              img.src = '/dashboard-logo.png';
              return;
            }
            if (img.dataset.fallbackStage !== 'default') {
              img.dataset.fallbackStage = 'default';
              img.src = '/default-logo.png';
            }
          }}
        />

        <div className="h-9 w-px bg-white/[0.1] shrink-0" />

        <div className="min-w-0">
          <div className="flex items-center gap-2.5">
            <span className="font-display text-[26px] leading-8 font-bold text-on-surface uppercase tracking-[0.02em] truncate">
              {config?.headerTitle || 'PERPUSTAKAAN PUSAT'}
            </span>
            <span
              className={`px-2.5 py-0.5 rounded-md text-[13px] font-semibold tracking-[0.04em] uppercase shrink-0 ${
                isCabang
                  ? 'bg-tertiary-container/15 text-tertiary border border-tertiary/35 shadow-[0_0_12px_-4px_rgba(192,196,255,0.35)]'
                  : 'bg-primary-container/15 text-primary border border-primary-container/35 shadow-[0_0_12px_-4px_rgba(251,191,36,0.3)]'
              }`}
            >
              {isCabang ? 'CABANG' : 'PUSAT'}
            </span>
          </div>
          <span className="text-[13px] text-on-surface-variant font-medium tracking-[0.01em] block truncate mt-0.5">
            {resolvedSubtitle}
          </span>
        </div>
      </div>

      {/* Right: Connection Status & Live Clock */}
      <div className="flex items-center gap-3.5 shrink-0">
        {/* Connection Status Pill */}
        <div
          className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full border shrink-0 ${
            isOnline
              ? 'bg-secondary/[0.08] border-secondary/35 text-secondary shadow-[0_0_18px_-5px_rgba(68,226,205,0.4)]'
              : 'bg-error-container/30 border-error/45 text-error'
          }`}
        >
          {isOnline ? (
            <span className="w-2 h-2 rounded-full bg-secondary animate-pulse shadow-[0_0_8px_#44e2cd]" />
          ) : (
            <WifiOff className="w-4 h-4 text-error" />
          )}
          <span className="text-[13px] font-semibold uppercase tracking-[0.04em]">
            {isOnline ? 'LIVE • TELEMETRY ONLINE' : 'OFFLINE • CACHE MODE'}
          </span>
        </div>

        <div className="h-9 w-px bg-white/[0.1]" />

        <div className="text-right bg-white/[0.03] border border-white/[0.07] px-3.5 py-1 rounded-xl">
          <span className="font-display text-[29px] leading-8 font-bold text-on-surface tracking-[0.02em] block tabular-nums">
            {formatClockWib(now)}
          </span>
          <span className="text-[13px] text-secondary/90 font-medium block uppercase tracking-[0.04em] mt-0.5">
            {formatDateId(now)} • WIB
          </span>
        </div>
      </div>
    </header>
  );
}
