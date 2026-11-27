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
      className={`bg-surface-container-low rounded-xl border border-surface-variant/30 flex shadow-sm shrink-0 ${
        stacked
          ? 'flex-col p-5 gap-4 items-stretch'
          : compact
          ? 'items-center justify-between p-4 gap-4'
          : 'items-center justify-between p-5 gap-6 h-[170px]'
      }`}
    >
      {/* Left / Top: Real Scannable QR Code */}
      <div className="flex items-center gap-4 min-w-0">
        <div
          className={`bg-white p-2 rounded-lg flex items-center justify-center shrink-0 shadow-md ${
            compact ? 'w-[92px] h-[92px]' : 'w-28 h-28'
          }`}
        >
          <QRCodeSVG
            value={portalUrl}
            size={compact ? 76 : 96}
            bgColor="#ffffff"
            fgColor="#0a0e18"
            level="M"
          />
        </div>
        <div className="flex flex-col min-w-0 flex-1">
          <span
            className={`font-display font-semibold tracking-tight text-on-surface ${
              stacked ? 'text-[19px] leading-6 break-words' : 'text-[21px] leading-7 truncate'
            }`}
          >
            {qrLabel}
          </span>
          <span
            className={`text-[14px] leading-5 text-on-surface-variant mt-0.5 ${
              stacked ? 'break-words' : 'line-clamp-2'
            }`}
          >
            {qrDesc}
          </span>
          <span
            className={`text-[12px] text-secondary font-semibold tracking-[0.04em] mt-1.5 ${
              stacked ? 'break-all' : 'truncate'
            }`}
          >
            PORTAL: {portalUrl}
          </span>
        </div>
      </div>

      <div className={stacked ? 'h-px w-full bg-surface-variant/40' : 'h-20 w-px bg-surface-variant/40 shrink-0'} />

      {/* Right / Bottom: Helpdesk & Schedule */}
      <div className={`flex flex-col gap-2 ${stacked ? 'w-full' : 'shrink-0 min-w-[260px]'}`}>
        <div className="flex items-center gap-2">
          <Headphones className="w-4 h-4 text-secondary shrink-0" />
          <span className="text-[14px] text-on-surface font-semibold">
            Helpdesk:{' '}
            <span className="font-display text-primary tabular-nums">
              {config?.contactPhone || '0812-3456-7890'}
            </span>
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Mail className="w-4 h-4 text-tertiary-fixed-dim shrink-0" />
          <span className="text-[14px] text-on-surface-variant font-medium truncate">
            {config?.contactEmail || 'perpus@univ.ac.id'}
          </span>
        </div>
        <div className="flex items-center justify-between pt-2 border-t border-surface-variant/40 gap-2">
          <div className="flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-on-surface-variant shrink-0" />
            <span className="text-[12px] text-on-surface font-medium tabular-nums">
              {config?.serviceHours || '08.00 – 20.00 WIB'}
            </span>
          </div>
          <span
            className={`text-[11px] px-2.5 py-0.5 rounded font-semibold uppercase tracking-[0.08em] shrink-0 ${
              config?.isOpenNow !== false
                ? 'text-secondary bg-surface-container border border-secondary/30'
                : 'text-error bg-error-container/30 border border-error/30'
            }`}
          >
            {config?.isOpenNow !== false ? 'BUKA SEKARANG' : 'TUTUP'}
          </span>
        </div>
      </div>
    </div>
  );
}
