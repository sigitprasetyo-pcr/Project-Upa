import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Headphones, Mail, Clock } from 'lucide-react';

export default function QrContactCard({ config, compact = false, stacked = false }) {
  const portalUrl = config?.portalUrl || 'https://opac.univ.ac.id';
  const qrLabel = config?.qrLabel || 'Pusat Layanan Mandiri';
  const qrDesc =
    config?.qrDescription ||
    'Scan QR untuk Akses Cepat OPAC, Peminjaman Mandiri, dan E-Bebas Pustaka Online.';

  return (
    <div
      className={`tv-card rounded-xl border border-white/[0.08] flex shrink-0 ${
        stacked
          ? 'flex-col p-4 gap-3 items-stretch'
          : compact
          ? 'items-center justify-between p-3 gap-3'
          : 'items-center justify-between p-3.5 gap-4 h-[162px]'
      }`}
    >
      {/* Left / Top: Real Scannable QR Code */}
      <div className="flex items-center gap-3.5 min-w-0">
        <div
          className={`bg-white p-2 rounded-xl flex items-center justify-center shrink-0 ring-2 ring-white/15 shadow-[0_8px_20px_rgba(0,0,0,0.4)] ${
            compact ? 'w-[92px] h-[92px]' : 'w-28 h-28'
          }`}
        >
          <QRCodeSVG
            value={portalUrl}
            size={compact ? 76 : 96}
            bgColor="#ffffff"
            fgColor="#080c14"
            level="M"
          />
        </div>
        <div className="flex flex-col min-w-0 flex-1">
          <span
            className={`font-display font-semibold tracking-tight text-on-surface ${
              stacked ? 'text-[21px] leading-7 break-words' : 'text-[23px] leading-7 truncate'
            }`}
          >
            {qrLabel}
          </span>
          <span
            className={`text-[16px] leading-5 text-on-surface-variant mt-0.5 ${
              stacked ? 'break-words' : 'line-clamp-2'
            }`}
          >
            {qrDesc}
          </span>
          <span
            className={`text-[14px] text-secondary font-semibold tracking-[0.01em] mt-1.5 ${
              stacked ? 'break-all' : 'truncate'
            }`}
          >
            PORTAL: {portalUrl}
          </span>
        </div>
      </div>

      <div className={stacked ? 'h-px w-full bg-white/[0.08]' : 'h-20 w-px bg-white/[0.08] shrink-0'} />

      {/* Right / Bottom: Helpdesk & Schedule */}
      <div className={`flex flex-col gap-1.5 ${stacked ? 'w-full' : 'shrink-0 min-w-[275px]'}`}>
        <div className="flex items-center gap-2">
          <Headphones className="w-4 h-4 text-secondary shrink-0" />
          <span className="text-[16px] text-on-surface font-semibold">
            Helpdesk:{' '}
            <span className="font-display text-primary tabular-nums">
              {config?.contactPhone || '0812-3456-7890'}
            </span>
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Mail className="w-4 h-4 text-tertiary-fixed-dim shrink-0" />
          <span className="text-[16px] text-on-surface-variant font-medium truncate">
            {config?.contactEmail || 'perpus@univ.ac.id'}
          </span>
        </div>
        <div className="flex items-center justify-between pt-1.5 border-t border-white/[0.08] gap-2">
          <div className="flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-on-surface-variant shrink-0" />
            <span className="text-[14px] text-on-surface font-medium tabular-nums">
              {config?.serviceHours || '08.00 – 20.00 WIB'}
            </span>
          </div>
          <span
            className={`text-[13px] px-2.5 py-0.5 rounded-full font-semibold uppercase tracking-[0.03em] shrink-0 ${
              config?.isOpenNow !== false
                ? 'text-secondary bg-secondary/10 border border-secondary/35 shadow-[0_0_12px_-4px_rgba(68,226,205,0.4)]'
                : 'text-error bg-error-container/35 border border-error/35'
            }`}
          >
            {config?.isOpenNow !== false ? 'BUKA SEKARANG' : 'TUTUP'}
          </span>
        </div>
      </div>
    </div>
  );
}
