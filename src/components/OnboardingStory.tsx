import { useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, ArrowRight, CheckCircle2, Pause, Play } from 'lucide-react';
import { ONBOARDING_STORY_SLIDES, SPONSORS } from '../data/variants';

interface OnboardingStoryProps {
  onFinish: () => void;
}

const SLIDE_DURATION_MS = 7500;

export function OnboardingStory({ onFinish }: OnboardingStoryProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [isPaused, setIsPaused] = useState(false);
  const [slideProgress, setSlideProgress] = useState(0);

  const onFinishRef = useRef(onFinish);
  onFinishRef.current = onFinish;

  const total = ONBOARDING_STORY_SLIDES.length;
  const slide = ONBOARDING_STORY_SLIDES[stepIndex] ?? ONBOARDING_STORY_SLIDES[0];
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === total - 1;

  const goNext = useCallback(() => {
    setSlideProgress(0);
    setStepIndex((prev) => {
      if (prev >= total - 1) {
        onFinishRef.current();
        return prev;
      }
      setDirection(1);
      return prev + 1;
    });
  }, [total]);

  const goPrev = useCallback(() => {
    setSlideProgress(0);
    setStepIndex((prev) => {
      if (prev <= 0) return 0;
      setDirection(-1);
      return prev - 1;
    });
  }, []);

  const jumpTo = useCallback(
    (idx: number) => {
      if (idx === stepIndex) {
        setSlideProgress(0);
        return;
      }
      setDirection(idx > stepIndex ? 1 : -1);
      setSlideProgress(0);
      setStepIndex(idx);
    },
    [stepIndex]
  );

  // Smooth, slow auto-advance timer (7.5s per slide) that pauses cleanly on user pause
  useEffect(() => {
    if (isPaused) return;

    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = slideProgress * SLIDE_DURATION_MS;

    const tick = (now: number) => {
      const dt = Math.min(100, now - lastTime);
      lastTime = now;
      elapsed += dt;

      const pct = Math.min(1, elapsed / SLIDE_DURATION_MS);
      setSlideProgress(pct);

      if (pct >= 1) {
        if (stepIndex >= total - 1) {
          onFinishRef.current();
        } else {
          setDirection(1);
          setSlideProgress(0);
          setStepIndex((i) => Math.min(total - 1, i + 1));
        }
        return;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
    // Intentionally reset loop on stepIndex or pause toggle only
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stepIndex, isPaused, total]);

  // Keyboard shortcuts: Left / Right / Space (pause) / Escape (skip)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        goNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goPrev();
      } else if (e.key === ' ') {
        e.preventDefault();
        setIsPaused((p) => !p);
      } else if (e.key === 'Escape') {
        e.preventDefault();
        onFinishRef.current();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [goNext, goPrev]);

  return (
    <motion.div
      data-testid="onboarding-story"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.45 }}
      className="fixed inset-0 z-50 h-[100dvh] flex flex-col justify-between px-3.5 py-4 sm:px-8 sm:py-7 overflow-y-auto transition-colors duration-700"
      style={{
        backgroundColor: slide.bg,
        backgroundImage:
          'radial-gradient(120% 95% at 50% 40%, rgba(255,255,255,0.09), transparent 55%, rgba(16,4,10,0.34) 100%)',
      }}
    >
      {/* Top bar: Auto-filling Wrapped progress segments + Brand + Pause + Skip */}
      <div className="w-full max-w-5xl mx-auto shrink-0">
        <div
          className="grid gap-1.5 sm:gap-2 mb-3 sm:mb-4"
          style={{ gridTemplateColumns: `repeat(${total}, minmax(0, 1fr))` }}
          role="tablist"
          aria-label="Onboarding story chapters"
        >
          {ONBOARDING_STORY_SLIDES.map((item, idx) => {
            const isPast = idx < stepIndex;
            const isCurrent = idx === stepIndex;
            const widthPct = isPast
              ? 100
              : isCurrent
              ? Math.round(slideProgress * 1000) / 10
              : 0;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isCurrent}
                aria-label={`Chapter ${item.chapter}: ${item.title}`}
                onClick={() => jumpTo(idx)}
                className="h-1.5 rounded-full bg-white/22 overflow-hidden transition-opacity hover:bg-white/32"
              >
                <span
                  className="block h-full rounded-full"
                  style={{
                    width: `${widthPct}%`,
                    backgroundColor: isCurrent ? '#F5C352' : 'rgba(255,255,255,0.88)',
                  }}
                />
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-medium text-white/90 min-w-0">
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
              className="text-[#F5C352] shrink-0"
            >
              <path d="M12 2L5.5 12.2L12 16L18.5 12.2L12 2Z" fill="currentColor" />
              <path
                d="M12 17.6L5.5 13.8L12 22L18.5 13.8L12 17.6Z"
                fill="currentColor"
                fillOpacity="0.65"
              />
            </svg>
            <span className="truncate">Santa 2026 Wrap</span>
            <span aria-hidden="true" className="text-white/40 hidden sm:inline">
              ·
            </span>
            <span className="text-white/75 tabular-nums text-[11px] sm:text-xs shrink-0">
              {slide.chapter} / 0{total}
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsPaused((p) => !p)}
              aria-label={isPaused ? 'Resume story auto-play' : 'Pause story auto-play'}
              className="w-8 h-8 rounded-full inline-flex items-center justify-center text-white/90 bg-white/14 hover:bg-white/24 transition-colors"
            >
              {isPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
            </button>
            <button
              type="button"
              onClick={onFinish}
              className="px-3.5 py-1.5 rounded-full text-xs font-medium text-white/92 bg-white/14 hover:bg-white/24 transition-colors whitespace-nowrap"
            >
              Skip
            </button>
          </div>
        </div>
      </div>

      {/* Main Story Card (Mobile-optimized single column -> Desktop 12-col split) */}
      <div className="w-full max-w-5xl mx-auto my-auto py-3 sm:py-4">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={slide.id}
            initial={{ opacity: 0, x: direction * 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: direction * -24 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-7 items-stretch rounded-[24px] sm:rounded-[28px] bg-black/24 border border-white/16 backdrop-blur-md p-3.5 sm:p-6 lg:p-7 shadow-2xl"
          >
            {/* Visual Illustration Column */}
            <div className="lg:col-span-7 flex flex-col gap-2.5 sm:gap-3">
              <div className="relative aspect-[16/9] w-full rounded-2xl overflow-hidden bg-black/30 border border-white/12">
                <img
                  src={slide.image}
                  alt={slide.imageAlt}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-black/72 via-black/15 to-transparent"
                />
                <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between gap-2 text-[11px] sm:text-xs text-white/92">
                  <span className="font-medium tracking-wide truncate">{slide.badgeText}</span>
                  <span
                    className="font-mono font-semibold tabular-nums shrink-0"
                    style={{ color: slide.accent }}
                  >
                    {slide.chapter} / 0{total}
                  </span>
                </div>
              </div>

              {/* 3 Key Metrics Strip beneath artwork */}
              <div className="grid grid-cols-3 gap-2">
                {slide.highlights.map((metric) => (
                  <div
                    key={metric.label}
                    className="rounded-xl bg-white/[0.08] border border-white/10 px-2.5 py-2 sm:px-3 sm:py-2.5"
                  >
                    <p className="text-[10px] sm:text-[11px] text-white/68 truncate">
                      {metric.label}
                    </p>
                    <p className="mt-0.5 text-[11px] sm:text-sm font-semibold text-white tabular-nums truncate">
                      {metric.value}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Editorial Copy Column */}
            <div className="lg:col-span-5 flex flex-col justify-between gap-4 py-0.5">
              <div>
                <p
                  className="text-[11px] sm:text-xs font-medium tracking-wide"
                  style={{ color: slide.accent }}
                >
                  {slide.kicker}
                </p>
                <h1 className="mt-1.5 text-xl sm:text-3xl lg:text-[34px] font-semibold tracking-tight leading-[1.12] text-white text-balance">
                  {slide.title}
                </h1>
                <p className="mt-2.5 text-[13px] sm:text-[15px] leading-relaxed text-white/84 font-light">
                  {slide.body}
                </p>

                <ul className="mt-3.5 sm:mt-5 space-y-2 sm:space-y-2.5">
                  {slide.bullets.map((line) => (
                    <li
                      key={line}
                      className="flex items-start gap-2 text-xs sm:text-[13px] leading-snug text-white/90"
                    >
                      <CheckCircle2
                        className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 mt-0.5"
                        style={{ color: slide.accent }}
                      />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Bottom Slide Actions */}
              <div className="pt-3.5 border-t border-white/14 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={goPrev}
                  disabled={isFirst}
                  className="min-h-[40px] px-4 py-2 rounded-full text-xs sm:text-sm font-medium bg-white/12 hover:bg-white/22 text-white inline-flex items-center gap-1.5 disabled:opacity-35 disabled:cursor-not-allowed transition-colors shrink-0"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back
                </button>

                <button
                  type="button"
                  onClick={goNext}
                  className="ml-auto min-h-[40px] px-5 py-2 rounded-full text-xs sm:text-sm font-semibold bg-white text-[#3A1830] hover:bg-[#FFF9F2] inline-flex items-center gap-1.5 shadow-lg transition-transform hover:scale-[1.03] whitespace-nowrap"
                >
                  {isLast ? 'Explore Wrap' : 'Next'}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Footer caption + Official 7 Sponsors */}
      <div className="w-full max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-2.5 text-[11px] sm:text-xs text-white/70 shrink-0 pb-1">
        <div className="flex items-center gap-2">
          <span className="uppercase tracking-[0.14em] text-[10px] text-white/55">
            Backed by
          </span>
          <div className="flex items-center gap-1.5">
            {SPONSORS.map((sp) => (
              <span
                key={sp.id}
                title={sp.name}
                className={`w-5 h-5 sm:w-6 sm:h-6 rounded-full overflow-hidden inline-flex items-center justify-center ring-1 ring-white/20 ${sp.bgClass} ${sp.paddingClass}`}
              >
                <img
                  src={sp.logo}
                  alt={sp.name}
                  className="w-full h-full object-contain"
                />
              </span>
            ))}
          </div>
        </div>
        <span className="hidden sm:inline">Auto-advances · Use ← → or Space to pause</span>
      </div>
    </motion.div>
  );
}
