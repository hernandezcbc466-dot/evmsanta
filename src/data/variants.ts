export interface HolidayVariant {
  id: 'santa' | 'vault' | 'reindeer';
  bg: string;
  bgName: string;
  name: string;
  spec: string;
  prizeUsdt: string;
  prizeNumericUsdt: number;
  prizePerWinner: string;
  winnersCount: number;
  physicalGiftBoxes: number;
  physicalGift: string;
  eligibilityHint: string;
  bundleItems: string[];
  mainImage: string;
  mainAlt: string;
  sidekickImage: string;
  sidekickAlt: string;
  sidekickTint?: 'none' | 'emerald';
  mainHeightDesktop: number;
  mainHeightPortrait: number;
  sidekickHeightDesktop: number;
  sidekickHeightPortrait: number;
}

export const HOLIDAY_VARIANTS: HolidayVariant[] = [
  {
    id: 'santa',
    bg: '#A62432',
    bgName: 'Holly Crimson',
    name: 'Santa Claus',
    spec: '$50K USDT Pool + 25 Golden Boxes + Top Tier',
    prizeUsdt: '$50K USDT',
    prizeNumericUsdt: 50000,
    prizePerWinner: '$2,000 USDT',
    winnersCount: 25,
    physicalGiftBoxes: 25,
    physicalGift: 'Numbered Santa Vinyl + Champagne Gold Gift Box',
    eligibilityHint: 'High-conviction 2026 EVM wallets with strong net wins & multi-chain volume',
    bundleItems: [
      '$2,000 USDT sent directly to each eligible picked 0x EVM wallet',
      'Limited-edition glossy Santa 2026 vinyl collectible',
      'Foil-sealed Champagne Gold Holiday Mystery Box',
    ],
    mainImage: '/src/assets/images/santa_main_1796169380582.jpg',
    mainAlt: 'Glossy vinyl Santa Claus collectible standing on a snowy pedestal holding a gold gift',
    sidekickImage: '/src/assets/images/goldgift_sidekick_3_1796169386564.jpg',
    sidekickAlt: 'Champagne-gold Christmas gift box sidekick with crimson satin ribbon bow',
    sidekickTint: 'none',
    mainHeightDesktop: 550,
    mainHeightPortrait: 298,
    sidekickHeightDesktop: 265,
    sidekickHeightPortrait: 148,
  },
  {
    id: 'vault',
    bg: '#1C5C42',
    bgName: 'Evergreen Pine',
    name: 'Gift Vault',
    spec: '$30K USDT Pool + 50 Holiday Crates + Active Tier',
    prizeUsdt: '$30K USDT',
    prizeNumericUsdt: 30000,
    prizePerWinner: '$500 USDT',
    winnersCount: 60,
    physicalGiftBoxes: 50,
    physicalGift: '3-Tier Collector Gift Tower + Engraved Cold Wallet',
    eligibilityHint: 'Consistent 2026 DeFi, swap & NFT movers across Ethereum, BNB Chain, Arbitrum & L2s',
    bundleItems: [
      '$500 USDT distributed on Ethereum, Arbitrum, or BNB Chain',
      '3-Tier luxury stacked Holiday Gift Crate',
      'Custom-engraved Santa 2026 hardware wallet edition',
    ],
    mainImage: '/src/assets/images/giftvault_main_1796169383867.jpg',
    mainAlt: 'Three stacked luxury Christmas gift boxes with satin bows and jingle bells on a cream base',
    sidekickImage: '/src/assets/images/giftbox_sidekick_1_1796169381832.jpg',
    sidekickAlt: 'Crimson-red Christmas gift box sidekick with champagne-gold bow',
    sidekickTint: 'none',
    mainHeightDesktop: 545,
    mainHeightPortrait: 294,
    sidekickHeightDesktop: 265,
    sidekickHeightPortrait: 148,
  },
  {
    id: 'reindeer',
    bg: '#1D3E63',
    bgName: 'Starlight Winter',
    name: 'Frosty Reindeer',
    spec: '$20K USDT Pool + 100 Sleigh Boxes + Comeback',
    prizeUsdt: '$20K USDT',
    prizeNumericUsdt: 20000,
    prizePerWinner: '$200 USDT',
    winnersCount: 100,
    physicalGiftBoxes: 100,
    physicalGift: 'Frosty Reindeer Vinyl + Winter Sleigh Pack',
    eligibilityHint: 'Resilient 2026 EVM wallets across any supported chain — comeback stories qualify',
    bundleItems: [
      '$200 USDT dropped directly to eligible EVM wallets',
      'Sculpted Frosty Reindeer collector art toy',
      'Winter Sleigh limited hoodie & metallic EVM enamel pin set',
    ],
    mainImage: '/src/assets/images/reindeer_main_1796169385514.jpg',
    mainAlt: 'Glossy vinyl caramel holiday reindeer with antlers, knit scarf, and Santa hat on a snow base',
    sidekickImage: '/src/assets/images/giftbox_sidekick_1_1796169381832.jpg',
    sidekickAlt: 'Evergreen pine Christmas gift box sidekick with champagne-gold bow',
    sidekickTint: 'emerald',
    mainHeightDesktop: 552,
    mainHeightPortrait: 300,
    sidekickHeightDesktop: 265,
    sidekickHeightPortrait: 148,
  },
];

