import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Wallet, ArrowUpRight, RotateCcw } from 'lucide-react';
import {
  HOLIDAY_VARIANTS,
  COMMUNITY_PFPS,
  DRAW_SCHEDULE,
  RECENT_DRAW_ANNOUNCEMENTS,
  SPONSORS,
  type HolidayVariant,
} from '../data/variants';
import {
  GROWTH_ALGORITHMS,
  formatCountdown,
  type GrowthAlgorithmId,
  type LiveEntryStats,
} from '../utils/entryGrowthMath';

export type DrawerType = 'prizes' | 'winners' | 'rules' | null;

interface InfoDrawersProps {
  activeDrawer: DrawerType;
  liveStats: LiveEntryStats;
  algorithm: GrowthAlgorithmId;
  cutoutThumbnails: Record<HolidayVariant['id'], string | undefined>;
  onSelectAlgorithm: (algo: GrowthAlgorithmId) => void;
  onSwitchDrawer: (next: Exclude<DrawerType, null>) => void;
  onReplayStory: () => void;
  onClose: () => void;
}

const CONDENSED_DISPLAY: React.CSSProperties = {
  fontFamily: '"Archivo", sans-serif',
  fontWeight: 900,
  fontStretch: '62%',
  fontVariationSettings: '"wdth" 62, "wght" 900',
  lineHeight: 0.82,
};

