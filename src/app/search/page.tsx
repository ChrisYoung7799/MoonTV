/* eslint-disable react-hooks/exhaustive-deps, @typescript-eslint/no-explicit-any */
'use client';

import { Flame, History, Search, Trash2, X } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useMemo, useState } from 'react';

import {
  addSearchHistory,
  clearSearchHistory,
  deleteSearchHistory,
  getSearchHistory,
  subscribeToDataUpdates,
} from '@/lib/db.client';
import { SearchResult } from '@/lib/types';

import DoubanCardSkeleton from '@/components/DoubanCardSkeleton';
import PageLayout from '@/components/PageLayout';
import VideoCard from '@/components/VideoCard';

const HOT_KEYWORDS = [
  '葬送的芙莉蓮',
  '藥師少女的獨語',
  '膽大黨',
  '我獨自升級',
  '苦盡柑來遇見你',
  '慶餘年',
  '沙丘',
  '進擊的巨人',
];

function SearchPageClient() {
  const [searchHistory, setSearchHistory] = useState<string[]>([]);
  const router = useRouter();
  const searchParams = useSearchParams();
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);

  const getDefaultAggregate = () => {
    if (typeof window !== 'undefined') {
      const userSetting = localStorage.getItem('defaultAggregateSearch');
      if (userSetting !== null) {
        return JSON.parse(userSetting);
      }
    }
    return true;
  };

  const [viewMode, setViewMode] = useState<'agg' | 'all'>(() =>
    getDefaultAggregate() ? 'agg' : 'all'
  );

  const aggregatedResults = useMemo(() => {
    const map = new Map<string, SearchResult[]>();
    searchResults.forEach((item) => {
      const key = `${item.title.replaceAll(' ', '')}-${
        item.year || 'unknown'
      }-${item.episodes.length === 1 ? 'movie' : 'tv'}`;
      const arr = map.get(key) || [];
      arr.push(item);
      map.set(key, arr);
    });
    return Array.from(map.entries()).sort((a, b) => {
      const aExactMatch = a[1][0].title
        .replaceAll(' ', '')
        .includes(searchQuery.trim().replaceAll(' ', ''));
      const bExactMatch = b[1][0].title
        .replaceAll(' ', '')
        .includes(searchQuery.trim().replaceAll(' ', ''));

      if (aExactMatch && !bExactMatch) return -1;
      if (!aExactMatch && bExactMatch) return 1;

      if (a[1][0].year === b[1][0].year) {
        return a[0].localeCompare(b[0]);
      } else {
        const aYear = a[1][0].year;
        const bYear = b[1][0].year;
        if (aYear === 'unknown' && bYear === 'unknown') return 0;
        if (aYear === 'unknown') return 1;
        if (bYear === 'unknown') return -1;
        return aYear > bYear ? -1 : 1;
      }
    });
  }, [searchResults, searchQuery]);

  useEffect(() => {
    if (!searchParams.get('q')) {
      document.getElementById('searchInput')?.focus();
    }

    getSearchHistory().then(setSearchHistory);

    const unsubscribe = subscribeToDataUpdates(
      'searchHistoryUpdated',
      (newHistory: string[]) => {
        setSearchHistory(newHistory);
      }
    );

    return unsubscribe;
  }, []);

  useEffect(() => {
    const query = searchParams.get('q');
    if (query) {
      setSearchQuery(query);
      fetchSearchResults(query);
      addSearchHistory(query);
    } else {
      setShowResults(false);
    }
  }, [searchParams]);

  const fetchSearchResults = async (query: string) => {
    try {
      setIsLoading(true);
      const response = await fetch(
        `/api/search?q=${encodeURIComponent(query.trim())}`
      );
      const data = await response.json();
      setSearchResults(
        (data.results || []).sort((a: SearchResult, b: SearchResult) => {
          const aExactMatch = a.title === query.trim();
          const bExactMatch = b.title === query.trim();
          if (aExactMatch && !bExactMatch) return -1;
          if (!aExactMatch && bExactMatch) return 1;

          if (a.year === b.year) {
            return a.title.localeCompare(b.title);
          } else {
            if (a.year === 'unknown' && b.year === 'unknown') return 0;
            if (a.year === 'unknown') return 1;
            if (b.year === 'unknown') return -1;
            return parseInt(a.year, 10) > parseInt(b.year, 10) ? -1 : 1;
          }
        })
      );
      setShowResults(true);
    } catch {
      setSearchResults([]);
      setShowResults(true);
    } finally {
      setIsLoading(false);
    }
  };

  const triggerSearch = (keyword: string) => {
    const trimmed = keyword.trim().replace(/\s+/g, ' ');
    if (!trimmed) return;
    setSearchQuery(trimmed);
    setIsLoading(true);
    setShowResults(true);
    router.push(`/search?q=${encodeURIComponent(trimmed)}`);
    fetchSearchResults(trimmed);
    addSearchHistory(trimmed);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    triggerSearch(searchQuery);
  };

  return (
    <PageLayout activePath='/search'>
      <div className='px-3 py-5 sm:px-6 lg:px-8 sm:py-8'>
        {/* 搜尋列 */}
        <div className='mx-auto mb-8 max-w-2xl'>
          <h1 className='mb-4 text-center text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white'>
            全站無廣告影音搜尋
          </h1>
          <form onSubmit={handleSearch} className='relative'>
            <Search className='pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400' />
            <input
              id='searchInput'
              type='text'
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder='輸入動漫、戲劇、電影或演員名稱...'
              className='h-12 w-full rounded-2xl border border-slate-200 bg-white pl-12 pr-24 text-sm text-slate-900 shadow-sm placeholder-slate-400 transition-all focus:border-rose-500/60 focus:outline-none focus:ring-2 focus:ring-rose-500/20 dark:border-white/10 dark:bg-[#13161d] dark:text-slate-100 dark:placeholder-slate-500 dark:focus:bg-[#1b202a]'
            />
            {searchQuery && (
              <button
                type='button'
                onClick={() => {
                  setSearchQuery('');
                  setShowResults(false);
                  router.replace('/search');
                }}
                aria-label='清除搜尋關鍵字'
                className='absolute right-20 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white'
              >
                <X className='h-4 w-4' />
              </button>
            )}
            <button
              type='submit'
              className='absolute right-1.5 top-1/2 -translate-y-1/2 rounded-xl bg-rose-600 px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-rose-500 transition-colors'
            >
              搜尋
            </button>
          </form>
        </div>

        {/* 搜尋結果 / 歷史 / 熱門推薦 */}
        {isLoading ? (
          <div className='grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-x-3 gap-y-6 sm:gap-x-4 sm:gap-y-7'>
            {Array.from({ length: 12 }).map((_, idx) => (
              <DoubanCardSkeleton key={idx} />
            ))}
          </div>
        ) : showResults ? (
          <section className='mb-10'>
            <div className='mb-5 flex flex-wrap items-center justify-between gap-3'>
              <div className='flex items-center gap-2'>
                <span className='h-5 w-1 rounded-full bg-rose-500' />
                <h2 className='text-lg sm:text-xl font-bold text-slate-900 dark:text-white'>
                  搜尋結果
                </h2>
                <span className='rounded-full bg-slate-200/80 px-2.5 py-0.5 text-xs font-medium text-slate-600 dark:bg-white/10 dark:text-slate-300'>
                  {viewMode === 'agg'
                    ? `${aggregatedResults.length} 部`
                    : `${searchResults.length} 筆線路`}
                </span>
              </div>

              <label className='flex cursor-pointer select-none items-center gap-2'>
                <span className='text-xs sm:text-sm text-slate-600 dark:text-slate-300'>
                  聚合相同影片
                </span>
                <div className='relative'>
                  <input
                    type='checkbox'
                    className='peer sr-only'
                    checked={viewMode === 'agg'}
                    onChange={() =>
                      setViewMode(viewMode === 'agg' ? 'all' : 'agg')
                    }
                  />
                  <div className='h-5 w-9 rounded-full bg-slate-300 transition-colors peer-checked:bg-rose-600 dark:bg-slate-700' />
                  <div className='absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform peer-checked:translate-x-4' />
                </div>
              </label>
            </div>

            {searchResults.length > 0 ? (
              <div
                key={`search-results-${viewMode}`}
                className='grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-x-3 gap-y-6 sm:gap-x-4 sm:gap-y-7'
              >
                {viewMode === 'agg'
                  ? aggregatedResults.map(([mapKey, group]) => (
                      <VideoCard
                        key={`agg-${mapKey}`}
                        from='search'
                        items={group}
                        query={
                          searchQuery.trim() !== group[0].title
                            ? searchQuery.trim()
                            : ''
                        }
                      />
                    ))
                  : searchResults.map((item) => (
                      <VideoCard
                        key={`all-${item.source}-${item.id}`}
                        id={item.id}
                        title={item.title}
                        poster={item.poster}
                        episodes={item.episodes.length}
                        source={item.source}
                        source_name={item.source_name}
                        douban_id={item.douban_id?.toString()}
                        query={
                          searchQuery.trim() !== item.title
                            ? searchQuery.trim()
                            : ''
                        }
                        year={item.year}
                        from='search'
                        type={item.episodes.length > 1 ? 'tv' : 'movie'}
                      />
                    ))}
              </div>
            ) : (
              <div className='my-10 rounded-2xl border border-dashed border-slate-300 bg-white/60 px-6 py-14 text-center dark:border-white/10 dark:bg-[#13161d]/60'>
                <p className='text-base font-semibold text-slate-800 dark:text-slate-200'>
                  找不到與「{searchQuery}」相關的影片
                </p>
                <p className='mt-1.5 text-xs text-slate-500 dark:text-slate-400'>
                  建議縮短關鍵字，或嘗試使用原名、簡稱重新搜尋
                </p>
              </div>
            )}
          </section>
        ) : (
          <div className='mx-auto max-w-3xl space-y-8'>
            {searchHistory.length > 0 && (
              <section className='rounded-2xl border border-slate-200/80 bg-white/80 p-5 dark:border-white/[0.08] dark:bg-[#13161d]/90'>
                <div className='mb-3.5 flex items-center justify-between'>
                  <div className='flex items-center gap-2'>
                    <History className='h-4 w-4 text-slate-500 dark:text-slate-400' />
                    <h2 className='text-sm font-bold text-slate-900 dark:text-white'>
                      最近搜尋
                    </h2>
                  </div>
                  <button
                    type='button'
                    onClick={() => clearSearchHistory()}
                    className='inline-flex items-center gap-1 text-xs text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400 transition-colors'
                  >
                    <Trash2 className='h-3.5 w-3.5' />
                    清空
                  </button>
                </div>
                <div className='flex flex-wrap gap-2'>
                  {searchHistory.map((item) => (
                    <div key={item} className='group relative'>
                      <button
                        type='button'
                        onClick={() => triggerSearch(item)}
                        className='rounded-xl bg-slate-100 px-3.5 py-1.5 text-xs sm:text-sm text-slate-700 hover:bg-rose-500/15 hover:text-rose-600 dark:bg-white/[0.06] dark:text-slate-200 dark:hover:bg-rose-500/20 dark:hover:text-rose-400 transition-colors'
                      >
                        {item}
                      </button>
                      <button
                        type='button'
                        aria-label={`刪除搜尋紀錄 ${item}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteSearchHistory(item);
                        }}
                        className='absolute -right-1.5 -top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-slate-400 text-white opacity-0 transition-opacity hover:bg-rose-600 group-hover:opacity-100'
                      >
                        <X className='h-2.5 w-2.5' />
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            )}

            <section className='rounded-2xl border border-slate-200/80 bg-white/80 p-5 dark:border-white/[0.08] dark:bg-[#13161d]/90'>
              <div className='mb-3.5 flex items-center gap-2'>
                <Flame className='h-4 w-4 text-rose-500' />
                <h2 className='text-sm font-bold text-slate-900 dark:text-white'>
                  熱門搜尋推薦
                </h2>
              </div>
              <div className='flex flex-wrap gap-2'>
                {HOT_KEYWORDS.map((kw) => (
                  <button
                    key={kw}
                    type='button'
                    onClick={() => triggerSearch(kw)}
                    className='rounded-xl border border-slate-200/80 bg-slate-50 px-3.5 py-1.5 text-xs sm:text-sm font-medium text-slate-700 hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-600 dark:border-white/[0.08] dark:bg-white/[0.04] dark:text-slate-200 dark:hover:border-rose-500/40 dark:hover:bg-rose-500/15 dark:hover:text-rose-400 transition-colors'
                  >
                    {kw}
                  </button>
                ))}
              </div>
            </section>
          </div>
        )}
      </div>
    </PageLayout>
  );
}

export default function SearchPage() {
  return (
    <Suspense>
      <SearchPageClient />
    </Suspense>
  );
}
