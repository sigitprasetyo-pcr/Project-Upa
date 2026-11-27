import { useEffect, useState } from 'react';

export function useSlideTimer(durationSeconds = 30, totalSlides = 2) {
  const safeDuration = Number(durationSeconds) === 20 ? 20 : 30;
  const [activeSlide, setActiveSlide] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);

  useEffect(() => {
    setElapsedSec(0);
  }, [safeDuration]);

  useEffect(() => {
    const timer = setInterval(() => {
      setElapsedSec((prev) => {
        if (prev + 1 >= safeDuration) {
          setActiveSlide((s) => (s + 1) % totalSlides);
          return 0;
        }
        return prev + 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [safeDuration, totalSlides]);

  const progressPct = Math.min(100, Math.round(((elapsedSec + 1) / safeDuration) * 100));

  const goToSlide = (idx) => {
    setActiveSlide(idx % totalSlides);
    setElapsedSec(0);
  };

  return {
    activeSlide,
    elapsedSec,
    durationSec: safeDuration,
    progressPct,
    goToSlide
  };
}
