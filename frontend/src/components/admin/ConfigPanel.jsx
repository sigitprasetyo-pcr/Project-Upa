import React, { useRef, useState } from 'react';
import {
  Network,
  Building2,
  Landmark,
  Info,
  IdCard,
  Upload,
  MonitorPlay,
  Timer,
  CheckCircle2
} from 'lucide-react';
import { processLogoFile } from '../../utils/logoProcessor.js';

export default function ConfigPanel({
  config,
  branches = [],
  onChange,
  onUploadLogo,
  uploadingLogo
}) {
  const fileInputRef = useRef(null);
  const [autoRemoveBg, setAutoRemoveBg] = useState(true);
  const isCabang = config.activeMode === 'cabang';
  const branchOptions = branches.filter((b) => !b.is_central);
  const selectedBranchObj = branches.find((b) => b.branch_code === config.activeBranchCode);

  const handleModeSwitch = (mode) => {
    if (mode === 'pusat') {
      const pusat = branches.find((b) => b.is_central) || { branch_code: 'pusat', name: 'PERPUSTAKAAN PUSAT' };
      onChange({
        activeMode: 'pusat',
        activeBranchCode: pusat.branch_code,
        headerTitle: 'PERPUSTAKAAN PUSAT'
      });
    } else {
      const firstBranch = branchOptions[0] || { branch_code: 'cabang-b', name: 'Perpustakaan Cabang B' };
      const currentIsBranch = branchOptions.some((b) => b.branch_code === config.activeBranchCode);
      const nextBranch = currentIsBranch ? selectedBranchObj : firstBranch;
      onChange({
        activeMode: 'cabang',
        activeBranchCode: nextBranch.branch_code,
        headerTitle: nextBranch.name.toUpperCase()
      });
    }
  };

  const handleBranchChange = (branchCode) => {
    const found = branches.find((b) => b.branch_code === branchCode);
    onChange({
      activeMode: 'cabang',
      activeBranchCode: branchCode,
      headerTitle: found ? found.name.toUpperCase() : config.headerTitle
    });
  };

  const tickerSpeedLabels = {
    1: '24 px/detik',
    2: '42 px/detik',
    3: '64 px/detik'
  };

  return (
    <div className="flex flex-col gap-5 h-full">
      {/* CARD 1: Mode Lokasi Tampilan TV */}
      <section className="bg-surface-container rounded-2xl p-6 border border-surface-variant/45 shadow-sm">
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-surface-container-high flex items-center justify-center text-secondary border border-secondary/25 shrink-0">
              <Network className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-[19px] leading-6 font-semibold tracking-tight text-on-surface">
                Mode Lokasi Tampilan TV
              </h2>
              <p className="text-[13px] text-on-surface-variant mt-0.5">
                Tentukan cakupan telemetri data yang ditayangkan pada layar TV
              </p>
            </div>
          </div>
          <span className="font-display px-3 py-1 rounded-full bg-secondary/10 text-secondary text-[11px] font-semibold tracking-[0.06em] border border-secondary/30 shrink-0">
            {isCabang ? 'LOKAL / NODE' : 'PUSAT / TERPADU'}
          </span>
        </div>

        <div className="flex flex-col gap-4">
          <div>
            <label className="block text-[11px] text-on-surface-variant uppercase tracking-[0.09em] mb-1.5 font-semibold">
              Cakupan Wilayah Data
            </label>
            <div className="grid grid-cols-2 p-1.5 bg-surface-container-lowest rounded-xl border border-surface-variant/40 gap-1.5">
              <button
                type="button"
                onClick={() => handleModeSwitch('pusat')}
                className={`py-2 px-3 rounded-lg text-[13px] transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  !isCabang
                    ? 'bg-secondary text-on-secondary font-bold shadow-[0_0_14px_rgba(68,226,205,0.28)]'
                    : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high font-medium'
                }`}
              >
                <Landmark className="w-4 h-4" />
                <span>Perpustakaan Pusat</span>
              </button>
              <button
                type="button"
                onClick={() => handleModeSwitch('cabang')}
                className={`py-2 px-3 rounded-lg text-[13px] transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  isCabang
                    ? 'bg-secondary text-on-secondary font-bold shadow-[0_0_14px_rgba(68,226,205,0.28)]'
                    : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high font-medium'
                }`}
              >
                <Building2 className="w-4 h-4" />
                <span>Perpustakaan Cabang</span>
              </button>
            </div>
          </div>

          {isCabang && (
            <div>
              <label className="block text-[11px] text-on-surface-variant uppercase tracking-[0.09em] mb-1.5 font-semibold">
                Pilih Unit Cabang Aktif
              </label>
              <select
                value={config.activeBranchCode}
                onChange={(e) => handleBranchChange(e.target.value)}
                className="w-full bg-surface-container-low text-on-surface text-[13px] font-medium rounded-lg px-3.5 py-2.5 border border-surface-variant/45 hover:border-surface-variant/75 focus:border-secondary focus:outline-none cursor-pointer transition-colors"
              >
                {branchOptions.map((b) => (
                  <option key={b.branch_code} value={b.branch_code}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-surface-container-low/90 border border-surface-variant/40">
            <Info className="w-4 h-4 text-secondary mt-0.5 shrink-0" />
            <p className="text-[12px] text-on-surface-variant leading-relaxed">
              <strong className="text-secondary font-semibold">
                {selectedBranchObj?.name || config.activeBranchCode} aktif:
              </strong>{' '}
              {isCabang
                ? 'Menampilkan data unit cabang (tren kunjungan per jam, koleksi populer cabang, keterlambatan tersensor) secara real-time.'
                : 'Menampilkan data agregat Perpustakaan Pusat lengkap dengan distribusi fakultas dan layanan terpusat.'}
            </p>
          </div>
        </div>
      </section>

      {/* CARD 2: Identitas Header & Logo */}
      <section className="bg-surface-container rounded-2xl p-6 border border-surface-variant/45 shadow-sm">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-surface-container-high flex items-center justify-center text-primary-container border border-primary-container/25 shrink-0">
            <IdCard className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-display text-[19px] leading-6 font-semibold tracking-tight text-on-surface">
              Identitas Header & Logo
            </h2>
            <p className="text-[13px] text-on-surface-variant mt-0.5">
              Kustomisasi nama lembaga dan logo pada header slide TV
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <div className="p-3.5 bg-surface-container-low/90 rounded-xl border border-dashed border-surface-variant/55 flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="h-14 min-w-[56px] max-w-[220px] px-2.5 rounded-xl bg-surface-container-lowest flex items-center justify-center border border-surface-variant/45 shrink-0 overflow-hidden">
                  <img
                    src={config.logoUrl || '/dashboard-logo.png'}
                    alt="Logo Preview"
                    className="h-11 w-auto max-w-full object-contain"
                  />
                </div>
                <div className="min-w-0 flex flex-col">
                  <span className="text-[13px] text-on-surface truncate font-semibold">
                    {config.logoUrl ? config.logoUrl.split('/').pop() : 'dashboard-logo.png'}
                  </span>
                  <span className="text-[11px] text-outline mt-0.5">
                    Format SVG, PNG, JPG, WEBP (Maks. 2MB)
                  </span>
                </div>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept=".png,.jpg,.jpeg,.svg,.webp"
                className="hidden"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  e.target.value = '';
                  if (!file) return;
                  const processed = await processLogoFile(file, { removeBackground: autoRemoveBg });
                  onUploadLogo?.(processed);
                }}
              />
              <div className="flex items-center gap-2 shrink-0">
                {config.logoUrl && config.logoUrl !== '/dashboard-logo.png' && (
                  <button
                    type="button"
                    onClick={() => onChange({ logoUrl: '/dashboard-logo.png' })}
                    className="px-3 py-2 rounded-lg bg-surface-container-high hover:bg-surface-bright text-on-surface-variant hover:text-on-surface text-[12px] border border-surface-variant/45 transition-colors font-medium cursor-pointer"
                  >
                    Pakai Logo Default
                  </button>
                )}
                <button
                  type="button"
                  disabled={uploadingLogo}
                  onClick={() => fileInputRef.current?.click()}
                  className="shrink-0 px-3.5 py-2 rounded-lg bg-surface-container-high hover:bg-surface-bright hover:border-secondary/40 text-on-surface text-[13px] border border-surface-variant/45 transition-colors flex items-center gap-2 font-medium cursor-pointer disabled:opacity-60"
                >
                  <Upload className="w-4 h-4 text-secondary" />
                  <span>{uploadingLogo ? 'Mengunggah...' : 'Ganti Logo'}</span>
                </button>
              </div>
            </div>

            <label className="flex items-center gap-2 text-[12px] text-on-surface-variant cursor-pointer select-none pt-2 border-t border-surface-variant/35">
              <input
                type="checkbox"
                checked={autoRemoveBg}
                onChange={(e) => setAutoRemoveBg(e.target.checked)}
                className="accent-[#44e2cd] w-3.5 h-3.5 rounded cursor-pointer"
              />
              <span>Hapus latar belakang putih/solid &amp; crop tepi logo secara otomatis saat upload</span>
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-[11px] text-on-surface-variant uppercase tracking-[0.09em] mb-1.5 font-semibold">
                Nama Header Perpustakaan
              </label>
              <input
                type="text"
                value={config.headerTitle || ''}
                onChange={(e) => onChange({ headerTitle: e.target.value })}
                className="w-full bg-surface-container-low text-on-surface text-[13px] rounded-lg px-3.5 py-2.5 border border-surface-variant/45 hover:border-surface-variant/75 focus:border-secondary focus:bg-surface-container-lowest focus:outline-none uppercase tracking-wider font-semibold transition-colors"
              />
            </div>

            <div>
              <label className="block text-[11px] text-on-surface-variant uppercase tracking-[0.09em] mb-1.5 font-semibold">
                Sub-judul / Tagline Header
              </label>
              <input
                type="text"
                value={config.headerSubtitle || ''}
                onChange={(e) => onChange({ headerSubtitle: e.target.value })}
                className="w-full bg-surface-container-low text-on-surface-variant text-[13px] rounded-lg px-3.5 py-2.5 border border-surface-variant/45 hover:border-surface-variant/75 focus:border-secondary focus:bg-surface-container-lowest focus:text-on-surface focus:outline-none tracking-wide transition-colors"
              />
            </div>
          </div>
        </div>
      </section>

      {/* CARD 3: Kontrol Slide, Ticker & Notifikasi */}
      <section className="bg-surface-container rounded-2xl p-6 border border-surface-variant/45 shadow-sm flex flex-col">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-surface-container-high flex items-center justify-center text-secondary border border-secondary/25 shrink-0">
            <MonitorPlay className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-display text-[19px] leading-6 font-semibold tracking-tight text-on-surface">
              Kontrol Slide, Ticker & Notifikasi
            </h2>
            <p className="text-[13px] text-on-surface-variant mt-0.5">
              Pengaturan ritme transisi otomatis dan elemen visual bergerak
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <div>
            <label className="block text-[11px] text-on-surface-variant uppercase tracking-[0.09em] mb-1.5 font-semibold">
              Durasi Tayang per Slide
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => onChange({ slideDurationSec: 20 })}
                className={`py-2.5 px-3 rounded-xl text-[13px] flex items-center justify-center gap-2 border transition-all cursor-pointer ${
                  Number(config.slideDurationSec) === 20
                    ? 'bg-surface-container-high border-secondary text-secondary font-bold shadow-[0_0_14px_rgba(68,226,205,0.2)]'
                    : 'bg-surface-container-low border-surface-variant/40 text-on-surface-variant hover:text-on-surface hover:border-surface-variant/70 font-medium'
                }`}
              >
                <Timer className="w-4 h-4" />
                <span>20 Detik (Cepat)</span>
              </button>
              <button
                type="button"
                onClick={() => onChange({ slideDurationSec: 30 })}
                className={`py-2.5 px-3 rounded-xl text-[13px] flex items-center justify-center gap-2 border transition-all cursor-pointer ${
                  Number(config.slideDurationSec) !== 20
                    ? 'bg-surface-container-high border-secondary text-secondary font-bold shadow-[0_0_14px_rgba(68,226,205,0.2)]'
                    : 'bg-surface-container-low border-surface-variant/40 text-on-surface-variant hover:text-on-surface hover:border-surface-variant/70 font-medium'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>30 Detik (Disarankan)</span>
              </button>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-[11px] text-on-surface-variant uppercase tracking-[0.09em] font-semibold">
                Kecepatan Running Text DDC Bawah
              </label>
              <span className="font-display text-[12px] text-secondary font-semibold tabular-nums">
                {tickerSpeedLabels[config.tickerSpeed] || '24 px/detik'}
              </span>
            </div>
            <div className="bg-surface-container-low/90 p-3.5 rounded-xl border border-surface-variant/40 flex flex-col gap-2">
              <input
                type="range"
                min="1"
                max="3"
                step="1"
                value={config.tickerSpeed || 1}
                onChange={(e) => onChange({ tickerSpeed: Number(e.target.value) })}
                className="w-full accent-[#44e2cd] cursor-pointer"
              />
              <div className="flex justify-between text-[11px] text-on-surface-variant font-medium">
                <span className={Number(config.tickerSpeed) === 1 ? 'text-secondary font-semibold' : ''}>
                  Lambat (Disarankan)
                </span>
                <span className={Number(config.tickerSpeed) === 2 ? 'text-secondary font-semibold' : ''}>
                  Sedang
                </span>
                <span className={Number(config.tickerSpeed) === 3 ? 'text-secondary font-semibold' : ''}>
                  Cepat
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
