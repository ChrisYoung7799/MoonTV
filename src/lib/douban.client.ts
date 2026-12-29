import { DoubanItem, DoubanResult } from './types';

interface DoubanCategoriesParams {
  kind: 'tv' | 'movie';
  category: string;
  type: string;
  sort?: 'recommend' | 'time' | 'rank';
  pageLimit?: number;
  pageStart?: number;
}

interface DoubanCategoryApiResponse {
  total: number;
  items: Array<{
    id: string;
    title: string;
    card_subtitle?: string;
    episodes_info?: string;
    pic?: {
      large?: string;
      normal?: string;
    };
    rating?: {
      value?: number;
    };
  }>;
}

async function fetchWithTimeout(
  url: string,
  options: RequestInit = {}
): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 10000);

  const proxyUrl = getDoubanProxyUrl();
  const finalUrl = proxyUrl ? `${proxyUrl}${encodeURIComponent(url)}` : url;

  const fetchOptions: RequestInit = {
    ...options,
    signal: controller.signal,
    headers: {
      'User-Agent':
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
      Referer: 'https://movie.douban.com/',
      Accept: 'application/json, text/plain, */*',
      ...options.headers,
    },
  };

  try {
    const response = await fetch(finalUrl, fetchOptions);
    clearTimeout(timeoutId);
    return response;
  } catch (error) {
    clearTimeout(timeoutId);
    throw error;
  }
}

export function getDoubanProxyUrl(): string | null {
  if (typeof window === 'undefined') return null;

  const doubanProxyUrl = localStorage.getItem('doubanProxyUrl');
  return doubanProxyUrl && doubanProxyUrl.trim() ? doubanProxyUrl.trim() : null;
}

export function shouldUseDoubanClient(): boolean {
  return getDoubanProxyUrl() !== null;
}

export async function fetchDoubanCategories(
  params: DoubanCategoriesParams
): Promise<DoubanResult> {
  const { kind, category, type, pageLimit = 24, pageStart = 0 } = params;

  if (!['tv', 'movie'].includes(kind)) {
    throw new Error('kind 參數必須是 tv 或 movie');
  }

  if (!category || !type) {
    throw new Error('category 和 type 參數不能為空');
  }

  const target = `https://m.douban.com/rexxar/api/v2/subject/recent_hot/${kind}?start=${pageStart}&limit=${pageLimit}&category=${encodeURIComponent(
    category
  )}&type=${encodeURIComponent(type)}`;

  try {
    const response = await fetchWithTimeout(target);

    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }

    const doubanData: DoubanCategoryApiResponse = await response.json();

    const list: DoubanItem[] = (doubanData.items || []).map((item) => {
      const subtitle = item.card_subtitle || '';
      const parts = subtitle
        .split('/')
        .map((p) => p.trim())
        .filter(Boolean);
      return {
        id: item.id,
        title: item.title,
        poster: item.pic?.normal || item.pic?.large || '',
        rate: item.rating?.value ? item.rating.value.toFixed(1) : '',
        year: subtitle.match(/(\d{4})/)?.[1] || '',
        region: parts.length > 1 ? parts[1] : '',
        subtitle,
        episodes_info: item.episodes_info || '',
      };
    });

    return {
      code: 200,
      message: '取得成功',
      list,
    };
  } catch (error) {
    throw new Error(`取得片庫資料失敗: ${(error as Error).message}`);
  }
}

export async function getDoubanCategories(
  params: DoubanCategoriesParams
): Promise<DoubanResult> {
  if (
    shouldUseDoubanClient() &&
    !params.type.startsWith('anime_') &&
    params.type !== 'tv_tw'
  ) {
    return fetchDoubanCategories(params);
  } else {
    const {
      kind,
      category,
      type,
      sort = 'recommend',
      pageLimit = 24,
      pageStart = 0,
    } = params;
    const response = await fetch(
      `/api/douban/categories?kind=${kind}&category=${encodeURIComponent(
        category
      )}&type=${encodeURIComponent(
        type
      )}&sort=${sort}&limit=${pageLimit}&start=${pageStart}`
    );

    if (!response.ok) {
      throw new Error('取得片庫分類資料失敗');
    }

    return response.json();
  }
}
