import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { loadCutoutAsset } from '../utils/chromaCutout';

interface CinematicIntroProps {
  onComplete: () => void;
  onSkipAll: () => void;
}

interface IntroCutouts {
  santaUrl: string;
  giftsUrl: string;
}

const SPARKLES = [
  { id: 's1', x: '28%', y: '62%', size: 18, delay: 1.05, dur: 2.1 },
  { id: 's2', x: '42%', y: '48%', size: 12, delay: 1.25, dur: 1.9 },
  { id: 's3', x: '56%', y: '37%', size: 22, delay: 1.15, dur: 2.3 },
  { id: 's4', x: '68%', y: '28%', size: 15, delay: 1.35, dur: 2.0 },
  { id: 's5', x: '22%', y: '34%', size: 11, delay: 1.5, dur: 2.4 },
  { id: 's6', x: '77%', y: '66%', size: 14, delay: 1.4, dur: 2.2 },
  { id: 's7', x: '49%', y: '22%', size: 10, delay: 1.6, dur: 1.8 },
  { id: 's8', x: '36%', y: '76%', size: 13, delay: 1.3, dur: 2.1 },
];

const INTRO_SNOW = [
  { id: 'f1', left: '8%', size: 4, dur: 6.2, delay: 0.1, opacity: 0.55 },
  { id: 'f2', left: '16%', size: 6, dur: 7.4, delay: 1.1, opacity: 0.4 },
  { id: 'f3', left: '25%', size: 3.5, dur: 5.5, delay: 0.4, opacity: 0.65 },
  { id: 'f4', left: '34%', size: 5, dur: 6.8, delay: 1.8, opacity: 0.5 },
  { id: 'f5', left: '44%', size: 4, dur: 5.9, delay: 0.7, opacity: 0.45 },
  { id: 'f6', left: '53%', size: 6.5, dur: 7.8, delay: 0.2, opacity: 0.35 },
  { id: 'f7', left: '62%', size: 4, dur: 6.1, delay: 1.4, opacity: 0.6 },
  { id: 'f8', left: '71%', size: 5.5, dur: 6.9, delay: 0.5, opacity: 0.5 },
  { id: 'f9', left: '81%', size: 3.5, dur: 5.4, delay: 1.2, opacity: 0.65 },
  { id: 'f10', left: '90%', size: 5, dur: 7.2, delay: 0.3, opacity: 0.45 },
  { id: 'f11', left: '12%', size: 3, dur: 5.8, delay: 2.1, opacity: 0.5 },
  { id: 'f12', left: '48%', size: 4.5, dur: 6.4, delay: 2.3, opacity: 0.55 },
  { id: 'f13', left: '76%', size: 4, dur: 5.7, delay: 2.0, opacity: 0.6 },
  { id: 'f14', left: '94%', size: 6, dur: 7.5, delay: 1.6, opacity: 0.38 },
];

const HERO_EASE = [0.16, 1, 0.3, 1] as const;
const SPRING_REACH = [0.22, 1.16, 0.36, 1] as const;
const EXIT_EASE = [0.65, 0, 0.35, 1] as const;

