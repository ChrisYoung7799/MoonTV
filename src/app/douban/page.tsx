/* eslint-disable no-console,react-hooks/exhaustive-deps */

'use client';

import { ArrowUp, Film, Sparkles, Tv, Tv2 } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import { getDoubanCategories } from '@/lib/douban.client';
import { DoubanItem } from '@/lib/types';

import CatalogFilterBar, {
  CatalogChannel,
  CatalogSort,
  CHANNEL_OPTIONS,
  SUBTYPE_OPTIONS_BY_CHANNEL,
} from '@/components/CatalogFilterBar';
import DoubanCardSkeleton from '@/components/DoubanCardSkeleton';
import PageLayout from '@/components/PageLayout';
import VideoCard from '@/components/VideoCard';

const PAGE_LIMIT = 24;

function normalizeChannel(raw: string | null): CatalogChannel {
  if (raw === 'anime' || raw === 'tv' || raw === 'movie' || raw === 'show') {
    return raw;
  }
  return 'anime';
}

function getDefaultSubType(channel: CatalogChannel): string {
  return SUBTYPE_OPTIONS_BY_CHANNEL[channel][0].value;
}

function DoubanPageClient() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const channel = normalizeChannel(searchParams.get('type'));
  const urlSubType = searchParams.get('sub');
  const urlCategory = searchParams.get('cat');
  const urlYear = searchParams.get('year') || 'all';
  const urlSort = (searchParams.get('sort') as CatalogSort) || 'recommend';

  const validSubTypes = useMemo(
    () => SUBTYPE_OPTIONS_BY_CHANNEL[channel].map((o) => o.value),
    [channel]
  );

  const subType =
    urlSubType && validSubTypes.includes(urlSubType)
      ? urlSubType
      : getDefaultSubType(channel);
  const movieCategory = urlCategory || '热门';
  const yearFilter = urlYear;
  const sortOrder: CatalogSort = ['recommend', 'time', 'rank'].includes(urlSort)
    ? urlSort
    : 'recommend';

  const [items, setItems] = useState<DoubanItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [keyword, setKeyword] = useState('');
  const [showScrollTop, setShowScrollTop] = useState(false);

  const loadingRef = useRef<HTMLDivElement>(null);
  const observerRef = useRef<IntersectionObserver | null>(null);

  // 更新 URL 查詢參數以支援分享、書籤與瀏覽器上一頁
  const updateQuery = useCallback(
    (patch: {
      type?: CatalogChannel;
      sub?: string;
      cat?: string;
      year?: string;
      sort?: CatalogSort;
    }) => {
      const nextChannel = patch.type ?? channel;
      const params = new URLSearchParams();
      params.set('type', nextChannel);

      const nextSub =
        patch.type && patch.type !== channel
          ? patch.sub ?? getDefaultSubType(nextChannel)
          : patch.sub ?? subType;
      if (nextSub && nextSub !== getDefaultSubType(nextChannel)) {
        params.set('sub', nextSub);
      }

      if (nextChannel === 'movie') {
        const nextCat = patch.cat ?? movieCategory;
        if (nextCat && nextCat !== '热门') {
          params.set('cat', nextCat);
        }
      }

      const nextYear = patch.year ?? yearFilter;
      if (nextYear && nextYear !== 'all') {
        params.set('year', nextYear);
      }

      const nextSort = patch.sort ?? sortOrder;
      if (nextSort && nextSort !== 'recommend') {
        params.set('sort', nextSort);
      }

      router.replace(`/douban?${params.toString()}`, { scroll: false });
    },
    [channel, subType, movieCategory, yearFilter, sortOrder, router]
  );

  const getRequestParams = useCallback(
    (pageStart: number) => {
      if (channel === 'movie') {
        const effectiveCategory =
          sortOrder === 'time'
            ? '最新'
            : sortOrder === 'rank'
            ? '豆瓣高分'
            : movieCategory;
        return {
          kind: 'movie' as const,
          category: effectiveCategory,
          type: subType,
          sort: sortOrder,
          pageLimit: PAGE_LIMIT,
          pageStart,
        };
      }

      if (channel === 'show') {
        return {
          kind: 'tv' as const,
          category: 'show',
          type: subType,
          sort: sortOrder,
          pageLimit: PAGE_LIMIT,
          pageStart,
        };
      }

      // anime 與 tv 皆對應 kind='tv'（anime_movie 會於 API 層自動切換為 movie tag）
      return {
        kind: 'tv' as const,
        category: 'tv',
        type: subType,
        sort: sortOrder,
        pageLimit: PAGE_LIMIT,
        pageStart,
      };
    },
    [channel, movieCategory, subType, sortOrder]
  );

  // 初始載入（當頻道 / 分類 / 排序變更時重新抓取）
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setItems([]);
    setCurrentPage(0);
    setHasMore(true);
    setIsLoadingMore(false);

    const timer = setTimeout(async () => {
      try {
        const data = await getDoubanCategories(getRequestParams(0));
        if (cancelled) return;
        if (data.code === 200) {
          setItems(data.list);
          setHasMore(!data.isFallback && data.list.length >= PAGE_LIMIT);
        }
      } catch (err) {
        console.error('載入片庫資料失敗:', err);
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }, 80);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [channel, movieCategory, subType, sortOrder, getRequestParams]);

  // 載入更多分頁
  useEffect(() => {
    if (currentPage === 0) return;
    let cancelled = false;

    const fetchMore = async () => {
      try {
        setIsLoadingMore(true);
        const data = await getDoubanCategories(
          getRequestParams(currentPage * PAGE_LIMIT)
        );
        if (cancelled) return;
        if (data.code === 200) {
          setItems((prev) => {
            const existingIds = new Set(prev.map((x) => `${x.id}-${x.title}`));
            const uniqueNew = data.list.filter(
              (x) => !existingIds.has(`${x.id}-${x.title}`)
            );
            return [...prev, ...uniqueNew];
          });
          setHasMore(!data.isFallback && data.list.length >= PAGE_LIMIT);
        }
      } catch (err) {
        console.error('載入更多失敗:', err);
      } finally {
        if (!cancelled) setIsLoadingMore(false);
      }
    };

    fetchMore();

    return () => {
      cancelled = true;
    };
  }, [currentPage, getRequestParams]);

  // 無限捲動偵測
  useEffect(() => {
    if (!hasMore || isLoadingMore || loading || !loadingRef.current) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !isLoadingMore) {
          setCurrentPage((prev) => prev + 1);
        }
      },
      { rootMargin: '200px 0px', threshold: 0.05 }
    );

    observer.observe(loadingRef.current);
    observerRef.current = observer;

    return () => {
      observerRef.current?.disconnect();
    };
  }, [hasMore, isLoadingMore, loading]);

  // 回到頂部按鈕顯示偵測
  useEffect(() => {
    const onScroll = () => setShowScrollTop(window.scrollY > 480);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // 套用年份、關鍵字篩選與排序
  const displayedItems = useMemo(() => {
    let result = [...items];

    if (yearFilter !== 'all') {
      result = result.filter((item) => {
        if (!item.year) return false;
        if (yearFilter === 'older') {
          return parseInt(item.year, 10) <= 2020;
        }
        return item.year === yearFilter;
      });
    }

    const q = keyword.trim().toLowerCase();
    if (q) {
      result = result.filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          (item.subtitle || '').toLowerCase().includes(q)
      );
    }

    if (sortOrder === 'rank') {
      result.sort(
        (a, b) => parseFloat(b.rate || '0') - parseFloat(a.rate || '0')
      );
    } else if (sortOrder === 'time') {
      result.sort(
        (a, b) => parseInt(b.year || '0', 10) - parseInt(a.year || '0', 10)
      );
    }

    return result;
  }, [items, yearFilter, keyword, sortOrder]);

  const channelMeta =
    CHANNEL_OPTIONS.find((c) => c.value === channel) || CHANNEL_OPTIONS[0];

  const ChannelIcon =
    channel === 'anime'
      ? Sparkles
      : channel === 'movie'
      ? Film
      : channel === 'show'
      ? Tv2
      : Tv;

  const skeletonCount = 18;

  return (
    <PageLayout activePath={`/douban?type=${channel}`}>
      <div className='px-3 py-5 sm:px-6 lg:px-8 sm:py-7'>
        {/* 頁面標題列 */}
        <div className='mb-5 flex flex-wrap items-end justify-between gap-3'>
          <div>
            <div className='flex items-center gap-2.5'>
              <div className='flex h-9 w-9 items-center justify-center rounded-xl bg-rose-500/15 text-rose-500'>
                <ChannelIcon className='h-5 w-5' />
              </div>
              <h1 className='text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white'>
                {channelMeta.label}片庫列表
              </h1>
            </div>
            <p className='mt-1.5 text-xs sm:text-sm text-slate-500 dark:text-slate-400'>
              {channelMeta.description}
            </p>
          </div>
        </div>

        {/* 多維度條件篩選器 */}
        <CatalogFilterBar
          channel={channel}
          movieCategory={movieCategory}
          subType={subType}
          year={yearFilter}
          sort={sortOrder}
          keyword={keyword}
          totalVisible={displayedItems.length}
          loading={loading}
          onChannelChange={(nextChannel) => {
            setKeyword('');
            updateQuery({
              type: nextChannel,
              sub: getDefaultSubType(nextChannel),
              year: 'all',
              sort: 'recommend',
            });
          }}
          onMovieCategoryChange={(cat) => updateQuery({ cat })}
          onSubTypeChange={(sub) => updateQuery({ sub })}
          onYearChange={(year) => updateQuery({ year })}
          onSortChange={(sort) => updateQuery({ sort })}
          onKeywordChange={setKeyword}
          onReset={() => {
            setKeyword('');
            updateQuery({
              sub: getDefaultSubType(channel),
              cat: '热门',
              year: 'all',
              sort: 'recommend',
            });
          }}
        />

        {/* 高密度響應式海報網格（手機 2-3 欄 / 平板 4 欄 / 桌機 5-6 欄） */}
        <div className='mt-6 sm:mt-8'>
          <div className='grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-x-3 gap-y-6 sm:gap-x-4 sm:gap-y-7 lg:gap-x-5 lg:gap-y-8'>
            {loading
              ? Array.from({ length: skeletonCount }).map((_, idx) => (
                  <DoubanCardSkeleton key={idx} />
                ))
              : displayedItems.map((item, index) => (
                  <VideoCard
                    key={`${item.id}-${index}`}
                    from='douban'
                    title={item.title}
                    poster={item.poster}
                    douban_id={item.id}
                    rate={item.rate}
                    year={item.year}
                    region={item.region}
                    subtitle={item.subtitle}
                    episodes_info={item.episodes_info}
                    type={
                      channel === 'movie' || subType === 'anime_movie'
                        ? 'movie'
                        : ''
                    }
                  />
                ))}
          </div>

          {/* 無限捲動與手動載入更多 */}
          {hasMore && !loading && (
            <div
              ref={loadingRef}
              className='mt-10 flex flex-col items-center justify-center gap-3 py-6'
            >
              {isLoadingMore ? (
                <div className='flex items-center gap-2.5 text-sm text-slate-500 dark:text-slate-400'>
                  <div className='h-5 w-5 animate-spin rounded-full border-2 border-rose-500 border-t-transparent' />
                  <span>正在載入更多作品...</span>
                </div>
              ) : (
                <button
                  type='button'
                  onClick={() => setCurrentPage((prev) => prev + 1)}
                  className='rounded-xl border border-slate-200 bg-white px-5 py-2 text-xs font-semibold text-slate-700 hover:border-rose-500/40 hover:text-rose-600 dark:border-white/10 dark:bg-[#13161d] dark:text-slate-200 dark:hover:border-rose-500/40 dark:hover:text-rose-400 transition-colors'
                >
                  載入更多作品
                </button>
              )}
            </div>
          )}

          {/* 已達底部 */}
          {!hasMore && !loading && displayedItems.length > 0 && (
            <div className='mt-10 py-6 text-center text-xs text-slate-500 dark:text-slate-400'>
              已顯示全部篩選結果
            </div>
          )}

          {/* 空狀態 */}
          {!loading && displayedItems.length === 0 && (
            <div className='my-12 rounded-2xl border border-dashed border-slate-300 bg-white/60 px-6 py-14 text-center dark:border-white/10 dark:bg-[#13161d]/60'>
              <p className='text-base font-semibold text-slate-800 dark:text-slate-200'>
                找不到符合條件的作品
              </p>
              <p className='mt-1.5 text-xs text-slate-500 dark:text-slate-400'>
                試試放寬年份或關鍵字條件，或重設篩選條件瀏覽更多內容
              </p>
              <button
                type='button'
                onClick={() => {
                  setKeyword('');
                  updateQuery({
                    sub: getDefaultSubType(channel),
                    cat: '热门',
                    year: 'all',
                    sort: 'recommend',
                  });
                }}
                className='mt-4 rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-500 transition-colors'
              >
                重設所有篩選
              </button>
            </div>
          )}
        </div>
      </div>

      {/* 回到頂部浮動按鈕 */}
      {showScrollTop && (
        <button
          type='button'
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label='回到頂部'
          title='回到頂部'
          className='fixed bottom-20 right-4 z-[450] flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white/95 text-slate-700 shadow-lg backdrop-blur-md hover:border-rose-500/40 hover:text-rose-600 md:bottom-6 md:right-6 dark:border-white/15 dark:bg-[#13161d]/95 dark:text-slate-200 dark:hover:text-rose-400 transition-all'
        >
          <ArrowUp className='h-4 w-4' />
        </button>
      )}
    </PageLayout>
  );
}

export default function DoubanPage() {
  return (
    <Suspense>
      <DoubanPageClient />
    </Suspense>
  );
}
