import React from 'react';

export default function AutoScrollList({
  items = [],
  renderItem,
  gapClass = 'gap-2',
  padBottomClass = 'pb-2',
  secondsPerItem = 3.8,
  minItemsToScroll = 2,
  emptyText = 'Belum ada data tersedia'
}) {
  if (!items || items.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center text-[15px] text-on-surface-variant">
        {emptyText}
      </div>
    );
  }

  const shouldScroll = items.length > minItemsToScroll;

  if (!shouldScroll) {
    return (
      <div className={`flex flex-col ${gapClass} flex-1 min-h-0 overflow-hidden`}>
        {items.map((item, idx) => renderItem(item, idx, 'single'))}
      </div>
    );
  }

  const durationSec = Math.max(12, Math.round(items.length * secondsPerItem));

  return (
    <div className="flex-1 min-h-0 overflow-hidden relative auto-scroll-viewport">
      <div
        className="auto-scroll-track"
        style={{ '--scroll-duration': `${durationSec}s` }}
      >
        <div className={`flex flex-col ${gapClass} ${padBottomClass}`}>
          {items.map((item, idx) => renderItem(item, idx, 'a'))}
        </div>
        <div className={`flex flex-col ${gapClass} ${padBottomClass}`} aria-hidden="true">
          {items.map((item, idx) => renderItem(item, idx, 'b'))}
        </div>
      </div>
    </div>
  );
}
