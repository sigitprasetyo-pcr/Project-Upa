import React, { useEffect } from 'react';
import { BadgeCheck, BookOpenCheck, Users, X } from 'lucide-react';

export default function PopupToast({ toast, onDismiss }) {
  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => {
      onDismiss?.(toast.id);
    }, 6000);
    return () => clearTimeout(timer);
  }, [toast, onDismiss]);

  if (!toast) return null;

  const IconComp =
    toast.type === 'bebas_pustaka'
      ? BadgeCheck
      : toast.type === 'kunjungan'
      ? Users
      : BookOpenCheck;
  const iconColor =
    toast.type === 'bebas_pustaka' || toast.type === 'kunjungan'
      ? 'text-secondary'
      : 'text-primary-container';

  return (
    <div className="absolute bottom-3 right-3 z-50 flex items-center gap-3 bg-[#172033]/95 backdrop-blur-md px-4 py-3 rounded-xl border border-secondary/45 shadow-[0_12px_32px_rgba(0,0,0,0.6)] max-w-md transition-all duration-300">
      <div className="w-9 h-9 rounded-full bg-secondary-container/20 flex items-center justify-center shrink-0">
        <IconComp className={`w-5 h-5 ${iconColor}`} />
      </div>
      <div className="flex flex-col min-w-0 pr-2">
        <span className="text-[15px] text-on-surface font-semibold tracking-normal truncate">
          {toast.title}
        </span>
        <span className="text-[13px] text-secondary font-medium truncate">
          {toast.subtitle}
        </span>
      </div>
      <div className="w-2 h-2 rounded-full bg-secondary animate-ping shrink-0" />
      <button
        type="button"
        onClick={() => onDismiss?.(toast.id)}
        className="text-on-surface-variant hover:text-on-surface ml-1"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
