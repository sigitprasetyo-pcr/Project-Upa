import React from 'react';
import {
  BookOpen,
  Subtitles,
  GraduationCap,
  LineChart,
  Star,
  DoorOpen,
  Users,
  ReceiptText,
  AlertTriangle,
  Cloud,
  Radio,
  ToggleRight
} from 'lucide-react';

export const WIDGET_ITEMS = [
  { key: 'koleksi_judul_eks', label: 'Koleksi Judul & Eks', slide: 'Slide 2', icon: BookOpen },
  { key: 'kunjungan_per_lantai', label: 'Kunjungan Per Lantai', slide: 'Slide 1', icon: DoorOpen },
  { key: 'running_text_ddc', label: 'Running Text DDC', slide: 'Footer', icon: Subtitles },
  { key: 'anggota_gender', label: 'Anggota & Gender', slide: 'Slide 1', icon: Users },
  { key: 'karya_ilmiah_ta', label: 'Karya Ilmiah & TA', slide: 'Slide 2', icon: GraduationCap },
  { key: 'sirkulasi_hari_ini', label: 'Sirkulasi Hari Ini', slide: 'Slide 1', icon: ReceiptText },
  { key: 'total_transaksi_slims', label: 'Total Transaksi SLiMS', slide: 'Slide 1', icon: LineChart },
  { key: 'keterlambatan_masking', label: 'Keterlambatan (Masking)', slide: 'Slide 2', icon: AlertTriangle },
  { key: 'koleksi_terpopuler', label: 'Koleksi Terpopuler', slide: 'Slide 2', icon: Star },
  { key: 'ebook_repositori', label: 'E-Book & Repositori', slide: 'Slide 2', icon: Cloud }
];

export default function WidgetToggle({ visibility = {}, onToggle }) {
  const activeCount = WIDGET_ITEMS.filter((item) => visibility[item.key] !== false).length;

  return (
    <section className="bg-surface-container rounded-2xl p-6 border border-surface-variant/45 shadow-sm">
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-surface-container-high flex items-center justify-center text-secondary border border-secondary/25 shrink-0">
            <ToggleRight className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-display text-[19px] leading-6 font-semibold tracking-tight text-on-surface">
              Visibilitas Modul Slide TV
            </h2>
            <p className="text-[13px] text-on-surface-variant mt-0.5">
              Aktifkan atau nonaktifkan kartu metrik individual pada slide TV
            </p>
          </div>
        </div>
        <span className="font-display px-3 py-1 rounded-full bg-secondary/10 border border-secondary/30 text-secondary text-[11px] font-bold tracking-[0.06em] tabular-nums shrink-0">
          {activeCount} / {WIDGET_ITEMS.length} AKTIF
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 p-3.5 bg-surface-container-lowest/80 rounded-xl border border-surface-variant/40">
        {WIDGET_ITEMS.map((item) => {
          const IconComp = item.icon;
          const isChecked = visibility[item.key] !== false;
          return (
            <label
              key={item.key}
              className={`flex items-center justify-between p-3 rounded-xl transition-all cursor-pointer border ${
                isChecked
                  ? 'bg-surface-container-low border-surface-variant/45 hover:border-secondary/45'
                  : 'bg-surface-container-lowest border-surface-variant/30 opacity-65 hover:opacity-100'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0 pr-2">
                <IconComp className={`w-4 h-4 shrink-0 ${isChecked ? 'text-secondary' : 'text-outline'}`} />
                <div className="min-w-0">
                  <span className="text-[13px] font-medium text-on-surface truncate block leading-tight">
                    {item.label}
                  </span>
                  <span className="text-[10px] text-outline uppercase tracking-wider font-medium mt-0.5 block">
                    {item.slide}
                  </span>
                </div>
              </div>
              <input
                type="checkbox"
                checked={isChecked}
                onChange={(e) => onToggle?.(item.key, e.target.checked)}
                className="accent-[#44e2cd] w-4 h-4 rounded cursor-pointer shrink-0"
              />
            </label>
          );
        })}
      </div>

      <p className="mt-3.5 text-[12px] text-on-surface-variant flex items-center gap-2">
        <Radio className="w-3.5 h-3.5 text-secondary shrink-0" />
        <span>
          Perubahan visibilitas langsung disinkronkan ke layar TV tanpa me-reload browser.
        </span>
      </p>
    </section>
  );
}
