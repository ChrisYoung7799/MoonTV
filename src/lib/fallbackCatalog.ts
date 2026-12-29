import { DoubanItem } from './types';

interface FallbackCatalogEntry extends DoubanItem {
  channel: 'anime' | 'tv' | 'movie' | 'show';
  regionKey: string;
  categoryTags: string[];
}

function makePosterDataUri(
  title: string,
  subtitle: string,
  year: string,
  accentA: string,
  accentB: string
): string {
  const safeTitle = title.replace(/[<>&"']/g, '');
  const safeSub = subtitle.replace(/[<>&"']/g, '');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="600" viewBox="0 0 400 600">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${accentA}"/>
      <stop offset="55%" stop-color="#111520"/>
      <stop offset="100%" stop-color="${accentB}"/>
    </linearGradient>
    <radialGradient id="glow" cx="72%" cy="24%" r="55%">
      <stop offset="0%" stop-color="${accentA}" stop-opacity="0.45"/>
      <stop offset="100%" stop-color="#0b0d11" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="400" height="600" fill="url(#bg)"/>
  <rect width="400" height="600" fill="url(#glow)"/>
  <circle cx="315" cy="120" r="88" fill="${accentA}" fill-opacity="0.16"/>
  <circle cx="80" cy="430" r="110" fill="${accentB}" fill-opacity="0.18"/>
  <rect x="24" y="24" width="352" height="552" rx="18" fill="none" stroke="rgba(255,255,255,0.14)" stroke-width="1.5"/>
  <text x="36" y="76" fill="rgba(255,255,255,0.68)" font-family="sans-serif" font-size="18" font-weight="600" letter-spacing="3">${year} FEATURE</text>
  <line x1="36" y1="94" x2="112" y2="94" stroke="${accentA}" stroke-width="3" stroke-linecap="round"/>
  <text x="36" y="478" fill="#ffffff" font-family="sans-serif" font-size="30" font-weight="700">${safeTitle}</text>
  <text x="36" y="518" fill="rgba(226,232,240,0.82)" font-family="sans-serif" font-size="16">${safeSub}</text>
  <text x="36" y="552" fill="rgba(255,255,255,0.45)" font-family="sans-serif" font-size="13" letter-spacing="2">MOONTV CINEMA</text>
</svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

const RAW_ENTRIES: Array<
  Omit<FallbackCatalogEntry, 'poster'> & { accentA: string; accentB: string }
> = [
  // 動漫
  {
    id: '35295960',
    title: '葬送的芙莉蓮',
    rate: '9.5',
    year: '2024',
    region: '日本',
    regionKey: 'japan',
    subtitle: '2024 / 日本 / 奇幻 冒險 治癒',
    episodes_info: '全 28 集',
    channel: 'anime',
    categoryTags: ['tv_animation', 'anime_jp'],
    accentA: '#2563eb',
    accentB: '#0f172a',
  },
  {
    id: '36151692',
    title: '藥師少女的獨語',
    rate: '9.2',
    year: '2025',
    region: '日本',
    regionKey: 'japan',
    subtitle: '2025 / 日本 / 懸疑 推理 古裝',
    episodes_info: '更新至第 24 集',
    channel: 'anime',
    categoryTags: ['tv_animation', 'anime_jp'],
    accentA: '#dc2626',
    accentB: '#1c1917',
  },
  {
    id: '36566452',
    title: '膽大黨',
    rate: '8.9',
    year: '2025',
    region: '日本',
    regionKey: 'japan',
    subtitle: '2025 / 日本 / 動作 科幻 喜劇',
    episodes_info: '更新至第 12 集',
    channel: 'anime',
    categoryTags: ['tv_animation', 'anime_jp'],
    accentA: '#ea580c',
    accentB: '#171717',
  },
  {
    id: '35418276',
    title: '迷宮飯',
    rate: '9.1',
    year: '2024',
    region: '日本',
    regionKey: 'japan',
    subtitle: '2024 / 日本 / 奇幻 美食 冒險',
    episodes_info: '全 24 集',
    channel: 'anime',
    categoryTags: ['tv_animation', 'anime_jp'],
    accentA: '#d97706',
    accentB: '#14201c',
  },
  {
    id: '35927475',
    title: '我獨自升級',
    rate: '8.7',
    year: '2025',
    region: '日本',
    regionKey: 'japan',
    subtitle: '2025 / 日本 / 熱血 動作 奇幻',
    episodes_info: '更新至第 13 集',
    channel: 'anime',
    categoryTags: ['tv_animation', 'anime_jp'],
    accentA: '#0284c7',
    accentB: '#090d16',
  },
  {
    id: '36312098',
    title: '坂本日常',
    rate: '8.5',
    year: '2025',
    region: '日本',
    regionKey: 'japan',
    subtitle: '2025 / 日本 / 動作 喜劇 日常',
    episodes_info: '更新至第 11 集',
    channel: 'anime',
    categoryTags: ['tv_animation', 'anime_jp'],
    accentA: '#059669',
    accentB: '#111827',
  },
  {
    id: '35162411',
    title: '凡人修仙傳',
    rate: '9.0',
    year: '2025',
    region: '中國大陸',
    regionKey: 'domestic',
    subtitle: '2025 / 國產 / 奇幻 仙俠 動作',
    episodes_info: '更新至第 136 集',
    channel: 'anime',
    categoryTags: ['tv_animation', 'anime_cn'],
    accentA: '#0d9488',
    accentB: '#0f172a',
  },
  {
    id: '35681733',
    title: '奧術：英雄聯盟',
    rate: '9.3',
    year: '2024',
    region: '歐美',
    regionKey: 'western',
    subtitle: '2024 / 歐美 / 科幻 動作 劇情',
    episodes_info: '全 18 集',
    channel: 'anime',
    categoryTags: ['tv_animation', 'anime_us'],
    accentA: '#be123c',
    accentB: '#0c1220',
  },
  {
    id: '36442019',
    title: '排球少年!! 垃圾場的決戰',
    rate: '9.0',
    year: '2024',
    region: '日本',
    regionKey: 'movie',
    subtitle: '2024 / 日本 / 運動 動畫電影 熱血',
    episodes_info: 'HD 1080P',
    channel: 'anime',
    categoryTags: ['tv_animation', 'anime_movie'],
    accentA: '#f97316',
    accentB: '#111827',
  },
  {
    id: '36021190',
    title: '怪獸 8 號',
    rate: '8.4',
    year: '2025',
    region: '日本',
    regionKey: 'japan',
    subtitle: '2025 / 日本 / 科幻 動作 怪獸',
    episodes_info: '更新至第 12 集',
    channel: 'anime',
    categoryTags: ['tv_animation', 'anime_jp'],
    accentA: '#0891b2',
    accentB: '#0f172a',
  },
  {
    id: '35789123',
    title: 'SPY×FAMILY 間諜家家酒',
    rate: '8.9',
    year: '2024',
    region: '日本',
    regionKey: 'japan',
    subtitle: '2024 / 日本 / 喜劇 家庭 動作',
    episodes_info: '全 37 集',
    channel: 'anime',
    categoryTags: ['tv_animation', 'anime_jp'],
    accentA: '#e11d48',
    accentB: '#1c1917',
  },
  {
    id: '36221004',
    title: '咒術迴戰 懷玉・玉折',
    rate: '8.8',
    year: '2023',
    region: '日本',
    regionKey: 'japan',
    subtitle: '2023 / 日本 / 奇幻 動作 懸疑',
    episodes_info: '全 23 集',
    channel: 'anime',
    categoryTags: ['tv_animation', 'anime_jp'],
    accentA: '#1d4ed8',
    accentB: '#111827',
  },

  // 戲劇
  {
    id: '36289101',
    title: '苦盡柑來遇見你',
    rate: '9.4',
    year: '2025',
    region: '韓國',
    regionKey: 'tv_korean',
    subtitle: '2025 / 韓國 / 劇情 愛情 年代',
    episodes_info: '全 16 集',
    channel: 'tv',
    categoryTags: ['tv', 'tv_korean'],
    accentA: '#e11d48',
    accentB: '#18181b',
  },
  {
    id: '36182041',
    title: '外傷重症中心',
    rate: '8.8',
    year: '2025',
    region: '韓國',
    regionKey: 'tv_korean',
    subtitle: '2025 / 韓國 / 醫療 劇情 職人',
    episodes_info: '全 8 集',
    channel: 'tv',
    categoryTags: ['tv', 'tv_korean'],
    accentA: '#0284c7',
    accentB: '#0f172a',
  },
  {
    id: '35512980',
    title: '幕府將軍',
    rate: '9.1',
    year: '2024',
    region: '歐美',
    regionKey: 'tv_american',
    subtitle: '2024 / 美國 / 歷史 戰爭 劇情',
    episodes_info: '全 10 集',
    channel: 'tv',
    categoryTags: ['tv', 'tv_american'],
    accentA: '#b45309',
    accentB: '#18181b',
  },
  {
    id: '36391122',
    title: '人生切割術 第二季',
    rate: '9.0',
    year: '2025',
    region: '歐美',
    regionKey: 'tv_american',
    subtitle: '2025 / 美國 / 科幻 懸疑 職場',
    episodes_info: '全 10 集',
    channel: 'tv',
    categoryTags: ['tv', 'tv_american'],
    accentA: '#0d9488',
    accentB: '#0b1120',
  },
  {
    id: '36401887',
    title: '重啟人生',
    rate: '9.4',
    year: '2023',
    region: '日本',
    regionKey: 'tv_japanese',
    subtitle: '2023 / 日本 / 喜劇 奇幻 劇情',
    episodes_info: '全 10 集',
    channel: 'tv',
    categoryTags: ['tv', 'tv_japanese'],
    accentA: '#059669',
    accentB: '#111827',
  },
  {
    id: '36512004',
    title: '東京大飯店 特別篇',
    rate: '8.7',
    year: '2025',
    region: '日本',
    regionKey: 'tv_japanese',
    subtitle: '2025 / 日本 / 美食 職人 劇情',
    episodes_info: '全 1 集',
    channel: 'tv',
    categoryTags: ['tv', 'tv_japanese'],
    accentA: '#d97706',
    accentB: '#1c1917',
  },
  {
    id: '36481022',
    title: '影后',
    rate: '8.6',
    year: '2024',
    region: '台灣',
    regionKey: 'tv_tw',
    subtitle: '2024 / 台灣 / 劇情 演藝圈 女性',
    episodes_info: '全 12 集',
    channel: 'tv',
    categoryTags: ['tv', 'tv_tw', 'tv_domestic'],
    accentA: '#be123c',
    accentB: '#18181b',
  },
  {
    id: '35812902',
    title: '慶餘年 第二季',
    rate: '8.2',
    year: '2024',
    region: '中國大陸',
    regionKey: 'tv_domestic',
    subtitle: '2024 / 陸劇 / 古裝 權謀 喜劇',
    episodes_info: '全 36 集',
    channel: 'tv',
    categoryTags: ['tv', 'tv_domestic'],
    accentA: '#b91c1c',
    accentB: '#171717',
  },
  {
    id: '35489011',
    title: '地球脈動 第三季',
    rate: '9.6',
    year: '2024',
    region: '英國',
    regionKey: 'tv_documentary',
    subtitle: '2024 / 英國 / 紀錄片 自然 生態',
    episodes_info: '全 8 集',
    channel: 'tv',
    categoryTags: ['tv', 'tv_documentary'],
    accentA: '#15803d',
    accentB: '#0f172a',
  },

  // 電影
  {
    id: '35267208',
    title: '沙丘：第二部',
    rate: '8.6',
    year: '2024',
    region: '歐美',
    regionKey: '欧美',
    subtitle: '2024 / 美國 / 科幻 動作 史詩',
    episodes_info: '4K HDR',
    channel: 'movie',
    categoryTags: ['全部', '欧美'],
    accentA: '#c2410c',
    accentB: '#1c1917',
  },
  {
    id: '36198220',
    title: '周處除三害',
    rate: '8.4',
    year: '2024',
    region: '華語',
    regionKey: '华语',
    subtitle: '2024 / 台灣 / 動作 犯罪 懸疑',
    episodes_info: 'HD 1080P',
    channel: 'movie',
    categoryTags: ['全部', '华语'],
    accentA: '#b91c1c',
    accentB: '#18181b',
  },
  {
    id: '35901234',
    title: '破墓',
    rate: '7.9',
    year: '2024',
    region: '韓國',
    regionKey: '韩国',
    subtitle: '2024 / 韓國 / 懸疑 驚悚 民俗',
    episodes_info: 'HD 1080P',
    channel: 'movie',
    categoryTags: ['全部', '韩国'],
    accentA: '#475569',
    accentB: '#090d16',
  },
  {
    id: '35887120',
    title: '蒼鷺與少年',
    rate: '8.2',
    year: '2023',
    region: '日本',
    regionKey: '日本',
    subtitle: '2023 / 日本 / 動畫 奇幻 冒險',
    episodes_info: 'HD 1080P',
    channel: 'movie',
    categoryTags: ['全部', '日本'],
    accentA: '#0369a1',
    accentB: '#0f172a',
  },
  {
    id: '36410922',
    title: '荒野機器人',
    rate: '8.8',
    year: '2024',
    region: '歐美',
    regionKey: '欧美',
    subtitle: '2024 / 美國 / 動畫 科幻 感人',
    episodes_info: '4K',
    channel: 'movie',
    categoryTags: ['全部', '欧美'],
    accentA: '#0f766e',
    accentB: '#0f172a',
  },
  {
    id: '36320118',
    title: '九龍城寨之圍城',
    rate: '8.1',
    year: '2024',
    region: '華語',
    regionKey: '华语',
    subtitle: '2024 / 香港 / 動作 犯罪 武打',
    episodes_info: 'HD 1080P',
    channel: 'movie',
    categoryTags: ['全部', '华语'],
    accentA: '#d97706',
    accentB: '#18181b',
  },

  // 綜藝
  {
    id: '36500112',
    title: '黑白大廚：料理階級大戰',
    rate: '9.1',
    year: '2024',
    region: '韓國',
    regionKey: 'show_foreign',
    subtitle: '2024 / 韓國 / 料理 競技 實境秀',
    episodes_info: '全 12 期',
    channel: 'show',
    categoryTags: ['show', 'show_foreign'],
    accentA: '#dc2626',
    accentB: '#111827',
  },
  {
    id: '36421903',
    title: '魔鬼的計謀 第二季',
    rate: '8.9',
    year: '2025',
    region: '韓國',
    regionKey: 'show_foreign',
    subtitle: '2025 / 韓國 / 燒腦 推理 生存戰',
    episodes_info: '更新至第 12 期',
    channel: 'show',
    categoryTags: ['show', 'show_foreign'],
    accentA: '#0284c7',
    accentB: '#0b0d11',
  },
  {
    id: '36310984',
    title: 'Biong Biong 地球娛樂室',
    rate: '9.3',
    year: '2024',
    region: '韓國',
    regionKey: 'show_foreign',
    subtitle: '2024 / 韓國 / 搞笑 旅行 實境秀',
    episodes_info: '全 12 期',
    channel: 'show',
    categoryTags: ['show', 'show_foreign'],
    accentA: '#ea580c',
    accentB: '#18181b',
  },
  {
    id: '36201944',
    title: '歌手 2025',
    rate: '8.0',
    year: '2025',
    region: '華語',
    regionKey: 'show_domestic',
    subtitle: '2025 / 華語 / 音樂 競演 現場',
    episodes_info: '更新至第 10 期',
    channel: 'show',
    categoryTags: ['show', 'show_domestic'],
    accentA: '#be123c',
    accentB: '#111827',
  },
];

export const FALLBACK_CATALOG: FallbackCatalogEntry[] = RAW_ENTRIES.map(
  ({ accentA, accentB, ...rest }) => ({
    ...rest,
    poster: makePosterDataUri(
      rest.title,
      rest.subtitle || rest.region || '',
      rest.year || '2025',
      accentA,
      accentB
    ),
  })
);

export function getFallbackCatalog(params: {
  channel: 'anime' | 'tv' | 'movie' | 'show';
  subType?: string;
  sort?: string;
}): DoubanItem[] {
  const { channel, subType, sort } = params;
  let items = FALLBACK_CATALOG.filter((item) => item.channel === channel);

  if (
    subType &&
    !['all', '全部', 'tv', 'show', 'tv_animation'].includes(subType)
  ) {
    const filtered = items.filter(
      (item) =>
        item.regionKey === subType || item.categoryTags.includes(subType)
    );
    if (filtered.length > 0) {
      items = filtered;
    }
  }

  if (sort === 'time') {
    items = [...items].sort(
      (a, b) => Number(b.year || 0) - Number(a.year || 0)
    );
  } else if (sort === 'rank') {
    items = [...items].sort(
      (a, b) => parseFloat(b.rate || '0') - parseFloat(a.rate || '0')
    );
  }

  return items.map(
    ({ channel: _c, regionKey: _r, categoryTags: _t, ...item }) => item
  );
}