export function CinematicIntro({ onComplete, onSkipAll }: CinematicIntroProps) {
  const [cutouts, setCutouts] = useState<IntroCutouts | null>(null);
  const [stageReady, setStageReady] = useState(false);
  const [exiting, setExiting] = useState(false);

  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  // Preload chroma-keyed transparent Santa & corner gift boxes + fonts before firing beats
  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
      const assetsPromise = Promise.all([
        loadCutoutAsset('/src/assets/images/intro_santa_reaching.jpg', 'Santa', 'none'),
        loadCutoutAsset('/src/assets/images/intro_corner_gifts.jpg', 'Gifts', 'none'),
      ]);
      const failsafe = new Promise<void>((res) => window.setTimeout(res, 1800));

      const [pairs] = await Promise.all([
        assetsPromise,
        Promise.race([fontsReady, failsafe]),
      ]);

      if (cancelled) return;
      setCutouts({
        santaUrl: pairs[0].url,
        giftsUrl: pairs[1].url,
      });
      setStageReady(true);
    };

    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  // Theatrical timeline: hold the iconic tableau, then split-curtain exit into Onboarding Story
  useEffect(() => {
    if (!stageReady) return;

    const exitTimer = window.setTimeout(() => {
      setExiting(true);
    }, 4550);

    const completeTimer = window.setTimeout(() => {
      onCompleteRef.current();
    }, 5280);

    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(completeTimer);
    };
  }, [stageReady]);

  return (
    <motion.div
      data-testid="cinematic-intro"
      initial={{ opacity: 1 }}
      animate={{ opacity: exiting ? 0 : 1 }}
      transition={{ duration: 0.65, delay: exiting ? 0.14 : 0, ease: EXIT_EASE }}
      className="fixed inset-0 z-50 overflow-hidden select-none"
      style={{
        background:
          'radial-gradient(125% 100% at 50% 46%, #A82233 0%, #6B111F 54%, #26060D 100%)',
      }}
    >
      {/* Warm Diagonal Golden Spotlight connecting Santa (bottom-left) to Gift Boxes (top-right) */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0 }}
        animate={{ opacity: stageReady && !exiting ? 1 : 0 }}
        transition={{ duration: 1.2, ease: 'easeOut' }}
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(52% 44% at 18% 82%, rgba(255, 224, 150, 0.22), transparent 72%), radial-gradient(48% 42% at 84% 18%, rgba(245, 195, 82, 0.28), transparent 70%)',
        }}
      />

      {/* Atmospheric Snowfall inside the Opening Film */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[1] overflow-hidden">
        {INTRO_SNOW.map((f) => (
          <motion.span
            key={f.id}
            initial={{ y: '-8vh', x: 0, opacity: 0 }}
            animate={{
              y: '108vh',
              x: [0, 14, -10, 8],
              opacity: [0, f.opacity, f.opacity, 0],
            }}
            transition={{
              duration: f.dur,
              delay: f.delay,
              repeat: Infinity,
              ease: 'linear',
            }}
            style={{
              position: 'absolute',
              left: f.left,
              top: 0,
              width: `${f.size}px`,
              height: `${f.size}px`,
              borderRadius: '9999px',
              backgroundColor: '#FFFDF8',
              boxShadow: '0 0 8px rgba(255, 250, 240, 0.65)',
            }}
          />
        ))}
      </div>

      {/* Diagonal Golden Stardust Magic Arc linking Santa's Reaching Hands -> Corner Gift Boxes */}
      {stageReady && (
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 900"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 w-full h-full z-[2]"
        >
          <defs>
            <linearGradient id="introArcGrad" x1="18%" y1="78%" x2="84%" y2="16%">
              <stop offset="0%" stopColor="#FFE6A3" stopOpacity="0" />
              <stop offset="28%" stopColor="#F5C352" stopOpacity="0.85" />
              <stop offset="72%" stopColor="#FFF5D6" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#F5C352" stopOpacity="0" />
            </linearGradient>
            <filter id="introArcGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="6" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <motion.path
            d="M 270 675 Q 690 480 1160 190"
            fill="none"
            stroke="url(#introArcGrad)"
            strokeWidth="3.5"
            strokeLinecap="round"
            filter="url(#introArcGlow)"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={
              exiting
                ? { pathLength: 1, opacity: 0 }
                : { pathLength: 1, opacity: [0, 0.95, 0.72] }
            }
            transition={{
              duration: exiting ? 0.35 : 1.15,
              delay: exiting ? 0 : 0.92,
              ease: HERO_EASE,
            }}
          />

          <motion.path
            d="M 245 715 Q 740 545 1210 235"
            fill="none"
            stroke="url(#introArcGrad)"
            strokeWidth="1.6"
            strokeDasharray="6 14"
            strokeLinecap="round"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={
              exiting
                ? { pathLength: 1, opacity: 0 }
                : { pathLength: 1, opacity: [0, 0.65, 0.45] }
            }
            transition={{
              duration: exiting ? 0.3 : 1.25,
              delay: exiting ? 0 : 1.05,
              ease: HERO_EASE,
            }}
          />
        </svg>
      )}

      {/* Twinkling 4-Point Champagne Gold Stars */}
      {stageReady && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[4]">
          {SPARKLES.map((s) => (
            <motion.svg
              key={s.id}
              viewBox="0 0 24 24"
              width={s.size}
              height={s.size}
              style={{ position: 'absolute', left: s.x, top: s.y }}
              initial={{ scale: 0, opacity: 0, rotate: -25 }}
              animate={
                exiting
                  ? { scale: 0, opacity: 0 }
                  : {
                      scale: [0, 1.15, 0.75, 1.05, 0.85],
                      opacity: [0, 0.95, 0.45, 0.9, 0.55],
                      rotate: [-25, 0, 18, 0],
                    }
              }
              transition={{
                duration: exiting ? 0.3 : s.dur,
                delay: exiting ? 0 : s.delay,
                repeat: exiting ? 0 : Infinity,
                repeatType: 'reverse',
                ease: 'easeInOut',
              }}
            >
              <path
                d="M12 1L14.6 9.4L23 12L14.6 14.6L12 23L9.4 14.6L1 12L9.4 9.4L12 1Z"
                fill="#FFE9AE"
              />
            </motion.svg>
          ))}
        </div>
      )}

      {/* Top Minimal Chrome: Brand (No loading bar!) */}
      <motion.div
        initial={{ opacity: 0, y: -14 }}
        animate={{ opacity: stageReady && !exiting ? 1 : 0, y: exiting ? -16 : 0 }}
        transition={{ duration: 0.65, delay: exiting ? 0 : 0.25 }}
        className="relative z-30 flex items-center justify-between px-6 pt-6 sm:px-12 sm:pt-8"
      >
        <div className="flex items-center gap-2.5 text-sm sm:text-base font-normal tracking-tight text-white/92">
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            className="text-[#F5C352]"
          >
            <path d="M12 2L5.5 12.2L12 16L18.5 12.2L12 2Z" fill="currentColor" />
            <path
              d="M12 17.6L5.5 13.8L12 22L18.5 13.8L12 17.6Z"
              fill="currentColor"
              fillOpacity="0.65"
            />
          </svg>
          <span>Santa 2026 Wrap</span>
        </div>
      </motion.div>

      {/* Bottom-Right Skip Pill on desktop, bottom bar paired neatly on mobile */}
      <motion.button
        type="button"
        onClick={onSkipAll}
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: stageReady && !exiting ? 1 : 0, y: exiting ? 14 : 0 }}
        transition={{ duration: 0.65, delay: exiting ? 0 : 0.45 }}
        className="fixed bottom-4 right-4 sm:bottom-9 sm:right-12 z-30 px-4 py-2 rounded-full text-xs font-medium text-white/92 bg-black/28 hover:bg-black/44 border border-white/22 backdrop-blur-md transition-colors"
      >
        Skip Intro
      </motion.button>

      {/* MONUMENTAL TYPOGRAPHY: 2026 drops from ABOVE (z-3, behind foreground figures) */}
      {stageReady && (
        <motion.div
          data-testid="intro-word-2026"
          initial={{ y: '-110vh', opacity: 0, scaleY: 1.16 }}
          animate={
            exiting
              ? { y: '-95vh', opacity: 0, scale: 1.06 }
              : { y: 0, opacity: 1, scaleY: 1 }
          }
          transition={{
            duration: exiting ? 0.62 : 1.05,
            delay: exiting ? 0 : 0.05,
            ease: exiting ? EXIT_EASE : HERO_EASE,
          }}
          className="pointer-events-none absolute left-[6%] sm:left-[12%] top-[19%] sm:top-[14%] leading-[0.74] whitespace-nowrap z-[3]"
          style={{
            fontFamily: '"Archivo", sans-serif',
            fontWeight: 900,
            fontStretch: '62%',
            fontVariationSettings: '"wdth" 62, "wght" 900',
            fontSize: 'clamp(96px, 24vw, 330px)',
            letterSpacing: '-0.015em',
            background:
              'linear-gradient(180deg, rgba(255,255,255,0.98) 0%, rgba(255,255,255,0.88) 54%, rgba(255,236,240,0.72) 100%)',
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            color: 'transparent',
            filter: 'drop-shadow(0 22px 36px rgba(30, 4, 12, 0.32))',
          }}
        >
          2026
        </motion.div>
      )}

      {/* MONUMENTAL TYPOGRAPHY: WRAP rises from BELOW (z-6, layered in front for 3D depth) */}
      {stageReady && (
        <motion.div
          data-testid="intro-word-wrap"
          initial={{ y: '110vh', opacity: 0, scaleY: 1.16 }}
          animate={
            exiting
              ? { y: '95vh', opacity: 0, scale: 1.06 }
              : { y: 0, opacity: 0.96, scaleY: 1 }
          }
          transition={{
            duration: exiting ? 0.62 : 1.08,
            delay: exiting ? 0.04 : 0.2,
            ease: exiting ? EXIT_EASE : HERO_EASE,
          }}
          className="pointer-events-none absolute right-[5%] sm:right-[11%] bottom-[22%] sm:bottom-[15%] leading-[0.74] whitespace-nowrap z-[6]"
          style={{
            fontFamily: '"Archivo", sans-serif',
            fontWeight: 900,
            fontStretch: '62%',
            fontVariationSettings: '"wdth" 62, "wght" 900',
            fontSize: 'clamp(100px, 24.5vw, 345px)',
            letterSpacing: '0.002em',
            background:
              'linear-gradient(180deg, #FFFDF7 0%, #FFE7A8 56%, #E5A93D 100%)',
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            color: 'transparent',
            filter: 'drop-shadow(0 24px 38px rgba(26, 4, 10, 0.36))',
          }}
        >
          WRAP
        </motion.div>
      )}

      {/* BOTTOM-LEFT CORNER EDGE: SANTA REACHING OUT DIAGONALLY TOWARD OPPOSITE CORNER */}
      {stageReady && cutouts && (
        <motion.div
          data-testid="intro-santa-reaching"
          initial={{ x: '-58%', y: '58%', rotate: -22, scale: 0.78, opacity: 0 }}
          animate={
            exiting
              ? { x: '-45%', y: '45%', rotate: -14, scale: 0.88, opacity: 0 }
              : { x: 0, y: 0, rotate: 0, scale: 1, opacity: 1 }
          }
          transition={{
            duration: exiting ? 0.52 : 1.0,
            delay: exiting ? 0 : 0.58,
            ease: exiting ? EXIT_EASE : SPRING_REACH,
          }}
          className="pointer-events-none absolute -left-[9%] sm:-left-[3.5%] -bottom-[3%] sm:-bottom-[6%] z-[5]"
          style={{
            width: 'clamp(215px, 50vw, 540px)',
            transformOrigin: '0% 100%',
          }}
        >
          <motion.img
            src={cutouts.santaUrl}
            alt="Santa leaning out from the corner reaching toward holiday gift boxes"
            className="w-full h-auto block"
            style={{
              filter: 'drop-shadow(0 22px 34px rgba(26, 4, 12, 0.44))',
            }}
            animate={
              exiting
                ? { x: 0, y: 0, rotate: 0 }
                : {
                    x: [0, 14, 4, 10, 0],
                    y: [0, -12, -3, -9, 0],
                    rotate: [0, 2.6, 0.5, 2, 0],
                  }
            }
            transition={{
              duration: 3.4,
              delay: 1.55,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
        </motion.div>
      )}

      {/* OPPOSITE TOP-RIGHT CORNER EDGE: LUXURY GIFT BOXES TUMBLING IN TOWARD SANTA */}
      {stageReady && cutouts && (
        <motion.div
          data-testid="intro-corner-gifts"
          initial={{ x: '58%', y: '-58%', rotate: 24, scale: 0.68, opacity: 0 }}
          animate={
            exiting
              ? { x: '45%', y: '-45%', rotate: 16, scale: 0.86, opacity: 0 }
              : { x: 0, y: 0, rotate: 0, scale: 1, opacity: 1 }
          }
          transition={{
            duration: exiting ? 0.52 : 1.02,
            delay: exiting ? 0 : 0.72,
            ease: exiting ? EXIT_EASE : SPRING_REACH,
          }}
          className="pointer-events-none absolute -right-[6%] sm:-right-[1.5%] top-[6%] sm:top-[2%] z-[5]"
          style={{
            width: 'clamp(195px, 44vw, 490px)',
            transformOrigin: '100% 0%',
          }}
        >
          <motion.img
            src={cutouts.giftsUrl}
            alt="Floating Christmas gift boxes and golden diamond crystal tumbling from the corner"
            className="w-full h-auto block"
            style={{
              filter: 'drop-shadow(0 24px 36px rgba(26, 4, 12, 0.42))',
            }}
            animate={
              exiting
                ? { y: 0, rotate: 0 }
                : {
                    y: [0, 14, 3, 11, 0],
                    x: [0, -10, -2, -8, 0],
                    rotate: [0, -3.2, -0.8, -2.5, 0],
                  }
            }
            transition={{
              duration: 3.6,
              delay: 1.7,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
        </motion.div>
      )}

      {/* Subtle Editorial Footer Caption (Zero Loading Bar!) */}
      {stageReady && (
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: exiting ? 0 : 1, y: exiting ? 14 : 0 }}
          transition={{ duration: 0.75, delay: exiting ? 0 : 1.35, ease: HERO_EASE }}
          className="pointer-events-none absolute inset-x-0 bottom-16 sm:bottom-9 z-20 flex flex-col items-center text-center px-4"
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-black/26 border border-white/16 backdrop-blur-md">
            <svg
              width="12"
              height="12"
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
            <span className="text-[10px] sm:text-xs font-medium tracking-[0.14em] uppercase text-white/92">
              EVM Multi-Chain 2026 Wrap · $100,000 USDT
            </span>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}
