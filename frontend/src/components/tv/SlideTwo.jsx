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
    <div className="flex flex-col w-full h-full gap-5 justify-between">
      {/* Top KPI Row (3 Equal Cards) */}
      <div className="grid grid-cols-3 gap-6 shrink-0 h-[176px]">
        {vis.koleksi_judul_eks !== false && (
          <div className="bg-surface-container p-5 rounded-xl border border-surface-variant/30 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-secondary" />
                <span className="text-[12px] text-on-surface-variant uppercase tracking-[0.09em] font-semibold">
                  TOTAL KOLEKSI BUKU
                </span>
              </div>
              <BookOpen className="w-5 h-5 text-secondary" />
            </div>
            <div className="flex items-baseline gap-2.5">
              <span className="font-display text-[64px] leading-none font-bold text-on-surface tabular-nums tracking-[-0.03em]">
                {formatNumberComma(koleksi.totalJudul)}
              </span>
              <span className="font-display text-[22px] text-on-surface-variant font-medium">
                Judul
              </span>
            </div>
            <div>
              <div className="w-full bg-surface-variant h-1.5 overflow-hidden mb-2">
                <div className="bg-secondary h-full w-[78%]" />
              </div>
              <div className="flex items-center justify-between text-[12px] text-on-surface-variant">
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
          <div className="bg-surface-container p-5 rounded-xl border border-surface-variant/30 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-primary-container" />
                <span className="text-[12px] text-on-surface-variant uppercase tracking-[0.09em] font-semibold">
                  TOTAL RESOURCE INTERNAL
                </span>
              </div>
              <Cloud className="w-5 h-5 text-primary-container" />
            </div>
            <div className="flex items-baseline gap-2.5">
              <span className="font-display text-[64px] leading-none font-bold text-on-surface tabular-nums tracking-[-0.03em]">
                {formatNumberComma(koleksi.totalResourceInternal)}
              </span>
              <span className="font-display text-[22px] text-primary font-medium">
                Terkatalog
              </span>
            </div>
            <div className="flex items-center justify-between text-[12px] bg-surface-container-high px-3 py-1.5 rounded">
              <span className="text-on-surface-variant truncate">
                E-Book, Jurnal Lokal & Modul Pembelajaran
              </span>
              <span className="text-secondary font-semibold shrink-0 flex items-center gap-1.5 ml-2">
                <span className="w-1.5 h-1.5 rounded-full bg-secondary" />
                {koleksi.aksesMandiriPct || '99.4%'} Akses Mandiri
              </span>
            </div>
          </div>
        )}

        {vis.karya_ilmiah_ta !== false && (
          <div className="bg-surface-container p-5 rounded-xl border border-surface-variant/30 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-tertiary-fixed-dim" />
                <span className="text-[12px] text-on-surface-variant uppercase tracking-[0.09em] font-semibold">
                  PENERIMAAN KARYA ILMIAH (TA)
                </span>
              </div>
              <span className="text-[11px] px-2 py-0.5 rounded bg-surface-container-high text-secondary font-semibold tracking-[0.06em]">
                DIKTI INTEGRATED
              </span>
            </div>
            <div className="grid grid-cols-4 gap-2 my-auto">
              {[
                { label: 'D3 / TA', val: karya.counts?.d3Ta, tone: 'text-on-surface' },
                { label: 'Skripsi S1', val: karya.counts?.skripsiS1, tone: 'text-primary' },
                { label: 'Tesis S2', val: karya.counts?.tesisS2, tone: 'text-secondary' },
                { label: 'Disertasi S3', val: karya.counts?.disertasiS3, tone: 'text-tertiary-fixed-dim' }
              ].map((item) => (
                <div key={item.label} className="bg-surface-container-high p-2 rounded text-center">
                  <span className="text-[11px] text-on-surface-variant font-medium block">{item.label}</span>
                  <span className={`font-display text-[21px] leading-tight ${item.tone} tabular-nums font-bold block mt-0.5`}>
                    {formatNumberComma(item.val)}
                  </span>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between text-[12px] text-on-surface-variant">
              <span className="truncate">{karya.periodeLabel || 'Akumulasi Wisuda'}</span>
              <span className="font-display text-primary font-semibold shrink-0 tabular-nums">
                {formatNumberComma(karya.counts?.total)} Dokumen Tersimpan
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Main Middle Section (50% Left / 50% Right) */}
      <div className="grid grid-cols-2 gap-6 flex-1 min-h-0">
        {/* Left Column: Popular Books (Auto-Scroll) & Latest Thesis (Auto-Scroll) */}
        <div className="flex flex-col gap-5 h-full min-h-0">
          {vis.koleksi_terpopuler !== false && (
            <div className="bg-surface-container p-5 rounded-xl border border-surface-variant/30 flex flex-col flex-1 min-h-0">
              <div className="flex items-center justify-between pb-3 shrink-0">
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-primary-container" />
                  <span className="font-display text-[15px] text-on-surface uppercase tracking-[0.06em] font-semibold">
                    KOLEKSI POPULER & SIRKULASI TERBANYAK
                  </span>
                </div>
                <span className="text-[11px] text-on-surface-variant bg-surface-container-high px-2.5 py-0.5 rounded font-semibold tracking-[0.08em]">
                  BULAN INI • AUTO SCROLL
                </span>
              </div>

              <AutoScrollList
                items={popularBooks}
                gapClass="gap-2"
                padBottomClass="pb-2"
                secondsPerItem={3.6}
                minItemsToScroll={3}
                emptyText="Belum ada data koleksi populer"
                renderItem={(book, idx, keyPrefix) => (
                  <div
                    key={`${keyPrefix}-${book.rank || idx}`}
                    className="flex items-center justify-between bg-surface-container-low px-4 py-2.5 rounded shrink-0"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-6 h-6 rounded font-display text-[13px] flex items-center justify-center font-bold shrink-0 ${
                          rankStyles[idx % rankStyles.length]
                        }`}
                      >
                        {book.rank || String(idx + 1).padStart(2, '0')}
                      </span>
                      <BookMarked className="w-4 h-4 text-on-surface-variant shrink-0" />
                      <div className="min-w-0">
                        <span className="text-[15px] text-on-surface font-medium truncate block leading-snug">
                          {book.title}
                        </span>
                        <span className="text-[12px] text-on-surface-variant truncate block">
                          {book.category} • {book.author}
                        </span>
                      </div>
                    </div>
                    <span
                      className={`text-[12px] px-2.5 py-1 rounded font-semibold tabular-nums shrink-0 ml-2 ${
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
            <div className="bg-surface-container p-5 rounded-xl border border-surface-variant/30 flex flex-col flex-1 min-h-0">
              <div className="flex items-center justify-between pb-3 shrink-0">
                <div className="flex items-center gap-2">
                  <Microscope className="w-5 h-5 text-secondary" />
                  <span className="font-display text-[15px] text-on-surface uppercase tracking-[0.06em] font-semibold">
                    KOLEKSI TERBARU KARYA ILMIAH MASUK
                  </span>
                </div>
                <span className="text-[11px] text-secondary flex items-center gap-1.5 font-semibold tracking-[0.08em]">
                  <span className="w-1.5 h-1.5 rounded-full bg-secondary animate-pulse" />
                  INGEST STREAM
                </span>
              </div>

              <AutoScrollList
                items={latestThesis}
                gapClass="gap-2"
                padBottomClass="pb-2"
                secondsPerItem={4.2}
                minItemsToScroll={2}
                emptyText="Belum ada karya ilmiah terbaru"
                renderItem={(item, idx, keyPrefix) => (
                  <div
                    key={`${keyPrefix}-${item.id || idx}`}
                    className="bg-surface-container-low px-4 py-2.5 rounded flex flex-col justify-between shrink-0"
                  >
                    <div className="flex items-center justify-between gap-2 mb-0.5">
                      <span
                        className={`text-[11px] px-2 py-0.5 rounded font-bold uppercase tracking-[0.08em] ${
                          idx % 3 === 0
                            ? 'bg-primary-container/20 text-primary'
                            : idx % 3 === 1
                            ? 'bg-secondary/20 text-secondary'
                            : 'bg-tertiary-container/30 text-tertiary'
                        }`}
                      >
                        {item.badge}
                      </span>
                      <span className="text-[11px] text-on-surface-variant tabular-nums font-mono">
                        REPOS-ID: {item.id}
                      </span>
                    </div>
                    <span className="text-[15px] text-on-surface font-medium truncate block leading-snug">
                      {item.title}
                    </span>
                    <div className="flex items-center justify-between text-[12px] text-on-surface-variant">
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
          <div className="bg-surface-container p-5 rounded-xl border border-surface-variant/30 flex flex-col h-full min-h-0">
            <div className="flex items-center justify-between pb-3 shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded bg-error-container/40 flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-5 h-5 text-error" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-display text-[15px] text-on-surface uppercase tracking-[0.06em] font-semibold">
                      INFORMASI KETERLAMBATAN PENGEMBALIAN BUKU
                    </span>
                    <span className="text-[11px] px-2 py-0.5 rounded bg-error-container/40 text-error font-bold tracking-[0.06em]">
                      PERLU PENGEMBALIAN
                    </span>
                  </div>
                  <span className="text-[12px] text-on-surface-variant block mt-0.5">
                    Pelanggaran Sirkulasi Melewati Batas Waktu Peminjaman (Privasi NIM Tersensor)
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2 bg-surface-container-high px-3 py-1.5 rounded shrink-0">
                <UserX className="w-4 h-4 text-error" />
                <span className="text-[12px] text-error font-bold tabular-nums">
                  {keterlambatan.totalOverdueCount || overdueItems.length} Mahasiswa Terpantau
                </span>
              </div>
            </div>

            <AutoScrollList
              items={overdueItems}
              gapClass="gap-2.5"
              padBottomClass="pb-2.5"
              secondsPerItem={3.8}
              minItemsToScroll={3}
              emptyText="Tidak ada keterlambatan pengembalian buku"
              renderItem={(row, idx, keyPrefix) => (
                <div
                  key={`${keyPrefix}-${row.loanId || idx}`}
                  className="bg-surface-container-low px-4 py-3 rounded flex items-center justify-between min-h-[72px] shrink-0"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div
                      className={`w-11 h-11 rounded-full bg-surface-bright flex items-center justify-center font-display text-[15px] font-bold shrink-0 ${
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
                        <span className="text-[18px] text-on-surface font-semibold truncate leading-none">
                          {row.memberName}
                        </span>
                        <span className="text-[12px] text-on-surface-variant tabular-nums font-mono">
                          | {formatMaskedNim(row.maskedNim)}
                        </span>
                      </div>
                      <span className="text-[12px] text-on-surface-variant block mt-1 truncate">
                        {row.faculty}
                      </span>
                      <div className="flex items-center gap-1.5 mt-1">
                        <BookOpen className="w-3.5 h-3.5 text-on-surface-variant shrink-0" />
                        <span className="text-[14px] text-primary font-medium truncate">
                          {row.bookTitle}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right shrink-0 ml-3 flex flex-col items-end gap-1">
                    <span
                      className={`text-[11px] px-2.5 py-0.5 rounded font-bold ${
                        row.daysLate >= 5
                          ? 'bg-error-container/40 text-error'
                          : 'bg-primary-container/20 text-primary-container'
                      }`}
                    >
                      Terlambat {row.daysLate} Hari
                    </span>
                    <span className="font-display text-[21px] text-primary font-bold tabular-nums">
                      {formatRupiah(row.fineAmount)}
                    </span>
                  </div>
                </div>
              )}
            />

            <div className="mt-3 bg-surface-container-high px-4 py-2.5 rounded flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <QrCode className="w-4 h-4 text-primary-container shrink-0" />
                <span className="text-[12px] text-on-surface-variant truncate">
                  Pembayaran denda & perpanjangan mandiri melalui QRIS / Portal OPAC:{' '}
                  <span className="text-primary font-medium underline">
                    {config?.portalUrl || 'https://opac.univ.ac.id'}
                  </span>
                </span>
              </div>
              <span className="text-[11px] text-secondary font-bold uppercase tracking-[0.08em] shrink-0 pl-2">
                HELPDESK AKTIF
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