export interface CommunityEntrantPfp {
  id: string;
  handle: string;
  walletShort: string;
  avatar: string;
  dropName: string;
  prizeUsdt: string;
  wrapHighlight: string;
  timeAgo: string;
}

export const COMMUNITY_PFPS: CommunityEntrantPfp[] = [
  {
    id: 'c1',
    handle: 'pengu.eth',
    walletShort: '0x71C9…4a8E',
    avatar: '/src/assets/images/pfp_collector_1_1796170875073.jpg',
    dropName: 'Santa Claus',
    prizeUsdt: '$50K USDT Pool',
    wrapHighlight: 'ETH + ARB · 412 txns · +$34.8K net',
    timeAgo: '3m ago',
  },
  {
    id: 'c2',
    handle: 'frostbear.eth',
    walletShort: '0x3aF2…91dB',
    avatar: '/src/assets/images/pfp_collector_2_1796170873919.jpg',
    dropName: 'Gift Vault',
    prizeUsdt: '$30K USDT Pool',
    wrapHighlight: 'BNB + ETH · 268 swaps · 68% win rate',
    timeAgo: '11m ago',
  },
  {
    id: 'c3',
    handle: 'gingerdao.eth',
    walletShort: '0x89E4…2cF0',
    avatar: '/src/assets/images/pfp_collector_3_1796170875036.jpg',
    dropName: 'Santa Claus',
    prizeUsdt: '$50K USDT Pool',
    wrapHighlight: 'ETH + Base · Diamond Hands · 11 mo',
    timeAgo: '19m ago',
  },
  {
    id: 'c4',
    handle: 'snowcap.eth',
    walletShort: '0x5bD1…7eA3',
    avatar: '/src/assets/images/pfp_collector_4_1796170876477.jpg',
    dropName: 'Frosty Reindeer',
    prizeUsdt: '$20K USDT Pool',
    wrapHighlight: 'ARB + OP · Comeback Hero · 94 txns',
    timeAgo: '28m ago',
  },
  {
    id: 'c5',
    handle: 'northfox.eth',
    walletShort: '0xC4a8…6f29',
    avatar: '/src/assets/images/pfp_collector_5_1796170877945.jpg',
    dropName: 'Gift Vault',
    prizeUsdt: '$30K USDT Pool',
    wrapHighlight: 'Multi-EVM · 19 DeFi protocols',
    timeAgo: '42m ago',
  },
];

export interface OnboardingSlide {
  id: string;
  chapter: string;
  kicker: string;
  title: string;
  body: string;
  bg: string;
  accent: string;
  image: string;
  imageAlt: string;
  badgeText: string;
  highlights: { label: string; value: string }[];
  bullets: string[];
}

