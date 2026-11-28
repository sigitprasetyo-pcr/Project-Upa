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
    <div className="flex items-center gap-7 pr-7">
      {items.map((item) => (
        <span key={`${prefix}-${item.code}`} className="text-[15px] tracking-[0.01em] text-on-surface-variant font-medium">
          <span className="font-display text-primary font-bold tabular-nums">[{item.code}]</span>{' '}
          <span className="uppercase">{item.label}:</span>{' '}
          <strong className="font-display text-secondary font-bold tabular-nums">{formatNumber(item.count)} EKS</strong>
        </span>
      ))}
    </div>
  );

  return (
    <footer className="h-[46px] px-4 bg-gradient-to-r from-[#0e1422] via-[#131b2e] to-[#0e1422] border-t border-white/[0.08] flex items-center justify-between shrink-0 overflow-hidden">
      <div className="flex items-center gap-2 text-primary-container shrink-0 pr-3 z-10 bg-primary-container/10 border border-primary-container/25 px-3 py-1 rounded-md mr-3">
        <ArrowLeftRight className="w-4 h-4" />
        <span className="text-[14px] font-bold uppercase tracking-[0.03em]">
          KLASIFIKASI DDC
        </span>
      </div>

      <div className="flex-1 overflow-hidden relative marquee-viewport">
        <div className={speedClass}>
          {renderSegment('a')}
          {renderSegment('b')}
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0 pl-4 z-10">
        <span className="text-[13px] text-on-surface-variant font-medium uppercase tracking-[0.03em]">
          {terminalNode}
        </span>
        <div className="w-2 h-2 rounded-full bg-secondary shadow-[0_0_8px_#44e2cd]" />
      </div>
    </footer>
  );
}
