import { NextResponse } from 'next/server';

import { getCacheTime } from '@/lib/config';
import { getFallbackCatalog } from '@/lib/fallbackCatalog';
import { DoubanItem, DoubanResult } from '@/lib/types';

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

interface DoubanSearchSubjectResponse {
  subjects: Array<{
    id: string;
    title: string;
    cover: string;
    rate: string;
    episodes_info?: string;
  }>;
}

async function fetchJsonWithTimeout<T>(url: string): Promise<T> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 8000);

  const fetchOptions = {
    signal: controller.signal,
    headers: {
      'User-Agent':
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
      Referer: 'https://movie.douban.com/',
      Accept: 'application/json, text/plain, */*',
      Origin: 'https://movie.douban.com',
    },
  };

  try {
    const response = await fetch(url, fetchOptions);
    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }

    return (await response.json()) as T;
  } catch (error) {
    clearTimeout(timeoutId);
    throw error;
  }
}

function parseSubtitleMeta(subtitle?: string) {
  if (!subtitle) return { year: '', region: '' };
  const year = subtitle.match(/(\d{4})/)?.[1] || '';
  const parts = subtitle
    .split('/')
    .map((p) => p.trim())
    .filter(Boolean);
  const region = parts.length > 1 ? parts[1] : '';
  return { year, region };
}

export const runtime = 'edge';

// 將擴充的動漫／港台劇等次分類對應至豆瓣 tag
const TAG_SEARCH_MAP: Record<string, { type: 'tv' | 'movie'; tag: string }> = {
  anime_jp: { type: 'tv', tag: '日本动画' },
  anime_cn: { type: 'tv', tag: '国产动画' },
  anime_us: { type: 'tv', tag: '欧美动画' },
  anime_movie: { type: 'movie', tag: '动画' },
  tv_tw: { type: 'tv', tag: '港剧' },
};

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  const kind = searchParams.get('kind') || 'movie';
  const category = searchParams.get('category') || '热门';
  const type = searchParams.get('type') || '全部';
  const sort = searchParams.get('sort') || 'recommend';
  const pageLimit = parseInt(searchParams.get('limit') || '24', 10);
  const pageStart = parseInt(searchParams.get('start') || '0', 10);

  if (!['tv', 'movie'].includes(kind)) {
    return NextResponse.json(
      { error: 'kind 參數必須是 tv 或 movie' },
      { status: 400 }
    );
  }

  if (pageLimit < 1 || pageLimit > 100 || pageStart < 0) {
    return NextResponse.json({ error: '分頁參數無效' }, { status: 400 });
  }

  const cacheTime = await getCacheTime();

  try {
    let list: DoubanItem[] = [];

    // 若屬於擴充次分類（例如日本動畫、動畫電影、港台劇），使用 search_subjects API
    if (TAG_SEARCH_MAP[type]) {
      const mapped = TAG_SEARCH_MAP[type];
      const doubanSort = ['recommend', 'time', 'rank'].includes(sort)
        ? sort
        : 'recommend';
      const target = `https://movie.douban.com/j/search_subjects?type=${
        mapped.type
      }&tag=${encodeURIComponent(
        mapped.tag
      )}&sort=${doubanSort}&page_limit=${pageLimit}&page_start=${pageStart}`;
      const data = await fetchJsonWithTimeout<DoubanSearchSubjectResponse>(
        target
      );

      list = (data.subjects || []).map((item) => ({
        id: item.id,
        title: item.title,
        poster: item.cover,
        rate: item.rate || '',
        year: '',
        episodes_info: item.episodes_info || '',
      }));
    } else {
      const target = `https://m.douban.com/rexxar/api/v2/subject/recent_hot/${kind}?start=${pageStart}&limit=${pageLimit}&category=${encodeURIComponent(
        category
      )}&type=${encodeURIComponent(type)}`;
      const doubanData = await fetchJsonWithTimeout<DoubanCategoryApiResponse>(
        target
      );

      list = (doubanData.items || []).map((item) => {
        const meta = parseSubtitleMeta(item.card_subtitle);
        return {
          id: item.id,
          title: item.title,
          poster: item.pic?.normal || item.pic?.large || '',
          rate: item.rating?.value ? item.rating.value.toFixed(1) : '',
          year: meta.year,
          region: meta.region,
          subtitle: item.card_subtitle || '',
          episodes_info: item.episodes_info || '',
        };
      });
    }

    const response: DoubanResult = {
      code: 200,
      message: '取得成功',
      list,
    };

    return NextResponse.json(response, {
      headers: {
        'Cache-Control': `public, max-age=${cacheTime}`,
      },
    });
  } catch (error) {
    // 若上游豆瓣 API 暫時無法連線，僅在第一頁回傳內建精選片庫以維持可瀏覽體驗
    const channel: 'anime' | 'tv' | 'movie' | 'show' =
      type.startsWith('anime') || type === 'tv_animation'
        ? 'anime'
        : category === 'show' || type.startsWith('show')
        ? 'show'
        : kind === 'movie'
        ? 'movie'
        : 'tv';

    const fallbackList =
      pageStart === 0
        ? getFallbackCatalog({ channel, subType: type, sort })
        : [];

    const fallbackResponse: DoubanResult = {
      code: 200,
      message: '已啟用精選離線片庫',
      list: fallbackList,
      isFallback: true,
    };

    return NextResponse.json(fallbackResponse, {
      headers: {
        'Cache-Control': 'public, max-age=120',
      },
    });
  }
}
