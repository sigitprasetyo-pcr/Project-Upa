import React, { useEffect, useRef, useState } from 'react';
import TvHeader from '../components/tv/TvHeader.jsx';
import SlideOne from '../components/tv/SlideOne.jsx';
import SlideTwo from '../components/tv/SlideTwo.jsx';
import RunningText from '../components/tv/RunningText.jsx';
import PopupToast from '../components/tv/PopupToast.jsx';
import { useSseDashboard } from '../hooks/useSseDashboard.js';
import { useSlideTimer } from '../hooks/useSlideTimer.js';

const MIN_CANVAS_WIDTH = 1560;
const BASE_CANVAS_HEIGHT = 1080;

export default function TvDisplayPage() {
  const { config, snapshot, connectionStatus, toastQueue, dismissToast } = useSseDashboard('active');
  const { activeSlide, goToSlide } = useSlideTimer(config?.slideDurationSec || 30, 2);
  const wakeLockRef = useRef(null);

  const [viewport, setViewport] = useState(() => ({
    width: window.innerWidth,
    height: window.innerHeight
  }));

  useEffect(() => {
    const updateViewport = () => {
      setViewport({ width: window.innerWidth, height: window.innerHeight });
    };
    window.addEventListener('resize', updateViewport);
    return () => window.removeEventListener('resize', updateViewport);
  }, []);

  // Anti-Sleep: Screen Wake Lock API for Smart TV continuous display
  useEffect(() => {
    let isDisposed = false;

    async function requestWakeLock() {
      if (isDisposed || !('wakeLock' in navigator)) return;
      try {
        wakeLockRef.current = await navigator.wakeLock.request('screen');
      } catch (_) {
        // Some browsers require user gesture for WakeLock
      }
    }

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        requestWakeLock();
      }
    };

    requestWakeLock();
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      isDisposed = true;
      document.removeEventListener('visibilitychange', handleVisibility);
      wakeLockRef.current?.release?.().catch(() => { });
    };
  }, []);

  const scale = Math.min(viewport.width / MIN_CANVAS_WIDTH, viewport.height / BASE_CANVAS_HEIGHT);
  const canvasWidth = Math.round(viewport.width / scale);
  const canvasHeight = Math.round(viewport.height / scale);

  const activeToast = toastQueue[toastQueue.length - 1] || null;
  const showTicker = config?.widgetVisibility?.running_text_ddc !== false;

  return (
    <div className="w-screen h-screen bg-surface-container-lowest text-on-surface overflow-hidden select-none flex items-center justify-center">
      <div
        style={{
          width: `${canvasWidth}px`,
          height: `${canvasHeight}px`,
          transform: `scale(${scale})`,
          transformOrigin: 'center center'
        }}
        className="box-border shrink-0"
      >
        <div className="w-full h-full flex flex-col justify-between tv-canvas-bg overflow-hidden relative">
          <TvHeader
            config={config}
            connectionStatus={connectionStatus}
          />

          <main className="flex-1 px-1.5 pt-1.5 pb-0.5 overflow-hidden relative min-h-0">
            <PopupToast toast={activeToast} onDismiss={dismissToast} />

            {!snapshot ? (
              <div className="w-full h-full flex flex-col items-center justify-center gap-3 text-on-surface-variant">
                <div className="w-8 h-8 rounded-full border-2 border-secondary border-t-transparent animate-spin" />
                <span className="font-display text-[20px] tracking-wide uppercase">
                  Memuat Telemetri SLiMS...
                </span>
              </div>
            ) : activeSlide === 0 ? (
              <SlideOne snapshot={snapshot} config={config} />
            ) : (
              <SlideTwo snapshot={snapshot} config={config} />
            )}
          </main>

          {/* Centered Minimalist Auto-Slide Dots */}
          <div
            className="shrink-0 py-1 flex items-center justify-center gap-2"
            role="tablist"
            aria-label="Indikator slide otomatis"
          >
            {[0, 1].map((idx) => {
              const isActive = activeSlide === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`Slide ${idx + 1}`}
                  title={`Slide ${idx + 1}`}
                  onClick={() => goToSlide(idx)}
                  className={`h-2 rounded-full transition-all duration-500 ${
                    isActive
                      ? 'w-10 bg-gradient-to-r from-secondary to-secondary-container shadow-[0_0_12px_rgba(68,226,205,0.45)]'
                      : 'w-2.5 bg-white/20 hover:bg-on-surface-variant/60'
                  }`}
                />
              );
            })}
          </div>

          {showTicker && (
            <RunningText
              ddcClasses={snapshot?.koleksi?.ddcClasses || []}
              speed={config?.tickerSpeed || 1}
              terminalNode={config?.terminalNode || 'TERMINAL NODE 01'}
            />
          )}
        </div>
      </div>
    </div>
  );
}