export function InfoDrawers({
  activeDrawer,
  liveStats,
  algorithm,
  cutoutThumbnails,
  onSelectAlgorithm,
  onSwitchDrawer,
  onReplayStory,
  onClose,
}: InfoDrawersProps) {
  const [focusedTierId, setFocusedTierId] = useState<HolidayVariant['id']>('santa');

  useEffect(() => {
    if (!activeDrawer) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeDrawer, onClose]);

  if (!activeDrawer) return null;

  const activeAlgoMeta =
    GROWTH_ALGORITHMS.find((item) => item.id === algorithm) ?? GROWTH_ALGORITHMS[0];
  const focusedTier =
    HOLIDAY_VARIANTS.find((v) => v.id === focusedTierId) ?? HOLIDAY_VARIANTS[0];

  const ambientGlow =
    activeDrawer === 'prizes'
      ? 'radial-gradient(85% 65% at 15% 0%, rgba(196, 46, 66, 0.42), transparent 68%), radial-gradient(60% 55% at 92% 100%, rgba(245, 195, 82, 0.14), transparent 65%)'
      : activeDrawer === 'winners'
      ? 'radial-gradient(85% 65% at 15% 0%, rgba(35, 82, 138, 0.48), transparent 68%), radial-gradient(60% 55% at 92% 100%, rgba(245, 195, 82, 0.14), transparent 65%)'
      : 'radial-gradient(85% 65% at 15% 0%, rgba(28, 108, 76, 0.46), transparent 68%), radial-gradient(60% 55% at 92% 100%, rgba(245, 195, 82, 0.16), transparent 65%)';

  const tabs: { id: Exclude<DrawerType, null>; label: string }[] = [
    { id: 'prizes', label: 'Prizes' },
    { id: 'winners', label: 'Winners' },
    { id: 'rules', label: 'Eligibility' },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-2 sm:p-6 bg-black/72 backdrop-blur-xl"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="info-drawer-title"
        initial={{ opacity: 0, y: 20, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-full max-w-[920px] max-h-[90dvh] overflow-y-auto rounded-[24px] sm:rounded-[28px] bg-[#12070B]/95 text-white border border-white/14 shadow-[0_36px_110px_rgba(0,0,0,0.72)]"
        style={{ backgroundImage: ambientGlow }}
      >
        {/* Sleek Editorial Top Chrome: Unified Sheet Switcher + Close */}
        <div className="sticky top-0 z-20 flex items-center justify-between gap-2 sm:gap-4 px-4 sm:px-8 py-3.5 sm:py-4 bg-[#12070B]/88 backdrop-blur-xl border-b border-white/10">
          <div className="flex items-center gap-1.5" role="tablist" aria-label="Giveaway sections">
            {tabs.map((tab) => {
              const active = activeDrawer === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onSwitchDrawer(tab.id)}
                  className={`px-3.5 sm:px-4 py-1.5 rounded-full text-xs sm:text-[13px] font-medium transition-all whitespace-nowrap ${
                    active
                      ? 'bg-white text-[#1D0B12]'
                      : 'text-white/70 hover:text-white hover:bg-white/8'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden sm:inline text-xs text-white/55 tracking-wide">
              Santa 2026 Wrap · Multi-Chain EVM
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close panel"
              className="w-9 h-9 rounded-full flex items-center justify-center bg-white/10 hover:bg-white/20 text-white transition-colors shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Sheet Body */}
        <div className="px-5 sm:px-8 py-5 sm:py-6">
          <AnimatePresence mode="wait">
            {/* ===================== PRIZES ===================== */}
            {activeDrawer === 'prizes' && (
              <motion.div
                key="prizes"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.24 }}
                className="space-y-6"
              >
                {/* Monumental Header */}
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-white/10">
                  <div>
                    <p className="text-[11px] font-medium tracking-[0.2em] uppercase text-[#F5C352]">
                      Multi-Chain EVM · USDT Holiday Pool
                    </p>
                    <h2
                      id="info-drawer-title"
                      style={CONDENSED_DISPLAY}
                      className="mt-2 text-[44px] sm:text-[74px] tracking-tight text-white"
                    >
                      $100,000 <span className="text-[#F5C352]">USDT</span>
                    </h2>
                  </div>

                  <div className="flex items-center gap-6 sm:gap-7 pb-1">
                    <div>
                      <p className="text-[11px] uppercase tracking-wider text-white/50">
                        Winners
                      </p>
                      <p className="mt-0.5 text-xl font-semibold tabular-nums">
                        {DRAW_SCHEDULE.totalWinners}
                      </p>
                    </div>
                    <div className="w-px h-8 bg-white/12" aria-hidden="true" />
                    <div>
                      <p className="text-[11px] uppercase tracking-wider text-white/50">
                        Vinyl Boxes
                      </p>
                      <p className="mt-0.5 text-xl font-semibold tabular-nums">
                        {DRAW_SCHEDULE.totalPhysicalGiftBoxes}
                      </p>
                    </div>
                    <div className="w-px h-8 bg-white/12" aria-hidden="true" />
                    <div>
                      <p className="text-[11px] uppercase tracking-wider text-white/50">
                        Payout
                      </p>
                      <p className="mt-0.5 text-xl font-semibold">Dec 25</p>
                    </div>
                  </div>
                </div>

                {/* 3-Column Visual Pedestal Showcase */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {HOLIDAY_VARIANTS.map((v, idx) => {
                    const thumb = cutoutThumbnails[v.id];
                    const selected = v.id === focusedTier.id;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => setFocusedTierId(v.id)}
                        className={`group relative text-left rounded-3xl p-5 overflow-hidden transition-all border ${
                          selected
                            ? 'border-[#F5C352]/75 shadow-[0_18px_45px_rgba(0,0,0,0.45)] scale-[1.01]'
                            : 'border-white/12 opacity-85 hover:opacity-100 hover:border-white/28'
                        }`}
                        style={{
                          background: `linear-gradient(165deg, ${v.bg}E6 0%, #16090F 100%)`,
                        }}
                      >
                        <div className="flex items-center justify-between text-[11px] text-white/75">
                          <span className="font-mono uppercase tracking-wider">
                            Tier 0{idx + 1}
                          </span>
                          <span className="tabular-nums font-medium text-[#FFE6A3]">
                            {v.winnersCount} Wallets
                          </span>
                        </div>

                        {/* Floating Vinyl Figure Pedestal */}
                        <div className="relative h-36 sm:h-40 flex items-end justify-center my-3">
                          <div
                            aria-hidden="true"
                            className="absolute bottom-1 w-28 h-5 rounded-full bg-black/45 blur-md"
                          />
                          {thumb && (
                            <img
                              src={thumb}
                              alt={v.name}
                              className="relative max-h-36 sm:max-h-40 w-auto object-contain drop-shadow-[0_14px_20px_rgba(0,0,0,0.45)] transition-transform duration-500 group-hover:-translate-y-1"
                            />
                          )}
                        </div>

                        <p
                          style={CONDENSED_DISPLAY}
                          className="text-[44px] tracking-tight text-white tabular-nums"
                        >
                          {v.prizeUsdt.replace(' USDT', '')}
                          <span className="text-[20px] text-white/75 ml-1.5">USDT</span>
                        </p>

                        <div className="mt-2 flex items-baseline justify-between gap-2">
                          <h3 className="text-base font-semibold text-white">{v.name}</h3>
                          <span className="text-xs font-medium text-[#F5C352] tabular-nums">
                            {v.prizePerWinner} ea
                          </span>
                        </div>

                        <p className="mt-1.5 text-xs text-white/72 leading-snug">
                          {v.physicalGift}
                        </p>
                      </button>
                    );
                  })}
                </div>

                {/* Focused Tier Detail Strip */}
                <div className="pt-5 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1.5">
                    <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#F5C352]">
                      {focusedTier.name} Breakdown · {focusedTier.prizePerWinner} Per Picked Wallet
                    </p>
                    <p className="text-sm text-white/85 max-w-xl leading-relaxed">
                      {focusedTier.eligibilityHint}. Includes{' '}
                      <span className="text-white font-medium">
                        {focusedTier.physicalGift}
                      </span>{' '}
                      ({focusedTier.physicalGiftBoxes} numbered boxes).
                    </p>
                  </div>

                  <button
                    type="button"
                    className="px-6 py-3 rounded-full text-sm font-semibold bg-white text-[#1C0A11] hover:bg-[#FFF5E4] inline-flex items-center justify-center gap-2 shrink-0 transition-transform hover:scale-[1.03]"
                    onClick={() => (window as any).openModal?.()}
                  >
                    <Wallet className="w-4 h-4" />
                    Connect Wallet
                  </button>
                </div>
              </motion.div>
            )}

            {/* ===================== WINNERS & 24H VELOCITY ===================== */}
            {activeDrawer === 'winners' && (
              <motion.div
                key="winners"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.24 }}
                className="space-y-6"
              >
                {/* Monumental Live Counter Header */}
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-white/10">
                  <div>
                    <p className="text-[11px] font-medium tracking-[0.2em] uppercase text-[#93C5FD]">
                      Live 2026 Wrap Telemetry
                    </p>
                    <div className="mt-2 flex items-baseline gap-3">
                      <h2
                        id="info-drawer-title"
                        style={CONDENSED_DISPLAY}
                        className="text-[46px] sm:text-[74px] tracking-tight text-white tabular-nums"
                      >
                        {liveStats.totalEntries.toLocaleString()}+
                      </h2>
                      <span className="text-sm sm:text-base text-white/70 font-light">
                        EVM wallets wrapped
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 pb-1">
                    <div className="flex -space-x-2.5">
                      {COMMUNITY_PFPS.map((m) => (
                        <img
                          key={m.id}
                          src={m.avatar}
                          alt={m.handle}
                          referrerPolicy="no-referrer"
                          className="w-9 h-9 rounded-full object-cover ring-2 ring-[#12070B]"
                        />
                      ))}
                    </div>
                    <div className="text-xs">
                      <p className="font-medium text-white tabular-nums">
                        +{liveStats.todayRecordedSoFar} today
                      </p>
                      <p className="text-white/55 tabular-nums">
                        Next 24h ·{' '}
                        <span
                          className="font-mono text-[#F5C352]"
                          data-testid="cycle-countdown"
                        >
                          {formatCountdown(liveStats.msUntilNextCycle)}
                        </span>
                      </p>
                    </div>
                  </div>
                </div>

                {/* Asymmetric 2-Column Editorial Split */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
                  {/* Left: Distribution Wave Timeline + Wrapped Feed */}
                  <div className="lg:col-span-7 space-y-6">
                    <div>
                      <p className="text-[11px] uppercase tracking-[0.18em] text-white/50 mb-3">
                        USDT Distribution Schedule
                      </p>
                      <div className="divide-y divide-white/10 border-y border-white/10">
                        {RECENT_DRAW_ANNOUNCEMENTS.map((wave, i) => (
                          <div
                            key={wave.wave}
                            className="py-3.5 flex items-center justify-between gap-4"
                          >
                            <div className="flex items-baseline gap-3 min-w-0">
                              <span className="font-mono text-xs text-[#F5C352] shrink-0">
                                0{i + 1}
                              </span>
                              <div className="min-w-0">
                                <p className="text-sm font-medium text-white truncate">
                                  {wave.wave.replace(/^Wave \d+ · /, '')}
                                </p>
                                <p className="text-xs text-white/60 truncate">
                                  {wave.prizes}
                                </p>
                              </div>
                            </div>
                            <div className="text-right shrink-0">
                              <p className="text-sm font-semibold text-[#F5C352] tabular-nums">
                                {wave.poolUsdt}
                              </p>
                              <p className="text-[11px] text-white/50">{wave.date}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <p className="text-[11px] uppercase tracking-[0.18em] text-white/50 mb-2.5">
                        Recent Wrapped EVM Wallets
                      </p>
                      <div className="divide-y divide-white/8">
                        {COMMUNITY_PFPS.map((member) => (
                          <div
                            key={member.id}
                            className="py-2.5 flex items-center justify-between gap-3"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <img
                                src={member.avatar}
                                alt={member.handle}
                                referrerPolicy="no-referrer"
                                className="w-8 h-8 rounded-full object-cover ring-1 ring-white/20 shrink-0"
                              />
                              <div className="min-w-0">
                                <p className="text-xs font-medium text-white truncate">
                                  {member.handle}{' '}
                                  <span className="font-mono text-white/45 font-normal">
                                    {member.walletShort}
                                  </span>
                                </p>
                                <p className="text-[11px] text-white/62 truncate">
                                  {member.dropName} · {member.wrapHighlight}
                                </p>
                              </div>
                            </div>
                            <span className="text-[11px] text-white/45 tabular-nums shrink-0">
                              {member.timeAgo}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Right: 24-Hour Entry Math Instrument */}
                  <div className="lg:col-span-5 flex flex-col justify-between rounded-3xl bg-white/[0.04] border border-white/10 p-5">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-[11px] uppercase tracking-[0.18em] text-[#93C5FD]">
                          24h Recording Model
                        </p>
                        <span className="text-[11px] font-mono text-white/55 tabular-nums">
                          100–500 / 24h
                        </span>
                      </div>

                      {/* Clean Segmented Model Selector */}
                      <div
                        className="mt-3 grid grid-cols-3 gap-1 p-1 rounded-full bg-black/35 border border-white/10"
                        role="group"
                        aria-label="Choose 24-hour entry math algorithm"
                      >
                        {GROWTH_ALGORITHMS.map((item) => {
                          const active = item.id === algorithm;
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => onSelectAlgorithm(item.id)}
                              aria-pressed={active}
                              className={`py-1.5 px-2 rounded-full text-xs font-medium transition-all whitespace-nowrap ${
                                active
                                  ? 'bg-white text-[#12070B]'
                                  : 'text-white/65 hover:text-white'
                              }`}
                            >
                              {item.shortLabel}
                            </button>
                          );
                        })}
                      </div>

                      {/* Bar Chart */}
                      <div className="mt-6 grid grid-cols-6 gap-2 items-end h-36">
                        {liveStats.ledger.map((row) => {
                          const heightPct = Math.max(
                            16,
                            Math.round((row.recordedCount / 500) * 100)
                          );
                          return (
                            <div
                              key={row.dayIndex}
                              className="flex flex-col items-center gap-1.5 h-full justify-end"
                            >
                              <span className="text-[11px] font-mono tabular-nums text-white/80">
                                {row.recordedCount}
                              </span>
                              <div className="w-full h-24 rounded-lg bg-white/[0.06] flex items-end overflow-hidden">
                                <div
                                  className="w-full rounded-t-md transition-all duration-500"
                                  style={{
                                    height: `${heightPct}%`,
                                    background: row.isToday
                                      ? 'linear-gradient(180deg, #FFE6A3 0%, #E5A93D 100%)'
                                      : 'linear-gradient(180deg, rgba(147,197,253,0.9) 0%, rgba(59,130,246,0.35) 100%)',
                                  }}
                                />
                              </div>
                              <span className="text-[10px] text-white/50 whitespace-nowrap">
                                {row.isToday ? 'Today' : row.dateLabel}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div className="mt-5 pt-4 border-t border-white/10">
                      <p className="text-xs font-medium text-white">
                        {activeAlgoMeta.label}
                      </p>
                      <p className="mt-1 text-[11px] font-mono text-white/55 break-all">
                        {activeAlgoMeta.formula}
                      </p>
                      <p className="mt-2 text-xs text-white/65 tabular-nums">
                        Window target:{' '}
                        <strong className="text-[#F5C352]">
                          {liveStats.todayRecordedSoFar} / {liveStats.todayTarget}
                        </strong>
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* ===================== ELIGIBILITY (ANTI-SLOP EDITORIAL REDESIGN) ===================== */}
            {activeDrawer === 'rules' && (
              <motion.div
                key="rules"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.24 }}
                className="space-y-5"
              >
                {/* Top Asymmetric Split: Monumental Headline + Visual 2026 Wrap Journey Preview */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center pb-5 border-b border-white/10">
                  <div className="lg:col-span-6">
                    <p className="text-[11px] font-medium tracking-[0.2em] uppercase text-[#86EFAC]">
                      2026 Multi-Chain EVM Qualification
                    </p>
                    <h2
                      id="info-drawer-title"
                      style={CONDENSED_DISPLAY}
                      className="mt-2 text-[48px] sm:text-[78px] tracking-tight text-white"
                    >
                      ELIGIBLE?
                    </h2>
                    <p className="mt-3 text-sm sm:text-[15px] leading-relaxed text-white/78 font-light">
                      No single-chain lock-in and no forms. Connect any 0x EVM wallet and
                      Santa 2026 Wrap aggregates your 2026 inflows, outflows, wins, and
                      losses across <strong className="text-white font-medium">Ethereum, BNB Chain, Arbitrum, Base, Optimism &amp; Polygon</strong> to match you for <strong className="text-white font-medium">$100,000 USDT</strong>.
                    </p>
                  </div>

                  {/* Visual On-Chain Journey Preview Artifact */}
                  <div className="lg:col-span-6 rounded-3xl bg-gradient-to-br from-white/[0.08] to-white/[0.02] border border-white/14 p-5">
                    <div className="flex items-center justify-between text-[11px] gap-2">
                      <span className="font-mono uppercase tracking-wider text-white/60 truncate">
                        Sample EVM Wrap · ETH · ARB · BNB
                      </span>
                      <span className="font-mono text-[#86EFAC] shrink-0">
                        0x71C9…4a8E · Eligible
                      </span>
                    </div>

                    {/* Visual Inflow vs Outflow Dual Meter */}
                    <div className="mt-4 space-y-2.5">
                      <div>
                        <div className="flex justify-between text-xs mb-1">
                          <span className="text-white/65">2026 EVM Inflows (All Chains)</span>
                          <span className="font-mono font-medium text-[#86EFAC] tabular-nums">
                            +$118,400
                          </span>
                        </div>
                        <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                          <div className="h-full w-[78%] rounded-full bg-gradient-to-r from-[#34D399] to-[#86EFAC]" />
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between text-xs mb-1">
                          <span className="text-white/65">2026 EVM Outflows &amp; Gas</span>
                          <span className="font-mono font-medium text-[#FCA5A5] tabular-nums">
                            −$83,600
                          </span>
                        </div>
                        <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                          <div className="h-full w-[52%] rounded-full bg-gradient-to-r from-[#F87171] to-[#FB7185]" />
                        </div>
                      </div>
                    </div>

                    {/* Win / Loss / Tier Readout */}
                    <div className="mt-4 pt-3.5 border-t border-white/10 grid grid-cols-3 gap-3">
                      <div>
                        <p className="text-[10px] uppercase tracking-wider text-white/48">
                          Best Win
                        </p>
                        <p className="mt-0.5 text-sm font-mono font-semibold text-[#86EFAC] tabular-nums">
                          +$18,200
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] uppercase tracking-wider text-white/48">
                          Toughest Loss
                        </p>
                        <p className="mt-0.5 text-sm font-mono font-semibold text-[#FCA5A5] tabular-nums">
                          −$4,950
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] uppercase tracking-wider text-white/48">
                          Tier Match
                        </p>
                        <p className="mt-0.5 text-sm font-semibold text-[#F5C352]">
                          Santa Tier
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 3-Column Hairline Qualification Criteria (No nested card boxes!) */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-0 sm:divide-x sm:divide-white/12">
                  <div className="sm:pr-6">
                    <div className="flex items-baseline justify-between">
                      <span className="text-xs font-mono uppercase tracking-wider text-[#F5C352]">
                        Santa Claus
                      </span>
                      <span
                        style={CONDENSED_DISPLAY}
                        className="text-3xl text-white tabular-nums"
                      >
                        $50K
                      </span>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-white/72">
                      Top 2026 performers with strong net positive flows, diamond-hand holds, and sustained activity across any supported EVM chain.
                    </p>
                    <p className="mt-2.5 text-[11px] font-mono text-white/50">
                      25 wallets · $2,000 USDT each
                    </p>
                  </div>

                  <div className="sm:px-6">
                    <div className="flex items-baseline justify-between">
                      <span className="text-xs font-mono uppercase tracking-wider text-[#86EFAC]">
                        Gift Vault
                      </span>
                      <span
                        style={CONDENSED_DISPLAY}
                        className="text-3xl text-white tabular-nums"
                      >
                        $30K
                      </span>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-white/72">
                      Active DeFi swappers, liquidity movers, and NFT collectors with consistent 2026 in-and-out wallet history.
                    </p>
                    <p className="mt-2.5 text-[11px] font-mono text-white/50">
                      60 wallets · $500 USDT each
                    </p>
                  </div>

                  <div className="sm:pl-6">
                    <div className="flex items-baseline justify-between">
                      <span className="text-xs font-mono uppercase tracking-wider text-[#93C5FD]">
                        Frosty Reindeer
                      </span>
                      <span
                        style={CONDENSED_DISPLAY}
                        className="text-3xl text-white tabular-nums"
                      >
                        $20K
                      </span>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-white/72">
                      Losses count too — reserved for resilient 2026 EVM wallets across Ethereum, BNB Chain, Arbitrum &amp; Base that stayed on-chain.
                    </p>
                    <p className="mt-2.5 text-[11px] font-mono text-white/50">
                      100 wallets · $200 USDT each
                    </p>
                  </div>
                </div>

                {/* Key Facts & Primary Actions Row */}
                <div className="pt-5 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-white/65">
                    <span>Snapshot: Jan 1 – Dec 31, 2026</span>
                    <span aria-hidden="true" className="text-white/25">
                      /
                    </span>
                    <span>Payout: Dec 25 · 18:00 UTC</span>
                    <span aria-hidden="true" className="text-white/25">
                      /
                    </span>
                    <span>Read-only · Zero seed phrases</span>
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0">
                    <button
                      type="button"
                      onClick={onReplayStory}
                      className="px-4 py-2.5 rounded-full text-xs font-medium text-white/85 bg-white/10 hover:bg-white/18 inline-flex items-center gap-1.5 transition-colors"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Replay Story
                    </button>
                    <button
                      type="button"
                      className="px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold bg-white text-[#1C0A11] hover:bg-[#FFF5E4] inline-flex items-center gap-2 transition-transform hover:scale-[1.03]"
                      onClick={() => (window as any).openModal?.()}
                    >
                      <Wallet className="w-4 h-4" />
                      Connect Wallet
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Official 7 Sponsors Footer Strip (present cleanly across all 3 views) */}
          <div className="mt-5 pt-4 border-t border-white/10">
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-[10px] font-medium uppercase tracking-[0.22em] text-white/45">
                Official 2026 Wrap Sponsors & Ecosystem Partners
              </span>
              <span className="hidden sm:inline-flex items-center gap-1 text-[11px] text-white/45">
                7 Verified Partners
                <ArrowUpRight className="w-3 h-3" />
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {SPONSORS.map((sponsor) => (
                <div
                  key={sponsor.id}
                  className="inline-flex items-center gap-2 rounded-full bg-white/[0.05] border border-white/10 pl-1.5 pr-3 py-1.5"
                >
                  <span
                    className={`w-6 h-6 rounded-full overflow-hidden flex items-center justify-center shrink-0 ${sponsor.bgClass} ${sponsor.paddingClass}`}
                  >
                    <img
                      src={sponsor.logo}
                      alt={sponsor.name}
                      className="w-full h-full object-contain"
                    />
                  </span>
                  <span className="text-xs font-medium text-white/88 whitespace-nowrap">
                    {sponsor.name}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
