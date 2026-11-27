import React from 'react';
import { ArrowLeftRight } from 'lucide-react';
import { formatNumber } from '../../utils/formatters.js';

export default function RunningText({ ddcClasses = [], speed = 1, terminalNode = 'TERMINAL NODE 01' }) {
  const speedClass =
    Number(speed) === 3
      ? 'animate-marquee-fast'
      : Number(speed) === 2
      ? 'animate-marquee-medium'
      : 'animate-marquee-slow';

  const items = ddcClasses.length > 0
    ? ddcClasses
    : [
        { code: '000', label: 'Karya Umum', count: 14200 },
        { code: '300', label: 'Ilmu Sosial', count: 48500 },
        { code: '500', label: 'Sains Murni', count: 31200 },
        { code: '600', label: 'Teknologi & Terapan', count: 56400 },
        { code: '700', label: 'Kesenian', count: 9800 }
      ];

  const renderSegment = (prefix) => (
    <div className="flex items-center gap-8 pr-8">
      {items.map((item) => (
        <span key={`${prefix}-${item.code}`} className="text-[13px] tracking-[0.04em] text-on-surface-variant font-medium">
          <span className="font-display text-primary font-bold tabular-nums">[{item.code}]</span>{' '}
          <span className="uppercase">{item.label}:</span>{' '}
          <strong className="font-display text-secondary font-bold tabular-nums">{formatNumber(item.count)} EKS</strong>
        </span>
      ))}
    </div>
  );

  return (
    <footer className="h-[54px] px-10 bg-surface-container-low border-t border-surface-variant/40 flex items-center justify-between shrink-0 overflow-hidden">
      <div className="flex items-center gap-2 text-primary-container shrink-0 pr-5 bg-surface-container-low z-10">
        <ArrowLeftRight className="w-4 h-4" />
        <span className="text-[12px] font-bold uppercase tracking-[0.1em]">
          KLASIFIKASI DDC:
        </span>
      </div>

      <div className="flex-1 overflow-hidden relative">
        <div className={speedClass}>
          {renderSegment('a')}
          {renderSegment('b')}
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0 pl-5 bg-surface-container-low z-10">
        <span className="text-[11px] text-on-surface-variant font-medium uppercase tracking-[0.1em]">
          {terminalNode}
        </span>
        <div className="w-2 h-2 rounded-full bg-secondary-container" />
      </div>
    </footer>
  );
}
