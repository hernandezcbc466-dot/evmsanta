import { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import { AnimatePresence } from 'motion/react';
import { Wallet } from 'lucide-react';
import {
  HOLIDAY_VARIANTS,
  COMMUNITY_PFPS,
  HERO_DESCRIPTION,
  SPONSORS,
  type HolidayVariant,
} from './data/variants';
import {
  EASINGS,
  TweenEngine,
  computeStageMetrics,
  wrapVariantIndex,
  computeDragFigureTransform,
  type StageMetrics,
} from './utils/motionMath';
import { loadCutoutAsset, type CutoutResult } from './utils/chromaCutout';
import {
  computeLiveEntryStats,
  loadSavedAlgorithm,
  saveAlgorithm,
  type GrowthAlgorithmId,
} from './utils/entryGrowthMath';
import { SnowCanvas } from './components/SnowCanvas';
import { InfoDrawers, type DrawerType } from './components/InfoDrawers';
import { CinematicIntro } from './components/CinematicIntro';
import { OnboardingStory } from './components/OnboardingStory';

type ExperiencePhase = 'intro' | 'story' | 'home';

interface FigureTransform {
  x: number;
  y: number;
  rot: number;
  scale: number;
  opacity: number;
  blurUnits: number;
  visible: boolean;
}

interface CutoutPair {
  main: CutoutResult;
  sidekick: CutoutResult;
}

const DEFAULT_HOLD_MS = 2300;

function readUrlFlags() {
  if (typeof window === 'undefined') {
    return {
      autostart: false,
      holdMs: DEFAULT_HOLD_MS,
      initialPhase: 'intro' as ExperiencePhase,
    };
  }
  const params = new URLSearchParams(window.location.search);
  const autostart = params.get('autostart') === '1';
  const rawHold = Number(params.get('hold'));
  const holdMs =
    Number.isFinite(rawHold) && rawHold >= 500 ? rawHold : DEFAULT_HOLD_MS;
  const phaseParam = params.get('phase');
  const prefersReduced =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let initialPhase: ExperiencePhase = 'intro';
  if (phaseParam === 'intro' || phaseParam === 'story' || phaseParam === 'home') {
    initialPhase = phaseParam;
  } else if (autostart || prefersReduced) {
    initialPhase = 'home';
  }

  return { autostart, holdMs, initialPhase };
}

export default function App() {
  const { autostart, holdMs, initialPhase } = readUrlFlags();

  const [phase, setPhase] = useState<ExperiencePhase>(initialPhase);
  const [activeIndex, setActiveIndex] = useState(0);
  const [displayedVariant, setDisplayedVariant] = useState<HolidayVariant>(
    HOLIDAY_VARIANTS[0]
  );
  const [growthAlgo, setGrowthAlgo] = useState<GrowthAlgorithmId>(() =>
    loadSavedAlgorithm()
  );
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [assetsReady, setAssetsReady] = useState(false);
  const [cutoutThumbnails, setCutoutThumbnails] = useState<
    Record<HolidayVariant['id'], string | undefined>
  >({
    santa: undefined,
    vault: undefined,
    reindeer: undefined,
  });

  const [activeDrawer, setActiveDrawer] = useState<DrawerType>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  // Refs for DOM elements driven directly at 60fps by the tween engine
  const heroRef = useRef<HTMLElement | null>(null);
  const word1Ref = useRef<HTMLDivElement | null>(null);
  const word2Ref = useRef<HTMLDivElement | null>(null);
  const shadowRef = useRef<HTMLDivElement | null>(null);
  const descRef = useRef<HTMLParagraphElement | null>(null);
  const swapWrapRef = useRef<HTMLDivElement | null>(null);
  const riseRefs = useRef<(HTMLElement | null)[]>([]);
  const mainDivRefs = useRef<(HTMLDivElement | null)[]>([]);
  const sidekickDivRefs = useRef<(HTMLDivElement | null)[]>([]);
  const blur0Ref = useRef<SVGFEGaussianBlurElement | null>(null);
  const blur1Ref = useRef<SVGFEGaussianBlurElement | null>(null);

  // Mutable orchestration refs
  const metricsRef = useRef<StageMetrics>(
    computeStageMetrics(
      typeof window !== 'undefined' ? window.innerWidth : 1440,
      typeof window !== 'undefined' ? window.innerHeight : 900
    )
  );
  const cutoutsRef = useRef<(CutoutPair | null)[]>([null, null, null]);
  const mainStateRef = useRef<FigureTransform[]>(
    HOLIDAY_VARIANTS.map(() => ({
      x: 0,
      y: 0,
      rot: 0,
      scale: 1,
      opacity: 1,
      blurUnits: 0,
      visible: false,
    }))
  );
  const sidekickStateRef = useRef<FigureTransform[]>(
    HOLIDAY_VARIANTS.map(() => ({
      x: 0,
      y: 0,
      rot: -12,
      scale: 1,
      opacity: 1,
      blurUnits: 0,
      visible: false,
    }))
  );

  const engineRef = useRef<TweenEngine | null>(null);
  const currentIdxRef = useRef(0);
  const isBusyRef = useRef(false);
  const isIntroDoneRef = useRef(false);
  const heroRevealStartedRef = useRef(false);
  const queuedDirectionRef = useRef<number | null>(null);
  const autoplayTimerRef = useRef<number | null>(null);
  const overlayOpenRef = useRef(initialPhase !== 'home');
  const reducedMotionRef = useRef(false);

  // Live 1-second tick for 24h cycle countdown & live wrap accrual
  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const liveStats = useMemo(
    () => computeLiveEntryStats(nowMs, growthAlgo, 0, 6),
    [nowMs, growthAlgo]
  );

  // Keep overlay state synced into ref so autoplay & hero gestures pause while intro/story/modals are open
  useEffect(() => {
    overlayOpenRef.current = phase !== 'home' || activeDrawer !== null;
  }, [phase, activeDrawer]);

  const handleSelectAlgorithm = useCallback((algo: GrowthAlgorithmId) => {
    setGrowthAlgo(algo);
    saveAlgorithm(algo);
  }, []);

  // Apply figure CSS transform + drop-shadow / vertical motion blur
  const renderFigureStyle = useCallback(
    (kind: 'main' | 'sidekick', idx: number, blurSlot: 0 | 1 | null = null) => {
      const el =
        kind === 'main'
          ? mainDivRefs.current[idx]
          : sidekickDivRefs.current[idx];
      if (!el) return;
      const state =
        kind === 'main'
          ? mainStateRef.current[idx]
          : sidekickStateRef.current[idx];
      const u = metricsRef.current.u;

      el.style.visibility = state.visible ? 'visible' : 'hidden';
      el.style.opacity = String(state.opacity);
      el.style.transform = `translate3d(${(state.x * u).toFixed(2)}px, ${(
        state.y * u
      ).toFixed(2)}px, 0) rotate(${state.rot.toFixed(2)}deg) scale(${state.scale.toFixed(
        4
      )})`;

      if (kind === 'main') {
        const dropShadow = `drop-shadow(0 ${(18 * u).toFixed(1)}px ${(22 * u).toFixed(
          1
        )}px rgba(34, 6, 16, 0.28))`;
        if (blurSlot !== null && state.blurUnits >= 0.4) {
          const fe = blurSlot === 0 ? blur0Ref.current : blur1Ref.current;
          if (fe) {
            fe.setAttribute('stdDeviation', `0 ${(state.blurUnits * u).toFixed(2)}`);
          }
          el.style.filter = `url(#vb${blurSlot}) ${dropShadow}`;
        } else {
          if (blurSlot !== null) {
            const fe = blurSlot === 0 ? blur0Ref.current : blur1Ref.current;
            if (fe) fe.setAttribute('stdDeviation', '0 0');
          }
          el.style.filter = dropShadow;
        }
      } else {
        el.style.filter = `drop-shadow(0 ${(12 * u).toFixed(1)}px ${(16 * u).toFixed(
          1
        )}px rgba(34, 6, 16, 0.22))`;
      }
    },
    []
  );

  // Position and size all 6 figure containers based on current U and cutout aspect ratios
  const layoutFigures = useCallback(() => {
    const m = metricsRef.current;
    document.documentElement.style.setProperty('--u', `${m.u}px`);

    HOLIDAY_VARIANTS.forEach((variant, idx) => {
      const pair = cutoutsRef.current[idx];
      const mainEl = mainDivRefs.current[idx];
      const sideEl = sidekickDivRefs.current[idx];

      if (mainEl && pair) {
        const targetHUnits = m.isPortrait
          ? variant.mainHeightPortrait
          : variant.mainHeightDesktop;
        const targetWUnits = targetHUnits * pair.main.aspect;
        mainEl.style.width = `${(targetWUnits * m.u).toFixed(2)}px`;
        mainEl.style.height = `${(targetHUnits * m.u).toFixed(2)}px`;
        mainEl.style.left = `${((m.mainCenterX - targetWUnits / 2) * m.u).toFixed(2)}px`;
        mainEl.style.top = `${((m.mainBaselineY - targetHUnits) * m.u).toFixed(2)}px`;
        mainEl.style.backgroundImage = `url("${pair.main.url}")`;
        renderFigureStyle('main', idx);
      }

      if (sideEl && pair) {
        const targetHUnits = m.isPortrait
          ? variant.sidekickHeightPortrait
          : variant.sidekickHeightDesktop;
        const targetWUnits = targetHUnits * pair.sidekick.aspect;
        sideEl.style.width = `${(targetWUnits * m.u).toFixed(2)}px`;
        sideEl.style.height = `${(targetHUnits * m.u).toFixed(2)}px`;
        sideEl.style.left = `${((m.sidekickCenterX - targetWUnits / 2) * m.u).toFixed(
          2
        )}px`;
        sideEl.style.top = `${((m.sidekickBaselineY - targetHUnits) * m.u).toFixed(2)}px`;
        sideEl.style.backgroundImage = `url("${pair.sidekick.url}")`;
        renderFigureStyle('sidekick', idx);
      }
    });
  }, [renderFigureStyle]);

  const setShadowOpacity = useCallback((op: number) => {
    const el = shadowRef.current;
    if (!el) return;
    const clamped = Math.max(0, Math.min(1, op));
    el.style.opacity = clamped.toFixed(3);
    el.style.transform = `scaleX(${(0.55 + 0.45 * clamped).toFixed(4)})`;
  }, []);

  const clearAutoplay = useCallback(() => {
    if (autoplayTimerRef.current !== null) {
      window.clearTimeout(autoplayTimerRef.current);
      autoplayTimerRef.current = null;
    }
  }, []);

  // Motion primitives
  const dropInMain = useCallback(
    async (idx: number, duration: number, blurSlot: 0 | 1) => {
      const engine = engineRef.current;
      if (!engine) return;
      const m = metricsRef.current;
      const startY = -(m.mainBaselineY + m.frameTopUnits + 40);
      const st = mainStateRef.current[idx];
      st.visible = true;
      st.x = 0;
      st.y = startY;
      st.rot = 0;
      st.scale = 1;
      st.opacity = 1;
      st.blurUnits = 0;
      renderFigureStyle('main', idx, blurSlot);

      let prevY = startY;
      const shadowPromise = engine.tween(
        duration * 0.9,
        (eased) => setShadowOpacity(eased),
        EASINGS.out3
      );

      await engine.tween(
        duration,
        (eased, raw) => {
          const nextY = startY * (1 - eased);
          const deltaY = Math.abs(nextY - prevY);
          prevY = nextY;
          st.y = nextY;
          st.blurUnits = raw < 0.6 ? Math.min(12, deltaY * 0.45) : 0;
          renderFigureStyle('main', idx, blurSlot);
        },
        EASINGS.land
      );

      st.y = 0;
      st.blurUnits = 0;
      renderFigureStyle('main', idx, blurSlot);
      await shadowPromise;
    },
    [renderFigureStyle, setShadowOpacity]
  );

  const fallOutMain = useCallback(
    async (idx: number, blurSlot: 0 | 1) => {
      const engine = engineRef.current;
      if (!engine) return;
      const m = metricsRef.current;
      const endY = m.frameHeight + m.frameTopUnits - m.mainBaselineY + 760;
      const st = mainStateRef.current[idx];
      const startY = st.y;
      let prevY = startY;

      const shadowPromise = engine.tween(
        700 * 0.7,
        (eased) => setShadowOpacity(1 - eased),
        EASINGS.in2
      );

      await engine.tween(
        700,
        (eased) => {
          const nextY = startY + (endY - startY) * eased;
          const deltaY = Math.abs(nextY - prevY);
          prevY = nextY;
          st.y = nextY;
          st.blurUnits = Math.min(12, deltaY * 0.45);
          renderFigureStyle('main', idx, blurSlot);
        },
        EASINGS.in3s
      );

      st.visible = false;
      st.x = 0;
      st.y = 0;
      st.rot = 0;
      st.blurUnits = 0;
      renderFigureStyle('main', idx, blurSlot);
      await shadowPromise;
    },
    [renderFigureStyle, setShadowOpacity]
  );

  const sidekickOut = useCallback(
    async (idx: number) => {
      const engine = engineRef.current;
      if (!engine) return;
      const m = metricsRef.current;
      const startX = m.mainCenterX - m.sidekickCenterX;
      const startY = (m.mainBaselineY - m.sidekickBaselineY) * 0.4;
      const st = sidekickStateRef.current[idx];
      st.visible = true;
      st.opacity = 1;
      st.x = startX;
      st.y = startY;
      st.rot = 0;
      st.scale = 0.86;
      renderFigureStyle('sidekick', idx);

      await engine.tween(
        850,
        (eased) => {
          st.x = startX * (1 - eased);
          st.y = startY * (1 - eased);
          st.rot = -12 * eased;
          st.scale = 0.86 + 0.14 * eased;
          renderFigureStyle('sidekick', idx);
        },
        EASINGS.out3
      );
    },
    [renderFigureStyle]
  );

  const sidekickIn = useCallback(
    async (idx: number) => {
      const engine = engineRef.current;
      if (!engine) return;
      const m = metricsRef.current;
      const endX = m.mainCenterX - m.sidekickCenterX;
      const endY = (m.mainBaselineY - m.sidekickBaselineY) * 0.4;
      const st = sidekickStateRef.current[idx];
      if (!st.visible) return;

      await engine.tween(
        480,
        (eased) => {
          st.x = endX * eased;
          st.y = endY * eased;
          st.rot = -12 * (1 - eased);
          st.scale = 1 - 0.14 * eased;
          renderFigureStyle('sidekick', idx);
        },
        EASINGS.io2
      );

      st.visible = false;
      st.x = 0;
      st.y = 0;
      st.rot = -12;
      st.scale = 1;
      renderFigureStyle('sidekick', idx);
    },
    [renderFigureStyle]
  );

  const swapVariantText = useCallback(async (nextVariant: HolidayVariant) => {
    const engine = engineRef.current;
    const el = swapWrapRef.current;
    if (!engine || !el) {
      setDisplayedVariant(nextVariant);
      return;
    }
    const u = metricsRef.current.u;
    await engine.tween(
      320,
      (eased) => {
        el.style.opacity = (1 - eased).toFixed(3);
        el.style.transform = `translate3d(0, ${(-10 * eased * u).toFixed(2)}px, 0)`;
      },
      EASINGS.in2
    );

    setDisplayedVariant(nextVariant);

    await engine.tween(
      650,
      (eased) => {
        el.style.opacity = eased.toFixed(3);
        el.style.transform = `translate3d(0, ${(12 * (1 - eased) * u).toFixed(2)}px, 0)`;
      },
      EASINGS.out3
    );
    el.style.opacity = '1';
    el.style.transform = 'translate3d(0, 0, 0)';
  }, []);

  const switchVariantRef = useRef<(direction: number, targetIdx?: number) => Promise<void>>(
    async () => {}
  );

  const armAutoplay = useCallback(() => {
    clearAutoplay();
    if (reducedMotionRef.current || overlayOpenRef.current) return;
    autoplayTimerRef.current = window.setTimeout(() => {
      if (!isBusyRef.current && !overlayOpenRef.current && !reducedMotionRef.current) {
        switchVariantRef.current(1);
      }
    }, holdMs);
  }, [clearAutoplay, holdMs]);

  const showInstantVariant = useCallback(
    (idx: number) => {
      const next = HOLIDAY_VARIANTS[idx];
      currentIdxRef.current = idx;
      setActiveIndex(idx);
      setDisplayedVariant(next);
      document.documentElement.style.setProperty('--bg', next.bg);

      HOLIDAY_VARIANTS.forEach((_, i) => {
        const ms = mainStateRef.current[i];
        const ss = sidekickStateRef.current[i];
        const isCurrent = i === idx;
        ms.visible = isCurrent;
        ms.x = 0;
        ms.y = 0;
        ms.rot = 0;
        ms.scale = 1;
        ms.opacity = 1;
        ms.blurUnits = 0;

        ss.visible = isCurrent;
        ss.x = 0;
        ss.y = 0;
        ss.rot = -12;
        ss.scale = 1;
        ss.opacity = 1;

        renderFigureStyle('main', i);
        renderFigureStyle('sidekick', i);
      });

      setShadowOpacity(1);
    },
    [renderFigureStyle, setShadowOpacity]
  );

  const switchVariant = useCallback(
    async (direction: number, explicitTargetIdx?: number) => {
      const engine = engineRef.current;
      if (!engine) return;

      const targetIdx =
        explicitTargetIdx !== undefined
          ? explicitTargetIdx
          : wrapVariantIndex(currentIdxRef.current, direction, HOLIDAY_VARIANTS.length);

      if (targetIdx === currentIdxRef.current && explicitTargetIdx !== undefined) {
        return;
      }

      if (reducedMotionRef.current) {
        showInstantVariant(targetIdx);
        return;
      }

      if (isBusyRef.current || !isIntroDoneRef.current) {
        queuedDirectionRef.current = direction;
        return;
      }

      clearAutoplay();
      isBusyRef.current = true;
      const oldIdx = currentIdxRef.current;
      const nextVariant = HOLIDAY_VARIANTS[targetIdx];

      const pSideIn = sidekickIn(oldIdx);

      await engine.wait(260);
      const pFallOut = fallOutMain(oldIdx, 0);

      await engine.wait(360);
      document.documentElement.style.setProperty('--bg', nextVariant.bg);
      setActiveIndex(targetIdx);
      const pText = swapVariantText(nextVariant);

      await engine.wait(200);
      currentIdxRef.current = targetIdx;
      const pDropIn = dropInMain(targetIdx, 950, 1);

      await Promise.all([pSideIn, pFallOut, pText, pDropIn]);

      await engine.wait(350);
      await sidekickOut(targetIdx);

      isBusyRef.current = false;

      if (queuedDirectionRef.current !== null) {
        const queuedDir = queuedDirectionRef.current;
        queuedDirectionRef.current = null;
        void switchVariantRef.current(queuedDir);
      } else {
        armAutoplay();
      }
    },
    [
      armAutoplay,
      clearAutoplay,
      dropInMain,
      fallOutMain,
      showInstantVariant,
      sidekickIn,
      sidekickOut,
      swapVariantText,
    ]
  );

  useEffect(() => {
    switchVariantRef.current = switchVariant;
  }, [switchVariant]);

  // Step 1: Initialize tween engine, resize listener, and preload all cutouts + fonts immediately
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    reducedMotionRef.current = mq.matches;
    setReducedMotion(mq.matches);

    const onMqChange = (e: MediaQueryListEvent) => {
      reducedMotionRef.current = e.matches;
      setReducedMotion(e.matches);
      if (e.matches) clearAutoplay();
    };
    mq.addEventListener('change', onMqChange);

    const engine = new TweenEngine();
    engineRef.current = engine;

    const handleResize = () => {
      metricsRef.current = computeStageMetrics(window.innerWidth, window.innerHeight);
      layoutFigures();
    };
    handleResize();
    window.addEventListener('resize', handleResize);

    let cancelled = false;

    const preloadAssets = async () => {
      const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
      const assetsPromise = Promise.all(
        HOLIDAY_VARIANTS.map(async (v) => {
          const [main, sidekick] = await Promise.all([
            loadCutoutAsset(v.mainImage, v.name, 'none'),
            loadCutoutAsset(v.sidekickImage, `${v.name} Gift`, v.sidekickTint ?? 'none'),
          ]);
          return { main, sidekick };
        })
      );

      const failsafe = new Promise<void>((res) => window.setTimeout(res, 4000));
      const [loadedPairs] = await Promise.all([
        assetsPromise,
        Promise.race([fontsReady, failsafe]),
      ]);

      if (cancelled) return;
      cutoutsRef.current = loadedPairs;
      setCutoutThumbnails({
        santa: loadedPairs[0]?.main.url,
        vault: loadedPairs[1]?.main.url,
        reindeer: loadedPairs[2]?.main.url,
      });
      layoutFigures();
      document.documentElement.style.setProperty('--bg', HOLIDAY_VARIANTS[0].bg);
      setAssetsReady(true);
    };

    void preloadAssets();

    return () => {
      cancelled = true;
      clearAutoplay();
      engine.destroy();
      window.removeEventListener('resize', handleResize);
      mq.removeEventListener('change', onMqChange);
    };
  }, [clearAutoplay, layoutFigures]);

  // Step 2: Play the signature homepage reveal choreography the first time user enters 'home'
  useEffect(() => {
    if (!assetsReady || phase !== 'home' || heroRevealStartedRef.current) return;
    heroRevealStartedRef.current = true;

    const engine = engineRef.current;
    if (!engine) return;

    let cancelled = false;

    const runHeroIntro = async () => {
      document.documentElement.style.setProperty('--bg', HOLIDAY_VARIANTS[0].bg);
      document.body.classList.remove('pre');

      if (reducedMotionRef.current || autostart) {
        if (word1Ref.current) {
          word1Ref.current.style.opacity = '1';
          word1Ref.current.style.transform = 'translate3d(0,0,0)';
        }
        if (word2Ref.current) {
          word2Ref.current.style.opacity = '0.93';
          word2Ref.current.style.transform = 'translate3d(0,0,0)';
        }
        if (descRef.current) {
          descRef.current.style.opacity = '0.86';
          descRef.current.style.transform = 'translate3d(0,0,0)';
        }
        riseRefs.current.forEach((el) => {
          if (el) {
            el.style.opacity = '1';
            el.style.transform = 'translate3d(0,0,0)';
          }
        });
        showInstantVariant(0);
        isIntroDoneRef.current = true;
        if (!reducedMotionRef.current) {
          armAutoplay();
        }
        return;
      }

      isBusyRef.current = true;
      const u = metricsRef.current.u;

      riseRefs.current.forEach((el) => {
        if (el) {
          el.style.opacity = '0';
          el.style.transform = `translate3d(0, ${(16 * u).toFixed(2)}px, 0)`;
        }
      });
      if (descRef.current) {
        descRef.current.style.opacity = '0';
        descRef.current.style.transform = `translate3d(0, ${(10 * u).toFixed(2)}px, 0)`;
      }

      const w1 = word1Ref.current;
      const w2 = word2Ref.current;
      const w1Rect = w1 ? w1.getBoundingClientRect() : null;
      const w2Rect = w2 ? w2.getBoundingClientRect() : null;
      const w1StartOffsetPx = w1Rect ? -(w1Rect.left + w1Rect.width + 40 * u) : -600;
      const w2StartOffsetPx = w2Rect
        ? window.innerWidth - w2Rect.left + 40 * u
        : 600;

      if (w1) {
        w1.style.opacity = '0';
        w1.style.transform = `translate3d(${w1StartOffsetPx.toFixed(1)}px, 0, 0)`;
      }
      if (w2) {
        w2.style.opacity = '0';
        w2.style.transform = `translate3d(${w2StartOffsetPx.toFixed(1)}px, 0, 0)`;
      }

      const pRise = engine.tween(
        800,
        (eased) => {
          const curU = metricsRef.current.u;
          const dy = 16 * (1 - eased) * curU;
          riseRefs.current.forEach((el) => {
            if (el) {
              el.style.opacity = eased.toFixed(3);
              el.style.transform = `translate3d(0, ${dy.toFixed(2)}px, 0)`;
            }
          });
        },
        EASINGS.out3
      );

      await engine.wait(300);
      if (cancelled) return;
      const pWord1 = engine.tween(
        950,
        (eased, raw) => {
          if (!w1) return;
          const dx = w1StartOffsetPx * (1 - eased);
          const op = Math.min(1, EASINGS.out3(raw) * 1.15);
          w1.style.transform = `translate3d(${dx.toFixed(2)}px, 0, 0)`;
          w1.style.opacity = op.toFixed(3);
        },
        EASINGS.out4
      );

      await engine.wait(700);
      if (cancelled) return;
      const pWord2 = engine.tween(
        950,
        (eased, raw) => {
          if (!w2) return;
          const dx = w2StartOffsetPx * (1 - eased);
          const op = Math.min(0.93, EASINGS.out3(raw) * 1.07);
          w2.style.transform = `translate3d(${dx.toFixed(2)}px, 0, 0)`;
          w2.style.opacity = op.toFixed(3);
        },
        EASINGS.out4
      );
      const pDrop = dropInMain(0, 1000, 0);

      await engine.wait(500);
      if (cancelled) return;
      const pDesc = engine.tween(
        900,
        (eased) => {
          if (!descRef.current) return;
          const curU = metricsRef.current.u;
          descRef.current.style.opacity = (0.86 * eased).toFixed(3);
          descRef.current.style.transform = `translate3d(0, ${(
            10 *
            (1 - eased) *
            curU
          ).toFixed(2)}px, 0)`;
        },
        EASINGS.out3
      );

      await engine.wait(950);
      if (cancelled) return;
      const pSide = sidekickOut(0);

      await Promise.all([pRise, pWord1, pWord2, pDrop, pDesc, pSide]);
      if (cancelled) return;

      isIntroDoneRef.current = true;
      isBusyRef.current = false;

      if (queuedDirectionRef.current !== null) {
        const dir = queuedDirectionRef.current;
        queuedDirectionRef.current = null;
        void switchVariantRef.current(dir);
      } else {
        armAutoplay();
      }
    };

    void runHeroIntro();

    return () => {
      cancelled = true;
    };
  }, [
    armAutoplay,
    assetsReady,
    autostart,
    dropInMain,
    phase,
    showInstantVariant,
    sidekickOut,
  ]);

  useEffect(() => {
    if (phase !== 'home' || activeDrawer !== null) {
      clearAutoplay();
    } else if (isIntroDoneRef.current && !isBusyRef.current && !reducedMotionRef.current) {
      armAutoplay();
    }
  }, [phase, activeDrawer, clearAutoplay, armAutoplay]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (overlayOpenRef.current) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        void switchVariant(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        void switchVariant(-1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [switchVariant]);

  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;

    let pointerId: number | null = null;
    let startX = 0;
    let startY = 0;
    let activeDrag = false;
    let lastDx = 0;

    const onPointerDown = (e: PointerEvent) => {
      if (overlayOpenRef.current || isBusyRef.current || !isIntroDoneRef.current) {
        return;
      }
      const target = e.target as HTMLElement | null;
      if (target && target.closest('button, a, input, [role="dialog"]')) return;
      pointerId = e.pointerId;
      startX = e.clientX;
      startY = e.clientY;
      activeDrag = false;
      lastDx = 0;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (pointerId === null || e.pointerId !== pointerId) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;

      if (!activeDrag) {
        if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) {
          activeDrag = true;
          clearAutoplay();
          setIsDragging(true);
          try {
            hero.setPointerCapture(pointerId);
          } catch {
            // Ignore synthetic events
          }
        } else {
          return;
        }
      }

      lastDx = dx;
      const idx = currentIdxRef.current;
      const { xUnits, rotationDeg } = computeDragFigureTransform(
        dx,
        metricsRef.current.u
      );
      const st = mainStateRef.current[idx];
      st.x = xUnits;
      st.rot = rotationDeg;
      renderFigureStyle('main', idx);
    };

    const finishDrag = async (e: PointerEvent) => {
      if (pointerId === null || e.pointerId !== pointerId) return;
      const wasDragging = activeDrag;
      const finalDx = lastDx;
      pointerId = null;
      activeDrag = false;
      setIsDragging(false);

      if (!wasDragging) return;

      if (Math.abs(finalDx) > 60) {
        const dir = finalDx < 0 ? 1 : -1;
        void switchVariant(dir);
      } else {
        const idx = currentIdxRef.current;
        const st = mainStateRef.current[idx];
        const fromX = st.x;
        const fromRot = st.rot;
        if (engineRef.current && !reducedMotionRef.current) {
          await engineRef.current.tween(
            520,
            (eased) => {
              st.x = fromX * (1 - eased);
              st.rot = fromRot * (1 - eased);
              renderFigureStyle('main', idx);
            },
            EASINGS.out3
          );
        } else {
          st.x = 0;
          st.rot = 0;
          renderFigureStyle('main', idx);
        }
        armAutoplay();
      }
    };

    hero.addEventListener('pointerdown', onPointerDown);
    hero.addEventListener('pointermove', onPointerMove);
    hero.addEventListener('pointerup', finishDrag);
    hero.addEventListener('pointercancel', finishDrag);

    return () => {
      hero.removeEventListener('pointerdown', onPointerDown);
      hero.removeEventListener('pointermove', onPointerMove);
      hero.removeEventListener('pointerup', finishDrag);
      hero.removeEventListener('pointercancel', finishDrag);
    };
  }, [armAutoplay, clearAutoplay, renderFigureStyle, switchVariant]);

  const handleOpenStory = useCallback(() => {
    setActiveDrawer(null);
    setPhase('story');
  }, []);

  const currentVariant = HOLIDAY_VARIANTS[activeIndex] ?? HOLIDAY_VARIANTS[0];

  return (
    <>
      {/* Hidden SVG vertical motion-blur filters */}
      <svg
        width="0"
        height="0"
        aria-hidden="true"
        style={{ position: 'absolute', width: 0, height: 0, overflow: 'hidden' }}
      >
        <defs>
          <filter id="vb0" x="-20%" y="-40%" width="140%" height="180%">
            <feGaussianBlur ref={blur0Ref} in="SourceGraphic" stdDeviation="0 0" />
          </filter>
          <filter id="vb1" x="-20%" y="-40%" width="140%" height="180%">
            <feGaussianBlur ref={blur1Ref} in="SourceGraphic" stdDeviation="0 0" />
          </filter>
        </defs>
      </svg>

      {/* Atmospheric Snowfall */}
      <SnowCanvas
        reducedMotion={reducedMotion}
        paused={activeDrawer !== null}
      />

      {/* Phase 1 & 2 Overlays: Cinematic 2026 Wrap Loader -> Onboarding Story */}
      <AnimatePresence>
        {phase === 'intro' && (
          <CinematicIntro
            key="cinematic-intro"
            onComplete={() => setPhase('story')}
            onSkipAll={() => setPhase('home')}
          />
        )}
        {phase === 'story' && (
          <OnboardingStory
            key="onboarding-story"
            onFinish={() => setPhase('home')}
          />
        )}
      </AnimatePresence>

      {/* Fixed Top Nav */}
      <header className="top-nav">
        <a
          href="#wrap"
          className="brand-mark"
          onClick={(e) => {
            e.preventDefault();
            setActiveDrawer(null);
            setPhase('home');
          }}
        >
          Santa 2026 Wrap
        </a>

        <nav
          aria-label="Primary navigation"
          className="nav-links rise"
          ref={(el) => {
            riseRefs.current[0] = el;
          }}
        >
          <button
            type="button"
            className={`nav-link ${activeDrawer === null && phase === 'home' ? 'active' : ''}`}
            onClick={() => {
              setActiveDrawer(null);
              setPhase('home');
            }}
          >
            Wrap
          </button>
          <button
            type="button"
            className={`nav-link ${phase === 'story' ? 'active' : ''}`}
            onClick={handleOpenStory}
          >
            Story
          </button>
          <button
            type="button"
            className={`nav-link ${activeDrawer === 'prizes' ? 'active' : ''}`}
            onClick={() => setActiveDrawer('prizes')}
          >
            Prizes
          </button>
          <button
            type="button"
            className={`nav-link ${activeDrawer === 'winners' ? 'active' : ''}`}
            onClick={() => setActiveDrawer('winners')}
          >
            Winners
          </button>
          <button
            type="button"
            className={`nav-link ${activeDrawer === 'rules' ? 'active' : ''}`}
            onClick={() => setActiveDrawer('rules')}
          >
            Eligibility
          </button>
        </nav>
      </header>

      {/* Main full-viewport hero stage (preserved layout, typography & motion) */}
      <main
        ref={heroRef}
        className={`hero-stage ${isDragging ? 'dragging' : ''}`}
        data-active-variant={currentVariant.id}
        data-phase={phase}
      >
        <div className="design-frame">
          {/* Giant headline word 1 — BEHIND both figures (z-index 1) */}
          <div ref={word1Ref} className="hero-word hero-word-1" aria-hidden="true">
            XMAS
          </div>

          {/* Contact shadow (z-index 2) */}
          <div ref={shadowRef} className="contact-shadow" aria-hidden="true" />

          {/* Six collectible figures: 3 mains (z-4) & 3 sidekicks (z-3) */}
          {HOLIDAY_VARIANTS.map((variant, idx) => (
            <div key={variant.id}>
              <div
                ref={(el) => {
                  sidekickDivRefs.current[idx] = el;
                }}
                className="figure-layer figure-sidekick"
                role="img"
                aria-label={variant.sidekickAlt}
                data-testid={`sidekick-${variant.id}`}
              />
              <div
                ref={(el) => {
                  mainDivRefs.current[idx] = el;
                }}
                className="figure-layer figure-main"
                role="img"
                aria-label={variant.mainAlt}
                data-testid={`main-${variant.id}`}
              />
            </div>
          ))}

          {/* Giant headline word 2 — IN FRONT of main figure's lower body & base (z-index 6) */}
          <div ref={word2Ref} className="hero-word hero-word-2" aria-hidden="true">
            GIFTS
          </div>

          {/* Variant Block + 2,000+ Collector PFP Stack (z-index 8) */}
          <section
            aria-label="Featured holiday prize"
            className="variant-block rise interactive-layer"
            ref={(el) => {
              riseRefs.current[1] = el;
            }}
          >
            <div className="sponsor-pill">
              <svg
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M12 2L5.5 12.2L12 16L18.5 12.2L12 2Z"
                  fill="currentColor"
                />
                <path
                  d="M12 17.6L5.5 13.8L12 22L18.5 13.8L12 17.6Z"
                  fill="currentColor"
                  fillOpacity="0.65"
                />
              </svg>
              <span>EVM Multi-Chain · $100K USDT Pool</span>
            </div>

            <div ref={swapWrapRef} className="variant-swap">
              <h1 className="variant-name">{displayedVariant.name}</h1>
              <p className="variant-spec">{displayedVariant.spec}</p>
            </div>

            {/* Overlapping Collector PFPs showing 2k+ wrapped ETH wallets & 24h growth */}
            <button
              type="button"
              className="entrant-pfp-trigger"
              onClick={() => setActiveDrawer('winners')}
              aria-label={`${liveStats.totalEntries.toLocaleString()} EVM wallets wrapped, view 24-hour ledger and winners`}
              data-testid="hero-pfp-counter"
            >
              <span className="entrant-pfp-stack" aria-hidden="true">
                {COMMUNITY_PFPS.map((member) => (
                  <img
                    key={member.id}
                    src={member.avatar}
                    alt=""
                    referrerPolicy="no-referrer"
                    className="entrant-pfp-avatar"
                  />
                ))}
              </span>
              <span className="entrant-pfp-meta">
                <span className="entrant-pfp-count">
                  {liveStats.totalEntries.toLocaleString()}+ wrapped
                </span>
                <span className="entrant-pfp-sub">
                  +{liveStats.todayRecordedSoFar} recorded today (100–500 / 24h)
                </span>
              </span>
            </button>
          </section>

          {/* Description (z-index 8) */}
          <p ref={descRef} className="hero-desc">
            {HERO_DESCRIPTION}
          </p>

          {/* Official 7 Sponsors Strip below description (z-index 8) */}
          <button
            type="button"
            className="hero-sponsors rise interactive-layer"
            ref={(el) => {
              riseRefs.current[4] = el;
            }}
            onClick={() => setActiveDrawer('rules')}
            aria-label="Official sponsors: Ethereum, BNB Chain, MetaMask, Arbitrum, Robinhood, CoinMarketCap, and Blockchain.com"
            data-testid="hero-sponsors"
          >
            <span className="hero-sponsors-label">Sponsored by</span>
            <span className="hero-sponsors-logos">
              {SPONSORS.map((sp) => (
                <span
                  key={sp.id}
                  title={sp.name}
                  className={`hero-sponsor-chip ${sp.bgClass} ${sp.paddingClass}`}
                >
                  <img src={sp.logo} alt={sp.name} />
                </span>
              ))}
            </span>
          </button>

          {/* Variant switcher arrows (z-index 8) */}
          <div
            className="variant-arrows rise interactive-layer"
            ref={(el) => {
              riseRefs.current[2] = el;
            }}
          >
            <button
              type="button"
              className="arrow-btn"
              aria-label="Previous prize box"
              onClick={() => void switchVariant(-1)}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M14.5 6 l-6 6 6 6" />
              </svg>
            </button>
            <button
              type="button"
              className="arrow-btn"
              aria-label="Next prize box"
              onClick={() => void switchVariant(1)}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M9.5 6 l6 6 -6 6" />
              </svg>
            </button>
          </div>
        </div>
      </main>

      {/* Fixed Bottom Bar */}
      <footer
        className="bottom-bar rise"
        ref={(el) => {
          riseRefs.current[3] = el;
        }}
      >
        <div className="bottom-left">
          <button
            type="button"
            className="ghost-pill"
            onClick={handleOpenStory}
          >
            Replay Story
          </button>
          <button
            type="button"
            className="ghost-pill"
            onClick={() => setActiveDrawer('rules')}
          >
            Eligibility
          </button>
        </div>

        <div className="prize-value" aria-live="polite" data-testid="prize-value">
          {displayedVariant.prizeUsdt}
        </div>

        <div className="bottom-right">
          <button
            type="button"
            className="primary-pill"
            data-testid="hero-connect-wallet"
            onClick={() => (window as any).openModal?.()}
          >
            <Wallet className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Connect Wallet</span>
          </button>
        </div>
      </footer>

      {/* Info / Prizes / Winners + 24h Growth Math / Eligibility */}
      <InfoDrawers
        activeDrawer={activeDrawer}
        liveStats={liveStats}
        algorithm={growthAlgo}
        cutoutThumbnails={cutoutThumbnails}
        onSelectAlgorithm={handleSelectAlgorithm}
        onSwitchDrawer={(next) => setActiveDrawer(next)}
        onReplayStory={handleOpenStory}
        onClose={() => setActiveDrawer(null)}
      />
    </>
  );
}
