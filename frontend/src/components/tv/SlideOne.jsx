import React from 'react';
import {
  Users,
  ArrowLeftRight,
  BadgeCheck,
  BookOpen,
  RotateCcw,
  IdCard,
  ShieldCheck,
  UserPlus,
  CreditCard,
  RefreshCw,
  Info
} from 'lucide-react';
import QrContactCard from './QrContactCard.jsx';
import AutoScrollList from './AutoScrollList.jsx';
import { formatMaskedNim, formatNumber, formatNumberComma, formatRupiah } from '../../utils/formatters.js';

function KpiSparkle({ colorClass }) {
  return <div className={`w-2 h-2 rounded-none ${colorClass}`} />;
}

function GenderDonut({ femalePct = 56, malePct = 44, femaleCount = 0, maleCount = 0, total = 0 }) {
  return (
    <div className="tv-subcard rounded-xl p-3 flex flex-col justify-between border border-white/[0.06]">
      <span className="text-[13px] text-on-surface-variant uppercase font-semibold tracking-[0.03em]">
        JENIS KELAMIN
      </span>
      <div className="flex items-center gap-3 py-1">
        <div className="relative w-[72px] h-[72px] shrink-0 flex items-center justify-center">
          <svg className="w-full h-full -rotate-90 drop-shadow-[0_2px_8px_rgba(0,0,0,0.4)]" viewBox="0 0 36 36">
            <path
              className="text-white/[0.08]"
              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              fill="none"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="text-tertiary-fixed-dim"
              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              fill="none"
              stroke="currentColor"
              strokeDasharray={`${malePct}, 100`}
              strokeWidth="4"
            />
            <path
              className="text-error"
              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              fill="none"
              stroke="currentColor"
              strokeDasharray={`${femalePct}, 100`}
              strokeDashoffset={`-${malePct}`}
              strokeWidth="4"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-[10px] text-on-surface-variant leading-none tracking-[0.03em]">TOTAL</span>
            <span className="font-display text-[15px] font-bold text-on-surface leading-tight tabular-nums">
              {total >= 1000 ? `${(total / 1000).toFixed(1)}k` : total}
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-1.5 min-w-0">
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full bg-error shrink-0 shadow-[0_0_8px_rgba(255,180,171,0.5)]" />
            <span className="text-[15px] text-on-surface font-medium truncate">
              Wanita {femalePct}%{' '}
              <span className="text-on-surface-variant font-normal tabular-nums">({femaleCount})</span>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full bg-tertiary-fixed-dim shrink-0 shadow-[0_0_8px_rgba(189,194,255,0.5)]" />
            <span className="text-[15px] text-on-surface font-medium truncate">
              Pria {malePct}%{' '}
              <span className="text-on-surface-variant font-normal tabular-nums">({maleCount})</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

function BranchHourlyChart({ hourlyTrend = [] }) {
  const points = hourlyTrend.length > 0
    ? hourlyTrend
    : [
        { hour: '08:00', count: 24 },
        { hour: '09:00', count: 42 },
        { hour: '10:00', count: 68 },
        { hour: '11:00', count: 85 },
        { hour: '12:00', count: 92 },
        { hour: '13:00', count: 74 },
        { hour: '14:00', count: 58 },
        { hour: '15:00', count: 36 },
        { hour: '16:00', count: 18 }
      ];

  const maxCount = Math.max(10, ...points.map((p) => p.count));
  const peakPoint = points.reduce((best, p) => (p.count > best.count ? p : best), points[0]);

  const coords = points.map((p, idx) => {
    const x = 30 + (idx * 700) / Math.max(1, points.length - 1);
    const y = 160 - (p.count / maxCount) * 135;
    return { ...p, x, y };
  });

  const linePath = coords.map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x},${c.y}`).join(' ');
  const areaPath = `${linePath} L ${coords[coords.length - 1].x},180 L ${coords[0].x},180 Z`;

  return (
    <div className="tv-card rounded-xl p-4 flex flex-col flex-1 border border-white/[0.08]">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2.5">
          <span className="w-2.5 h-2.5 rounded-sm bg-secondary shadow-[0_0_8px_rgba(68,226,205,0.6)]" />
          <h2 className="font-display text-[24px] font-semibold tracking-tight text-on-surface">
            Tren Kunjungan Jam Operasional Cabang
          </h2>
        </div>
        <span className="text-[14px] px-3 py-1 rounded-full bg-white/[0.04] border border-white/[0.08] text-on-surface-variant uppercase tracking-[0.03em] font-semibold">
          08:00 — 16:00 WIB
        </span>
      </div>

      <div className="relative w-full flex-1 min-h-[180px] flex flex-col justify-between pt-2 tv-chart-grid rounded-lg">
        <svg className="w-full h-44 overflow-visible drop-shadow-[0_4px_10px_rgba(68,226,205,0.22)]" preserveAspectRatio="none" viewBox="0 0 760 180">
          <defs>
            <linearGradient id="branchTealArea" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="#44e2cd" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#44e2cd" stopOpacity="0.02" />
            </linearGradient>
          </defs>
          <path d={areaPath} fill="url(#branchTealArea)" />
          <path d={linePath} fill="none" stroke="#44e2cd" strokeLinecap="round" strokeWidth="3.5" />
          {coords.map((pt) => {
            const isPeak = pt.hour === peakPoint.hour;
            return (
              <circle
                key={pt.hour}
                cx={pt.x}
                cy={pt.y}
                r={isPeak ? 6.5 : 4.5}
                fill={isPeak ? '#fbbf24' : '#0f131d'}
                stroke={isPeak ? '#0f131d' : '#44e2cd'}
                strokeWidth="2.5"
              />
            );
          })}
        </svg>

        <div className="flex justify-between text-on-surface-variant text-[14px] pt-2 border-t border-white/[0.08]">
          {coords.map((pt) => {
            const isPeak = pt.hour === peakPoint.hour;
            return (
              <span key={pt.hour} className="flex flex-col items-center">
                <span className={isPeak ? 'text-primary-container font-semibold' : ''}>{pt.hour}</span>
                <span className={`font-display tabular-nums font-bold ${isPeak ? 'text-primary-container' : 'text-secondary'}`}>
                  {pt.count} {isPeak ? 'PEAK' : ''}
                </span>
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default function SlideOne({ snapshot, config }) {
  const vis = config?.widgetVisibility || {};
  const isCabang = config?.activeMode === 'cabang';
  const kunjungan = snapshot?.kunjungan || {};
  const transaksi = snapshot?.transaksi || {};
  const koleksi = snapshot?.koleksi || {};
  const keterlambatan = snapshot?.keterlambatan || {};

  // === MODE CABANG LAYOUT ===
  if (isCabang) {
    const overdueItems = keterlambatan.items || [];
    const popularBooks = koleksi.popularBooks || [];
    const cabangKpis = [
      {
        visible: vis.kunjungan_per_lantai !== false,
        title: 'Pengunjung Cabang Hari Ini',
        icon: Users,
        iconTone: 'text-secondary',
        value: kunjungan.totalToday,
        unit: 'Orang',
        sub: `• Kapasitas Terisi ${kunjungan.capacityPct || 68}% • ${snapshot?.branchName}`,
        subTone: 'text-secondary'
      },
      {
        visible: vis.sirkulasi_hari_ini !== false,
        title: 'Peminjaman Hari Ini',
        icon: BookOpen,
        iconTone: 'text-primary-container',
        value: transaksi.peminjamanHariIni,
        unit: 'Buku',
        sub: '• Target Harian 50 • Sirkulasi Aktif',
        subTone: 'text-primary-container'
      },
      {
        visible: vis.sirkulasi_hari_ini !== false,
        title: 'Pengembalian Hari Ini',
        icon: RotateCcw,
        iconTone: 'text-tertiary',
        value: transaksi.pengembalianHariIni,
        unit: 'Buku',
        sub: `• Ketepatan Waktu ${transaksi.ketepatanWaktuPct || 92.4}% Terdata`,
        subTone: 'text-tertiary'
      },
      {
        visible: true,
        title: 'Bebas Pustaka Cabang',
        icon: BadgeCheck,
        iconTone: 'text-secondary',
        value: transaksi.bebasPustakaHariIni,
        unit: 'Terbit',
        sub: '• Verifikasi Otomatis OPAC Cabang',
        subTone: 'text-on-surface-variant'
      }
    ].filter((k) => k.visible);

    return (
      <div className="flex flex-col w-full h-full gap-1.5 animate-slide-in">
        {/* Top 4 KPI Cards */}
        <div className="grid grid-cols-4 gap-1.5 shrink-0">
          {cabangKpis.map((kpi, kpiIdx) => {
            const IconComp = kpi.icon;
            return (
              <div
                key={kpi.title}
                className={`tv-card rounded-xl p-3.5 border border-white/[0.08] border-t-2 ${
                  kpiIdx === 0
                    ? 'border-t-secondary/65'
                    : kpiIdx === 1
                    ? 'border-t-primary-container/65'
                    : kpiIdx === 2
                    ? 'border-t-tertiary-fixed-dim/65'
                    : 'border-t-secondary/65'
                } flex flex-col justify-between`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[14px] text-on-surface-variant uppercase tracking-[0.03em] font-semibold">
                    {kpi.title}
                  </span>
                  <IconComp className={`w-5 h-5 ${kpi.iconTone}`} />
                </div>
                <div className="my-1.5 flex items-baseline gap-2.5">
                  <span className="font-display text-[52px] leading-none font-bold tracking-tight text-on-surface tabular-nums">
                    {formatNumberComma(kpi.value)}
                  </span>
                  <span className="text-[19px] text-on-surface-variant">{kpi.unit}</span>
                </div>
                <div className={`text-[14px] ${kpi.subTone} font-medium truncate`}>{kpi.sub}</div>
              </div>
            );
          })}
        </div>

        {/* Main Middle Split 7 / 5 */}
        <div className="grid grid-cols-12 gap-1.5 flex-1 min-h-0">
          <div className="col-span-7 flex flex-col gap-1.5 min-h-0">
            <BranchHourlyChart hourlyTrend={kunjungan.hourlyTrend} />

            <div className="grid grid-cols-2 gap-1.5 shrink-0">
              {vis.anggota_gender !== false && (
                <GenderDonut
                  femalePct={kunjungan.gender?.femalePct}
                  malePct={kunjungan.gender?.malePct}
                  femaleCount={kunjungan.gender?.femaleCount}
                  maleCount={kunjungan.gender?.maleCount}
                  total={kunjungan.totalToday}
                />
              )}

              {vis.koleksi_terpopuler !== false && (
                <div className="tv-card rounded-xl p-3.5 border border-white/[0.08] flex flex-col h-[184px]">
                  <div className="flex items-center justify-between mb-1.5 shrink-0">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-primary-container shadow-[0_0_8px_rgba(251,191,36,0.55)]" />
                      <h3 className="font-display text-[18px] font-semibold text-on-surface">
                        Koleksi Populer Cabang
                      </h3>
                    </div>
                    <span className="text-[13px] px-2 py-0.5 rounded-full bg-primary-container/10 border border-primary-container/25 text-primary-container font-semibold tracking-[0.03em]">
                      TOP {popularBooks.length}
                    </span>
                  </div>
                  <AutoScrollList
                    items={popularBooks}
                    gapClass="gap-1.5"
                    padBottomClass="pb-1.5"
                    secondsPerItem={3.5}
                    minItemsToScroll={2}
                    renderItem={(book, idx, keyPrefix) => (
                      <div
                        key={`${keyPrefix}-${book.rank || idx}`}
                        className="tv-list-row border border-white/[0.05] flex items-center justify-between px-3 py-2 rounded-lg shrink-0"
                      >
                        <div className="flex items-center gap-2.5 min-w-0 pr-2">
                          <span
                            className={`w-6 h-6 rounded-md flex items-center justify-center font-display text-[14px] font-bold shrink-0 ${
                              idx === 0
                                ? 'bg-primary-container/20 text-primary-container'
                                : 'bg-white/[0.07] text-on-surface-variant'
                            }`}
                          >
                            {idx + 1}
                          </span>
                          <span className="text-[16px] text-on-surface font-medium truncate">{book.title}</span>
                        </div>
                        <span className="font-display text-[15px] text-secondary font-bold shrink-0 tabular-nums">
                          {book.borrowCount}x
                        </span>
                      </div>
                    )}
                  />
                </div>
              )}
            </div>
          </div>

          <div className="col-span-5 flex flex-col gap-1.5 min-h-0">
            {vis.keterlambatan_masking !== false && (
              <div className="tv-card rounded-xl p-3.5 border border-white/[0.08] flex flex-col flex-1 min-h-0">
                <div className="flex items-center justify-between mb-2 pb-2 border-b border-white/[0.06] shrink-0">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-error animate-pulse shadow-[0_0_8px_rgba(255,180,171,0.6)]" />
                    <h2 className="font-display text-[23px] font-semibold text-on-surface">
                      Keterlambatan Buku Cabang
                    </h2>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-md bg-error-container/45 border border-error/25 text-error text-[13px] font-semibold uppercase tracking-[0.02em]">
                      PERLU PENGEMBALIAN
                    </span>
                    <span className="text-[14px] text-on-surface-variant tabular-nums font-medium">
                      {keterlambatan.totalOverdueCount || overdueItems.length} Terpantau
                    </span>
                  </div>
                </div>

                <AutoScrollList
                  items={overdueItems}
                  gapClass="gap-1.5"
                  padBottomClass="pb-1.5"
                  secondsPerItem={4}
                  minItemsToScroll={2}
                  emptyText="Tidak ada keterlambatan pengembalian buku"
                  renderItem={(item, i, keyPrefix) => (
                    <div
                      key={`${keyPrefix}-${item.loanId || i}`}
                      className="tv-list-row border border-white/[0.05] border-l-2 border-l-error/65 flex items-center justify-between p-3 rounded-lg shrink-0"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-full bg-surface-bright/80 border border-white/[0.08] flex items-center justify-center font-display font-bold text-on-surface text-[16px] shrink-0">
                          {item.initials}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-[18px] font-semibold text-on-surface truncate">
                              {item.memberName}
                            </span>
                            <span className="text-[14px] text-on-surface-variant tabular-nums">
                              {formatMaskedNim(item.maskedNim)}
                            </span>
                          </div>
                          <span className="text-[15px] text-on-surface-variant truncate block mt-0.5">
                            {item.bookTitle}
                          </span>
                        </div>
                      </div>
                      <div className="flex flex-col items-end shrink-0 pl-2">
                        <span className="text-[13px] px-2 py-0.5 rounded-md bg-error/15 border border-error/25 text-error font-semibold">
                          Terlambat {item.daysLate} Hari
                        </span>
                        <span className="font-display text-[17px] font-bold text-primary-container mt-1 tabular-nums">
                          {formatRupiah(item.fineAmount)}
                        </span>
                      </div>
                    </div>
                  )}
                />

                <div className="mt-2 flex items-center gap-2 text-on-surface-variant text-[14px] bg-white/[0.04] border border-white/[0.07] p-2.5 rounded-lg shrink-0">
                  <Info className="w-4 h-4 text-secondary shrink-0" />
                  <span className="truncate">
                    {snapshot?.localNotices?.[0]?.text ||
                      `Pengembalian mandiri drop box tersedia di lobi ${snapshot?.branchName || 'Cabang'}`}
                  </span>
                </div>
              </div>
            )}

            <QrContactCard config={config} compact />
          </div>
        </div>
      </div>
    );
  }

  // === MODE PUSAT LAYOUT ===
  const floors = kunjungan.floors || [
    { name: 'Lt. 1 Sirkulasi', count: 520 },
    { name: 'Lt. 2 Referensi', count: 415 },
    { name: 'Ruang Baca', count: 310 }
  ];
  const faculties = kunjungan.faculties || [];
  const maxFaculty = Math.max(1, ...faculties.map((f) => f.count));
  const barColors = [
    'bg-secondary text-secondary',
    'bg-tertiary-fixed-dim text-tertiary-fixed-dim',
    'bg-primary-container text-primary-container',
    'bg-outline text-on-surface-variant'
  ];

  const txCards = [
    { label: 'PEMINJAMAN', value: transaksi.peminjamanHariIni, sub: 'Buku Fisik', pct: 76, color: 'text-primary', bar: 'bg-primary', icon: BookOpen },
    { label: 'PENGEMBALIAN', value: transaksi.pengembalianHariIni, sub: 'Drop Box & Meja', pct: 88, color: 'text-secondary', bar: 'bg-secondary', icon: RotateCcw },
    { label: 'VALIDASI / AKTIVASI', value: transaksi.validasiAktivasiHariIni, sub: 'Kartu KTM/RFID', pct: 45, color: 'text-tertiary-fixed-dim', bar: 'bg-tertiary-fixed-dim', icon: IdCard },
    { label: 'BEBAS PUSTAKA', value: transaksi.bebasPustakaHariIni, sub: 'Surat Yudisium', pct: 92, color: 'text-secondary', bar: 'bg-secondary', icon: ShieldCheck },
    { label: 'PENDAFTARAN BARU', value: transaksi.pendaftaranBaruHariIni, sub: 'Anggota Baru', pct: 38, color: 'text-primary-container', bar: 'bg-primary-container', icon: UserPlus },
    { label: 'PENYELESAIAN DENDA', value: transaksi.penyelesaianDendaHariIni, sub: 'Cashless QRIS', pct: 24, color: 'text-on-surface', bar: 'bg-outline', icon: CreditCard }
  ];

  return (
    <div className="flex flex-col w-full h-full gap-1.5 animate-slide-in">
      {/* SECTION 1: TOP KPI ROW */}
      <div className="grid grid-cols-3 gap-1.5 shrink-0 h-[158px]">
        {vis.kunjungan_per_lantai !== false && (
          <div className="tv-card rounded-xl p-3.5 border border-white/[0.08] border-t-2 border-t-secondary/65 flex flex-col justify-between relative overflow-hidden">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-secondary" />
                <span className="text-[14px] text-on-surface-variant uppercase font-semibold tracking-[0.03em]">
                  Kunjungan Hari Ini
                </span>
              </div>
            </div>
            <div className="flex items-baseline gap-2.5">
              <span className="font-display text-[52px] leading-none text-on-surface font-bold tracking-tight tabular-nums">
                {formatNumberComma(kunjungan.totalToday)}
              </span>
              <span className="text-[15px] text-on-surface-variant font-medium">Pemustaka Terdata</span>
            </div>
            <div className="flex items-center gap-1.5 flex-wrap">
              {floors.slice(0, 3).map((fl, idx) => (
                <span
                  key={fl.name}
                  className="text-[13px] text-on-surface bg-white/[0.04] border border-white/[0.07] px-2.5 py-0.5 rounded-md font-medium"
                >
                  {fl.name}:{' '}
                  <strong
                    className={`font-display font-bold tabular-nums ${
                      idx === 0 ? 'text-primary' : idx === 1 ? 'text-secondary' : 'text-tertiary-fixed-dim'
                    }`}
                  >
                    {formatNumberComma(fl.count)}
                  </strong>
                </span>
              ))}
            </div>
          </div>
        )}

        {vis.total_transaksi_slims !== false && (
          <div className="tv-card rounded-xl p-3.5 border border-white/[0.08] border-t-2 border-t-tertiary-fixed-dim/65 flex flex-col justify-between relative overflow-hidden">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ArrowLeftRight className="w-4 h-4 text-tertiary-fixed-dim" />
                <span className="text-[14px] text-on-surface-variant uppercase font-semibold tracking-[0.03em]">
                  Total Transaksi s/d Hari Ini
                </span>
              </div>
              <span className="text-[13px] text-tertiary-fixed-dim bg-tertiary-container/15 border border-tertiary-fixed-dim/25 px-2.5 py-0.5 rounded-full font-semibold tracking-[0.02em]">
                {transaksi.academicYear || 'TA 2026/2027'}
              </span>
            </div>
            <div className="flex items-baseline gap-2.5">
              <span className="font-display text-[52px] leading-none text-tertiary-fixed-dim font-bold tracking-tight tabular-nums">
                {formatNumberComma(transaksi.totalAkumulasi)}
              </span>
              <span className="text-[15px] text-on-surface-variant font-medium">Eks Sirkulasi</span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[14px] text-on-surface-variant truncate">
                Akumulasi sirkulasi fisik & digital aktif
              </span>
              <span className="text-[13px] text-on-surface font-semibold bg-white/[0.04] border border-white/[0.07] px-2.5 py-0.5 rounded-md shrink-0">
                {transaksi.rfidIntegrity || '99.8%'} Integritas RFID
              </span>
            </div>
          </div>
        )}

        <div className="tv-card rounded-xl p-3.5 border border-white/[0.08] border-t-2 border-t-primary-container/65 flex flex-col justify-between relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BadgeCheck className="w-4 h-4 text-secondary" />
              <span className="text-[14px] text-on-surface-variant uppercase font-semibold tracking-[0.03em]">
                Bebas Pustaka Hari Ini
              </span>
            </div>
            <div className="flex items-center gap-1.5 bg-secondary/10 border border-secondary/25 px-2.5 py-0.5 rounded-full">
              <div className="w-1.5 h-1.5 rounded-full bg-secondary animate-pulse" />
              <span className="text-[13px] text-secondary font-semibold">Tervalidasi Sistem</span>
            </div>
          </div>
          <div className="flex items-baseline gap-2.5">
            <span className="font-display text-[52px] leading-none text-secondary font-bold tracking-tight tabular-nums">
              {formatNumberComma(transaksi.bebasPustakaHariIni)}
            </span>
            <span className="text-[15px] text-on-surface-variant font-medium">Berkas Yudisium Selesai</span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[14px] text-on-surface-variant truncate">
              Rata-rata verifikasi:{' '}
              <strong className="text-on-surface font-semibold">
                {transaksi.rataVerifikasiMenit || 3.8} menit
              </strong>
            </span>
            <span className="text-[13px] text-primary font-semibold bg-primary-container/10 border border-primary-container/25 px-2.5 py-0.5 rounded-md shrink-0">
              0 Antrean Tertunda
            </span>
          </div>
        </div>
      </div>

      {/* SECTION 2: MAIN DUAL-PANEL GRID */}
      <div className="grid grid-cols-12 gap-1.5 flex-1 min-h-0">
        {/* LEFT PANEL: STATISTIK KUNJUNGAN KEANGGOTAAN */}
        {vis.anggota_gender !== false && (
          <div className="col-span-5 tv-card rounded-xl p-4 border border-white/[0.08] flex flex-col justify-between min-h-0">
            <div className="flex items-center justify-between pb-2 border-b border-white/[0.06] shrink-0">
              <div className="flex items-center gap-2.5">
                <KpiSparkle colorClass="bg-secondary shadow-[0_0_8px_rgba(68,226,205,0.6)]" />
                <span className="font-display text-[24px] font-semibold tracking-tight text-on-surface">
                  Statistik Kunjungan Keanggotaan
                </span>
              </div>
              <span className="text-[13px] text-on-surface-variant bg-white/[0.04] border border-white/[0.08] px-2.5 py-1 rounded-full font-semibold uppercase tracking-[0.03em]">
                HARI INI
              </span>
            </div>

            <div className="flex flex-col gap-3 my-1">
              <div className="flex items-center justify-between text-[13px] text-on-surface-variant uppercase font-semibold tracking-[0.03em]">
                <span>DISTRIBUSI UNIT / FAKULTAS</span>
                <span>VOLUME PEMUSTAKA</span>
              </div>

              {faculties.slice(0, 4).map((fac, idx) => {
                const pct = Math.max(8, Math.round((fac.count / maxFaculty) * 90));
                const [barClass, textClass] = barColors[idx % barColors.length].split(' ');
                return (
                  <div key={fac.name} className="space-y-1.5">
                    <div className="flex justify-between items-center">
                      <span className="text-[18px] text-on-surface font-medium truncate pr-3">
                        {fac.name}
                      </span>
                      <span className={`font-display text-[20px] font-bold tabular-nums ${textClass}`}>
                        {formatNumber(fac.count)}
                      </span>
                    </div>
                    <div className="w-full bg-white/[0.06] h-2.5 rounded-full overflow-hidden">
                      <div className={`${barClass} h-full rounded-full transition-all duration-500 shadow-[0_0_10px_rgba(255,255,255,0.12)]`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="grid grid-cols-2 gap-1.5 pt-2.5 border-t border-white/[0.07] shrink-0">
              <GenderDonut
                femalePct={kunjungan.gender?.femalePct}
                malePct={kunjungan.gender?.malePct}
                femaleCount={kunjungan.gender?.femaleCount}
                maleCount={kunjungan.gender?.maleCount}
                total={kunjungan.totalToday}
              />

              <div className="tv-subcard rounded-xl p-3 border border-white/[0.06] flex flex-col justify-between">
                <span className="text-[13px] text-on-surface-variant uppercase font-semibold tracking-[0.03em]">
                  RENTANG USIA
                </span>
                <div className="space-y-1.5 py-1">
                  {(kunjungan.ageGroups || []).slice(0, 2).map((grp, idx) => (
                    <div key={grp.label}>
                      <div className="flex items-center justify-between text-[15px] mb-1">
                        <span className="text-on-surface font-medium">{grp.label}</span>
                        <span className={`font-display font-bold tabular-nums ${idx === 0 ? 'text-secondary' : 'text-tertiary-fixed-dim'}`}>
                          {grp.pct}%
                        </span>
                      </div>
                      <div className="w-full bg-white/[0.07] h-2 rounded-full overflow-hidden">
                        <div
                          className={`${
                            idx === 0
                              ? 'bg-gradient-to-r from-secondary-container to-secondary'
                              : 'bg-gradient-to-r from-tertiary-container to-tertiary-fixed-dim'
                          } h-full rounded-full`}
                          style={{ width: `${grp.pct}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
                <span className="text-[13px] text-on-surface-variant truncate block pt-1.5 border-t border-white/[0.07]">
                  Top: {(kunjungan.topPrograms || ['Manajemen', 'T. Informatika', 'Hukum']).join(', ')}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* RIGHT PANEL: TRANSAKSI ADMINISTRASI & QR KONTAK */}
        <div
          className={`${
            vis.anggota_gender !== false ? 'col-span-7' : 'col-span-12'
          } flex flex-col justify-between gap-1.5 min-h-0`}
        >
          {vis.sirkulasi_hari_ini !== false && (
            <div className="tv-card rounded-xl p-4 border border-white/[0.08] flex-1 flex flex-col justify-between min-h-0">
              <div className="flex items-center justify-between shrink-0 pb-2 mb-2 border-b border-white/[0.06]">
                <div className="flex items-center gap-2.5">
                  <KpiSparkle colorClass="bg-primary-container shadow-[0_0_8px_rgba(251,191,36,0.6)]" />
                  <span className="font-display text-[24px] font-semibold tracking-tight text-on-surface">
                    Transaksi Administrasi Hari Ini
                  </span>
                </div>
                <div className="flex items-center gap-1.5 bg-secondary/10 border border-secondary/25 px-3 py-1 rounded-full">
                  <RefreshCw className="w-3.5 h-3.5 text-secondary" />
                  <span className="text-[13px] text-secondary uppercase font-semibold tracking-[0.03em]">
                    LIVE GATEWAY RFID
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-1.5 flex-1">
                {txCards.map((tx) => {
                  const IconComp = tx.icon;
                  return (
                    <div
                      key={tx.label}
                      className="tv-subcard rounded-xl p-3 border border-white/[0.06] flex flex-col justify-between"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[13px] text-on-surface-variant uppercase font-semibold tracking-[0.02em]">
                          {tx.label}
                        </span>
                        <IconComp className={`w-4 h-4 ${tx.color}`} />
                      </div>
                      <div className="flex items-baseline justify-between mt-1">
                        <span className={`font-display text-[40px] leading-none font-bold tracking-tight tabular-nums ${tx.color}`}>
                          {formatNumberComma(tx.value)}
                        </span>
                        <span className="text-[14px] text-on-surface-variant font-medium">
                          {tx.sub}
                        </span>
                      </div>
                      <div className="w-full bg-white/[0.06] h-1.5 rounded-full overflow-hidden mt-2">
                        <div className={`${tx.bar} h-full rounded-full`} style={{ width: `${tx.pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <QrContactCard config={config} />
        </div>
      </div>
    </div>
  );
}