export const ONBOARDING_STORY_SLIDES: OnboardingSlide[] = [
  {
    id: 'chronicle',
    chapter: '01',
    kicker: 'Santa 2026 Wrap · Multi-Chain EVM Year in Review',
    title: 'Your 2026 EVM Story, Unwrapped.',
    body: 'Every swap, mint, bridge, and yield move across Ethereum, BNB Chain, Arbitrum, Base, Optimism, and Polygon in 2026 tells one unified story inside your 0x wallet.',
    bg: '#8C1D2B',
    accent: '#F5C352',
    image: '/src/assets/images/story_eth_chronicle.jpg',
    imageAlt: 'Crimson and gold holiday sleigh carrying a luminous crystal over a snowy village',
    badgeText: 'All Major EVM Chains · Jan 1 – Dec 31, 2026',
    highlights: [
      { label: 'Networks', value: 'ETH · BNB · ARB +' },
      { label: 'Total Giveaway', value: '$100,000 USDT' },
      { label: 'Wallets Wrapped', value: '3,000+' },
    ],
    bullets: [
      'Unified 12-month timeline across Ethereum, BNB Chain, Arbitrum, Base & more.',
      'Custom holiday collector persona unlocked from your combined EVM activity.',
      'Zero forms to fill — any active 0x EVM wallet history counts.',
    ],
  },
  {
    id: 'in-out',
    chapter: '02',
    kicker: 'Performance Journey · In & Out, Wins & Losses',
    title: 'See Every Win, Loss & Flow Across EVM.',
    body: 'Step through your personal 2026 multi-chain journey card by card: combined inflows versus outflows, your sharpest winning trade, your toughest drawdown, and your top chain of the year.',
    bg: '#185039',
    accent: '#9AE6B4',
    image: '/src/assets/images/story_win_loss_journey.jpg',
    imageAlt: 'Festive snow-globe trading observatory with emerald rising bars and crimson ribbons on golden holiday scales',
    badgeText: 'Inflows · Outflows · Cross-Chain Wins & Losses',
    highlights: [
      { label: 'Flow Breakdown', value: 'Total In vs Out' },
      { label: 'P&L Moments', value: 'Best Win & Loss' },
      { label: 'Coverage', value: '6+ EVM Chains' },
    ],
    bullets: [
      'Clear combined inflows vs outflows across Ethereum, L2s, and BNB Chain.',
      'Spotlight on your highest-conviction winning trade and boldest lesson.',
      'No Ethereum mainnet history? Activity on Arbitrum, BNB, or Base still qualifies.',
    ],
  },
  {
    id: 'usdt-pool',
    chapter: '03',
    kicker: 'Holiday Rewards · $100,000 USDT Pool',
    title: 'Eligible EVM Wallets Share $100,000 in USDT.',
    body: 'To celebrate the 2026 EVM community, $100,000 in USDT and 175 physical vinyl gift boxes are reserved for eligible 0x wallets across three festive reward tiers.',
    bg: '#193658',
    accent: '#F5C352',
    image: '/src/assets/images/story_usdt_pool.jpg',
    imageAlt: 'Stacked glossy holiday gift boxes in crimson, pine green, and cream overflowing with emerald and gold coins',
    badgeText: 'Multi-Chain USDT · 185 Eligible Winners',
    highlights: [
      { label: 'Santa Claus Tier', value: '$50,000 USDT' },
      { label: 'Gift Vault Tier', value: '$30,000 USDT' },
      { label: 'Frosty Reindeer', value: '$20,000 USDT' },
    ],
    bullets: [
      'Santa Claus ($50K): 25 winners receiving $2,000 USDT + Golden Box.',
      'Gift Vault ($30K): 60 winners receiving $500 USDT + Holiday Crate.',
      'Frosty Reindeer ($20K): 100 winners receiving $200 USDT + Sleigh Box.',
    ],
  },
  {
    id: 'unwrap-ready',
    chapter: '04',
    kicker: 'Final Step · Connect Any EVM Wallet',
    title: 'Ready to Discover Your 2026 Wrap?',
    body: 'Head onto the Santa 2026 Wrap stage to explore all three holiday prize tiers and connect your EVM wallet to view your cross-chain 2026 journey and $100K USDT eligibility.',
    bg: '#6E1725',
    accent: '#F5C352',
    image: '/src/assets/images/story_unwrap_ready.jpg',
    imageAlt: 'Glossy vinyl Santa figurine holding a glowing frosted crystal ornament beside luxury Christmas gift boxes',
    badgeText: 'Christmas Distribution · Dec 25, 2026',
    highlights: [
      { label: 'Prize Currency', value: 'USDT (EVM)' },
      { label: 'Total Pool', value: '$100,000 USDT' },
      { label: 'Gift Boxes', value: '175 Physical Sets' },
    ],
    bullets: [
      'Works with any 0x EVM wallet across Ethereum, BNB Chain, Arbitrum & Base.',
      'Replay this 2026 Wrap story anytime from the navigation bar.',
      'Connect your EVM wallet on the homepage to unwrap your year.',
    ],
  },
];

