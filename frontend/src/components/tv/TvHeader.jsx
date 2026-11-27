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
    <header className="h-[94px] px-10 bg-surface-container-low flex items-center justify-between border-b border-surface-variant/40 shrink-0">
      {/* Left: Logo, Title & Mode Badge */}
      <div className="flex items-center gap-5 min-w-0">
        <img
          key={resolvedLogoSrc}
          src={resolvedLogoSrc}
          alt="Logo Perpustakaan"
          className="h-[76px] w-auto max-w-[440px] object-contain shrink-0"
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

        <div className="h-8 w-px bg-surface-variant/40 shrink-0" />

        <div className="min-w-0">
          <div className="flex items-center gap-3">
            <span className="font-display text-[23px] leading-7 font-bold text-on-surface uppercase tracking-[0.04em] truncate">
              {config?.headerTitle || 'PERPUSTAKAAN PUSAT'}
            </span>
            <span
              className={`px-2.5 py-0.5 rounded text-[11px] font-semibold tracking-[0.1em] uppercase shrink-0 ${
                isCabang
                  ? 'bg-tertiary-container/20 text-tertiary border border-tertiary/30'
                  : 'bg-primary-container/15 text-primary border border-primary-container/30'
              }`}
            >
              {isCabang ? 'CABANG' : 'PUSAT'}
            </span>
          </div>
          <span className="text-[11px] text-on-surface-variant font-medium tracking-[0.03em] block truncate mt-0.5">
            {resolvedSubtitle}
          </span>
        </div>
      </div>

      {/* Right: Connection Status & Live Clock */}
      <div className="flex items-center gap-6 shrink-0">
        {/* Connection Status Pill */}
        <div
          className={`flex items-center gap-2 px-3.5 py-1.5 rounded border shrink-0 ${
            isOnline
              ? 'bg-surface-container border-secondary/30 text-secondary'
              : 'bg-error-container/25 border-error/40 text-error'
          }`}
        >
          {isOnline ? (
            <span className="w-2 h-2 rounded-full bg-secondary animate-pulse" />
          ) : (
            <WifiOff className="w-3.5 h-3.5 text-error" />
          )}
          <span className="text-[11px] font-semibold uppercase tracking-[0.1em]">
            {isOnline ? 'LIVE • TELEMETRY ONLINE' : 'OFFLINE • CACHE MODE'}
          </span>
        </div>

        <div className="h-9 w-px bg-surface-variant/50" />

        <div className="text-right">
          <span className="font-display text-[26px] leading-7 font-bold text-on-surface tracking-[0.04em] block tabular-nums">
            {formatClockWib(now)}
          </span>
          <span className="text-[11px] text-on-surface-variant font-medium block uppercase tracking-[0.1em] mt-0.5">
            {formatDateId(now)} • WIB
          </span>
        </div>
      </div>
    </header>
  );
}
