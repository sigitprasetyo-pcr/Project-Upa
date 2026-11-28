import React from 'react';
import {
  BookOpen,
  Cloud,
  TrendingUp,
  BookMarked,
  Microscope,
  AlertTriangle,
  UserX,
  QrCode
} from 'lucide-react';
import AutoScrollList from './AutoScrollList.jsx';
import { formatMaskedNim, formatNumberComma, formatRupiah } from '../../utils/formatters.js';

export default function SlideTwo({ snapshot, config }) {
  const vis = config?.widgetVisibility || {};
  const koleksi = snapshot?.koleksi || {};
  const karya = snapshot?.karyaIlmiah || {};
  const keterlambatan = snapshot?.keterlambatan || {};
  const popularBooks = koleksi.popularBooks || [];
  const latestThesis = karya.latest || [];
  const overdueItems = keterlambatan.items || [];

  const rankStyles = [
    'bg-secondary/20 text-secondary',
    'bg-tertiary-container/30 text-tertiary',
    'bg-primary-container/20 text-primary-container',
    'bg-surface-bright text-on-surface'
  ];
  const badgeStyles = [
    'bg-secondary/15 text-secondary',
    'bg-tertiary-container/20 text-tertiary',
    'bg-primary-container/15 text-primary',
    'bg-surface-bright text-on-surface-variant'
  ];

  return (
    <div className="flex flex-col w-full h-full gap-1.5 justify-between animate-slide-in">
      {/* Top KPI Row (3 Equal Cards) */}
      <div className="grid grid-cols-3 gap-1.5 shrink-0 h-[182px]">
        {vis.koleksi_judul_eks !== false && (
          <div className="tv-card p-3.5 rounded-xl border border-white/[0.08] border-t-2 border-t-secondary/65 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-sm bg-secondary shadow-[0_0_8px_rgba(68,226,205,0.6)]" />
                <span className="text-[14px] text-on-surface-variant uppercase tracking-[0.03em] font-semibold">
                  TOTAL KOLEKSI BUKU
                </span>
              </div>
              <BookOpen className="w-5 h-5 text-secondary" />
            </div>
            <div className="flex items-baseline gap-2.5">
              <span className="font-display text-[66px] leading-none font-bold text-on-surface tabular-nums tracking-tight">
                {formatNumberComma(koleksi.totalJudul)}
              </span>
              <span className="font-display text-[24px] text-on-surface-variant font-medium">
                Judul
              </span>
            </div>
            <div>
              <div className="w-full bg-white/[0.06] h-2 rounded-full overflow-hidden mb-1.5">
                <div className="bg-gradient-to-r from-secondary-container to-secondary h-full w-[78%] rounded-full" />
              </div>
              <div className="flex items-center justify-between text-[14px] text-on-surface-variant">
                <span className="truncate font-medium">
                  {formatNumberComma(koleksi.totalEksemplar)} Eksemplar Fisik Aktif
                </span>
                <span className="text-secondary font-semibold shrink-0">
                  {koleksi.totalFakultas || 10} Fakultas
                </span>
              </div>
            </div>
          </div>
        )}

        {vis.ebook_repositori !== false && (
          <div className="tv-card p-3.5 rounded-xl border border-white/[0.08] border-t-2 border-t-primary-container/65 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-sm bg-primary-container shadow-[0_0_8px_rgba(251,191,36,0.55)]" />
                <span className="text-[14px] text-on-surface-variant uppercase tracking-[0.03em] font-semibold">
                  TOTAL RESOURCE INTERNAL
                </span>
              </div>
              <Cloud className="w-5 h-5 text-primary-container" />
            </div>
            <div className="flex items-baseline gap-2.5">
              <span className="font-display text-[66px] leading-none font-bold text-on-surface tabular-nums tracking-tight">
                {formatNumberComma(koleksi.totalResourceInternal)}
              </span>
              <span className="font-display text-[24px] text-primary font-medium">
                Terkatalog
              </span>
            </div>
            <div className="flex items-center justify-between text-[14px] bg-white/[0.04] border border-white/[0.06] px-3 py-1.5 rounded-lg">
              <span className="text-on-surface-variant truncate">
                E-Book, Jurnal Lokal & Modul Pembelajaran
              </span>
              <span className="text-secondary font-semibold shrink-0 flex items-center gap-1.5 ml-2">
                <span className="w-1.5 h-1.5 rounded-full bg-secondary shadow-[0_0_6px_#44e2cd]" />
                {koleksi.aksesMandiriPct || '99.4%'} Akses Mandiri
              </span>
            </div>
          </div>
        )}

        {vis.karya_ilmiah_ta !== false && (
          <div className="tv-card p-3.5 rounded-xl border border-white/[0.08] border-t-2 border-t-tertiary-fixed-dim/65 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-sm bg-tertiary-fixed-dim shadow-[0_0_8px_rgba(189,194,255,0.55)]" />
                <span className="text-[14px] text-on-surface-variant uppercase tracking-[0.03em] font-semibold">
                  PENERIMAAN KARYA ILMIAH (TA)
                </span>
              </div>
              <span className="text-[13px] px-2.5 py-0.5 rounded-full bg-secondary/10 border border-secondary/30 text-secondary font-semibold tracking-[0.02em]">
                DIKTI INTEGRATED
              </span>
            </div>
            <div className="grid grid-cols-4 gap-1.5 my-auto">
              {[
                { label: 'D3 / TA', val: karya.counts?.d3Ta, tone: 'text-on-surface' },
                { label: 'Skripsi S1', val: karya.counts?.skripsiS1, tone: 'text-primary' },
                { label: 'Tesis S2', val: karya.counts?.tesisS2, tone: 'text-secondary' },
                { label: 'Disertasi S3', val: karya.counts?.disertasiS3, tone: 'text-tertiary-fixed-dim' }
              ].map((item) => (
                <div key={item.label} className="tv-subcard border border-white/[0.06] p-2 rounded-lg text-center">
                  <span className="text-[13px] text-on-surface-variant font-medium block">{item.label}</span>
                  <span className={`font-display text-[23px] leading-tight ${item.tone} tabular-nums font-bold block mt-0.5`}>
                    {formatNumberComma(item.val)}
                  </span>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between text-[14px] text-on-surface-variant">
              <span className="truncate">
                {!karya.periodeLabel || karya.periodeLabel === 'Akumulasi Wisuda Periode Gasal 2025/2026'
                  ? 'Akumulasi Periode Wisuda Ganjil 2026/2027'
                  : karya.periodeLabel}
              </span>
              <span className="font-display text-primary font-semibold shrink-0 tabular-nums">
                {formatNumberComma(karya.counts?.total)} Dokumen Tersimpan
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Main Middle Section (50% Left / 50% Right) */}
      <div className="grid grid-cols-2 gap-1.5 flex-1 min-h-0">
        {/* Left Column: Popular Books (Auto-Scroll) & Latest Thesis (Auto-Scroll) */}
        <div className="flex flex-col gap-1.5 h-full min-h-0">
          {vis.koleksi_terpopuler !== false && (
            <div className="tv-card p-3.5 rounded-xl border border-white/[0.08] flex flex-col flex-1 min-h-0">
              <div className="flex items-center justify-between pb-2 mb-1 border-b border-white/[0.06] shrink-0">
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-primary-container" />
                  <span className="font-display text-[17px] text-on-surface uppercase tracking-[0.02em] font-semibold">
                    KOLEKSI POPULER & SIRKULASI TERBANYAK
                  </span>
                </div>
                <span className="text-[13px] text-on-surface-variant bg-white/[0.04] border border-white/[0.07] px-2.5 py-0.5 rounded-full font-semibold tracking-[0.02em]">
                  BULAN INI • AUTO SCROLL
                </span>
              </div>

              <AutoScrollList
                items={popularBooks}
                gapClass="gap-1.5"
                padBottomClass="pb-1.5"
                secondsPerItem={3.6}
                minItemsToScroll={3}
                emptyText="Belum ada data koleksi populer"
                renderItem={(book, idx, keyPrefix) => (
                  <div
                    key={`${keyPrefix}-${book.rank || idx}`}
                    className="tv-list-row border border-white/[0.05] flex items-center justify-between px-3.5 py-2 rounded-lg shrink-0"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-7 h-7 rounded-md font-display text-[15px] flex items-center justify-center font-bold shrink-0 ${
                          rankStyles[idx % rankStyles.length]
                        }`}
                      >
                        {book.rank || String(idx + 1).padStart(2, '0')}
                      </span>
                      <BookMarked className="w-4 h-4 text-on-surface-variant shrink-0" />
                      <div className="min-w-0">
                        <span className="text-[17px] text-on-surface font-medium truncate block leading-snug">
                          {book.title}
                        </span>
                        <span className="text-[14px] text-on-surface-variant truncate block">
                          {book.category} • {book.author}
                        </span>
                      </div>
                    </div>
                    <span
                      className={`text-[14px] px-2.5 py-1 rounded-md font-semibold tabular-nums shrink-0 ml-2 border border-white/[0.05] ${
                        badgeStyles[idx % badgeStyles.length]
                      }`}
                    >
                      {book.borrowCount}x Dipinjam
                    </span>
                  </div>
                )}
              />
            </div>
          )}

          {vis.karya_ilmiah_ta !== false && (
            <div className="tv-card p-3.5 rounded-xl border border-white/[0.08] flex flex-col flex-1 min-h-0">
              <div className="flex items-center justify-between pb-2 mb-1 border-b border-white/[0.06] shrink-0">
                <div className="flex items-center gap-2">
                  <Microscope className="w-5 h-5 text-secondary" />
                  <span className="font-display text-[17px] text-on-surface uppercase tracking-[0.02em] font-semibold">
                    KOLEKSI TERBARU KARYA ILMIAH MASUK
                  </span>
                </div>
                <span className="text-[13px] text-secondary bg-secondary/10 border border-secondary/25 px-2.5 py-0.5 rounded-full flex items-center gap-1.5 font-semibold tracking-[0.02em]">
                  <span className="w-1.5 h-1.5 rounded-full bg-secondary animate-pulse" />
                  INGEST STREAM
                </span>
              </div>

              <AutoScrollList
                items={latestThesis}
                gapClass="gap-1.5"
                padBottomClass="pb-1.5"
                secondsPerItem={4.2}
                minItemsToScroll={2}
                emptyText="Belum ada karya ilmiah terbaru"
                renderItem={(item, idx, keyPrefix) => (
                  <div
                    key={`${keyPrefix}-${item.id || idx}`}
                    className="tv-list-row border border-white/[0.05] px-3.5 py-2 rounded-lg flex flex-col justify-between shrink-0"
                  >
                    <div className="flex items-center justify-between gap-2 mb-0.5">
                      <span
                        className={`text-[13px] px-2 py-0.5 rounded-md font-bold uppercase tracking-[0.02em] ${
                          idx % 3 === 0
                            ? 'bg-primary-container/20 text-primary'
                            : idx % 3 === 1
                            ? 'bg-secondary/20 text-secondary'
                            : 'bg-tertiary-container/30 text-tertiary'
                        }`}
                      >
                        {item.badge}
                      </span>
                      <span className="text-[13px] text-on-surface-variant tabular-nums">
                        REPOS-ID: {item.id}
                      </span>
                    </div>
                    <span className="text-[17px] text-on-surface font-medium truncate block leading-snug">
                      {item.title}
                    </span>
                    <div className="flex items-center justify-between text-[14px] text-on-surface-variant">
                      <span className="truncate">{item.faculty}</span>
                      <span className="text-secondary font-medium shrink-0">Tahun {item.year}</span>
                    </div>
                  </div>
                )}
              />
            </div>
          )}
        </div>

        {/* Right Column: Overdue Books with Masked NIM (Auto-Scroll) */}
        {vis.keterlambatan_masking !== false && (
          <div className="tv-card p-3.5 rounded-xl border border-white/[0.08] flex flex-col h-full min-h-0">
            <div className="flex items-center justify-between pb-2 mb-1 border-b border-white/[0.06] shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-error-container/35 border border-error/25 flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-5 h-5 text-error" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-display text-[17px] text-on-surface uppercase tracking-[0.02em] font-semibold">
                      INFORMASI KETERLAMBATAN PENGEMBALIAN BUKU
                    </span>
                    <span className="text-[13px] px-2 py-0.5 rounded-md bg-error-container/40 border border-error/25 text-error font-bold tracking-[0.02em]">
                      PERLU PENGEMBALIAN
                    </span>
                  </div>
                  <span className="text-[14px] text-on-surface-variant block mt-0.5">
                    Pelanggaran Sirkulasi Melewati Batas Waktu Peminjaman (Privasi NIM Tersensor)
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2 bg-error-container/20 border border-error/25 px-3 py-1.5 rounded-lg shrink-0">
                <UserX className="w-4 h-4 text-error" />
                <span className="text-[14px] text-error font-bold tabular-nums">
                  {keterlambatan.totalOverdueCount || overdueItems.length} Mahasiswa Terpantau
                </span>
              </div>
            </div>

            <AutoScrollList
              items={overdueItems}
              gapClass="gap-1.5"
              padBottomClass="pb-1.5"
              secondsPerItem={3.8}
              minItemsToScroll={3}
              emptyText="Tidak ada keterlambatan pengembalian buku"
              renderItem={(row, idx, keyPrefix) => (
                <div
                  key={`${keyPrefix}-${row.loanId || idx}`}
                  className={`tv-list-row border border-white/[0.05] border-l-2 ${
                    row.daysLate >= 5 ? 'border-l-error/70' : 'border-l-primary-container/70'
                  } px-3.5 py-2.5 rounded-lg flex items-center justify-between min-h-[72px] shrink-0`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-11 h-11 rounded-full bg-surface-bright/80 border border-white/[0.08] flex items-center justify-center font-display text-[17px] font-bold shrink-0 ${
                        idx % 4 === 0
                          ? 'text-primary'
                          : idx % 4 === 1
                          ? 'text-secondary'
                          : idx % 4 === 2
                          ? 'text-error'
                          : 'text-tertiary'
                      }`}
                    >
                      {row.initials}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[20px] text-on-surface font-semibold truncate leading-none">
                          {row.memberName}
                        </span>
                        <span className="text-[14px] text-on-surface-variant tabular-nums">
                          | {formatMaskedNim(row.maskedNim)}
                        </span>
                      </div>
                      <span className="text-[14px] text-on-surface-variant block mt-1 truncate">
                        {row.faculty}
                      </span>
                      <div className="flex items-center gap-1.5 mt-1">
                        <BookOpen className="w-4 h-4 text-on-surface-variant shrink-0" />
                        <span className="text-[16px] text-primary font-medium truncate">
                          {row.bookTitle}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right shrink-0 ml-3 flex flex-col items-end gap-1">
                    <span
                      className={`text-[13px] px-2.5 py-0.5 rounded-md font-bold ${
                        row.daysLate >= 5
                          ? 'bg-error-container/40 text-error border border-error/25'
                          : 'bg-primary-container/20 text-primary-container border border-primary-container/25'
                      }`}
                    >
                      Terlambat {row.daysLate} Hari
                    </span>
                    <span className="font-display text-[23px] text-primary font-bold tabular-nums">
                      {formatRupiah(row.fineAmount)}
                    </span>
                  </div>
                </div>
              )}
            />

            <div className="mt-2 bg-white/[0.04] border border-white/[0.07] px-3.5 py-2 rounded-lg flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <QrCode className="w-4 h-4 text-primary-container shrink-0" />
                <span className="text-[14px] text-on-surface-variant truncate">
                  Pembayaran denda & perpanjangan mandiri melalui QRIS / Portal OPAC:{' '}
                  <span className="text-primary font-medium underline">
                    {config?.portalUrl || 'https://opac.univ.ac.id'}
                  </span>
                </span>
              </div>
              <span className="text-[13px] text-secondary font-bold uppercase tracking-[0.03em] shrink-0 pl-2">
                HELPDESK AKTIF
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