export interface SponsorPartner {
  id: string;
  name: string;
  logo: string;
  bgClass: string;
  paddingClass: string;
}

export const SPONSORS: SponsorPartner[] = [
  {
    id: 'ethereum',
    name: 'Ethereum',
    logo: '/src/assets/images/sponsors/ethereum.png',
    bgClass: 'bg-[#627EEA]/20',
    paddingClass: 'p-0',
  },
  {
    id: 'bnb-chain',
    name: 'BNB Chain',
    logo: '/src/assets/images/sponsors/bnb-chain.png',
    bgClass: 'bg-black',
    paddingClass: 'p-0.5',
  },
  {
    id: 'metamask',
    name: 'MetaMask',
    logo: '/src/assets/images/sponsors/metamask.png',
    bgClass: 'bg-black',
    paddingClass: 'p-0.5',
  },
  {
    id: 'arbitrum',
    name: 'Arbitrum',
    logo: '/src/assets/images/sponsors/arbitrum.png',
    bgClass: 'bg-[#1B2B44]',
    paddingClass: 'p-0.5',
  },
  {
    id: 'robinhood',
    name: 'Robinhood',
    logo: '/src/assets/images/sponsors/robinhood.png',
    bgClass: 'bg-[#CCFF00]',
    paddingClass: 'p-0',
  },
  {
    id: 'coinmarketcap',
    name: 'CoinMarketCap',
    logo: '/src/assets/images/sponsors/coinmarketcap.png',
    bgClass: 'bg-[#1755F7]',
    paddingClass: 'p-0',
  },
  {
    id: 'blockchain-com',
    name: 'Blockchain.com',
    logo: '/src/assets/images/sponsors/blockchain-com.png',
    bgClass: 'bg-white',
    paddingClass: 'p-1',
  },
];

export const HERO_DESCRIPTION =
  'Connect any EVM wallet to unwrap your 2026 journey across Ethereum, BNB Chain, Arbitrum & more — inflows, outflows, wins, and losses. Eligible wallets share $100,000 in USDT.';

export const DRAW_SCHEDULE = {
  drawDateLabel: 'December 25, 2026 · 18:00 UTC',
  totalWinners: 185,
  totalPhysicalGiftBoxes: 175,
  totalPoolUsdt: 100000,
  sponsorName: 'Santa 2026 Wrap',
  network: 'Multi-Chain EVM (ETH · BNB · ARB · Base)',
};

export const RECENT_DRAW_ANNOUNCEMENTS = [
  {
    wave: 'Wave 01 · Frosty Reindeer Comeback Drop',
    date: 'Dec 12, 2026',
    status: 'Scheduled',
    prizes: '100 Eligible EVM Wallets ($200 USDT each) + 100 Sleigh Boxes',
    poolUsdt: '$20,000 USDT',
  },
  {
    wave: 'Wave 02 · Gift Vault Active Trader Drop',
    date: 'Dec 19, 2026',
    status: 'Scheduled',
    prizes: '60 Eligible EVM Wallets ($500 USDT each) + 50 Holiday Crates',
    poolUsdt: '$30,000 USDT',
  },
  {
    wave: 'Wave 03 · Santa Claus Christmas Finale',
    date: 'Dec 25, 2026',
    status: 'Grand Draw',
    prizes: '25 Top EVM Wallets ($2,000 USDT each) + 25 Golden Gift Boxes',
    poolUsdt: '$50,000 USDT',
  },
];
