/* eslint-disable @next/next/no-img-element */

import { ArrowUpDown, Layers, ListVideo, Search } from 'lucide-react';
import { useRouter } from 'next/navigation';
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import { SearchResult } from '@/lib/types';
import { getVideoResolutionFromM3u8, processImageUrl } from '@/lib/utils';

interface VideoInfo {
  quality: string;
  loadSpeed: string;
  pingTime: number;
  hasError?: boolean;
}

interface EpisodeSelectorProps {
  totalEpisodes: number;
  episodesPerPage?: number;
  value?: number;
  onChange?: (episodeNumber: number) => void;
  onSourceChange?: (source: string, id: string, title: string) => void;
  currentSource?: string;
  currentId?: string;
  videoTitle?: string;
  videoYear?: string;
  availableSources?: SearchResult[];
  sourceSearchLoading?: boolean;
  sourceSearchError?: string | null;
  precomputedVideoInfo?: Map<string, VideoInfo>;
}

const EpisodeSelector: React.FC<EpisodeSelectorProps> = ({
  totalEpisodes,
  episodesPerPage = 50,
  value = 1,
  onChange,
  onSourceChange,
  currentSource,
  currentId,
  videoTitle,
  availableSources = [],
  sourceSearchLoading = false,
  sourceSearchError = null,
  precomputedVideoInfo,
}) => {
  const router = useRouter();
  const pageCount = Math.ceil(totalEpisodes / episodesPerPage);

  const [videoInfoMap, setVideoInfoMap] = useState<Map<string, VideoInfo>>(
    new Map()
  );
  const [attemptedSources, setAttemptedSources] = useState<Set<string>>(
    new Set()
  );

  const attemptedSourcesRef = useRef<Set<string>>(new Set());
  const videoInfoMapRef = useRef<Map<string, VideoInfo>>(new Map());

  useEffect(() => {
    attemptedSourcesRef.current = attemptedSources;
  }, [attemptedSources]);

  useEffect(() => {
    videoInfoMapRef.current = videoInfoMap;
  }, [videoInfoMap]);

  const [activeTab, setActiveTab] = useState<'episodes' | 'sources'>(
    totalEpisodes > 1 ? 'episodes' : 'sources'
  );

  const initialPage = Math.floor((value - 1) / episodesPerPage);
  const [currentPage, setCurrentPage] = useState<number>(initialPage);
  const [descending, setDescending] = useState<boolean>(false);

  // 當當前集數超出分頁時自動同步分頁
  useEffect(() => {
    const targetPage = Math.floor((value - 1) / episodesPerPage);
    if (targetPage >= 0 && targetPage < pageCount) {
      setCurrentPage(targetPage);
    }
  }, [value, episodesPerPage, pageCount]);

  const getVideoInfo = useCallback(async (source: SearchResult) => {
    const sourceKey = `${source.source}-${source.id}`;
    if (attemptedSourcesRef.current.has(sourceKey)) return;
    if (!source.episodes || source.episodes.length === 0) return;

    const episodeUrl =
      source.episodes.length > 1 ? source.episodes[1] : source.episodes[0];

    setAttemptedSources((prev) => new Set(prev).add(sourceKey));

    try {
      const info = await getVideoResolutionFromM3u8(episodeUrl);
      setVideoInfoMap((prev) => new Map(prev).set(sourceKey, info));
    } catch {
      setVideoInfoMap((prev) =>
        new Map(prev).set(sourceKey, {
          quality: '錯誤',
          loadSpeed: '未知',
          pingTime: 0,
          hasError: true,
        })
      );
    }
  }, []);

  useEffect(() => {
    if (precomputedVideoInfo && precomputedVideoInfo.size > 0) {
      setVideoInfoMap((prev) => {
        const newMap = new Map(prev);
        precomputedVideoInfo.forEach((v, k) => newMap.set(k, v));
        return newMap;
      });

      setAttemptedSources((prev) => {
        const newSet = new Set(prev);
        precomputedVideoInfo.forEach((info, key) => {
          if (!info.hasError) newSet.add(key);
        });
        return newSet;
      });

      precomputedVideoInfo.forEach((info, key) => {
        if (!info.hasError) attemptedSourcesRef.current.add(key);
      });
    }
  }, [precomputedVideoInfo]);

  const [optimizationEnabled] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('enableOptimization');
      if (saved !== null) {
        try {
          return JSON.parse(saved);
        } catch {
          /* ignore */
        }
      }
    }
    return true;
  });

  useEffect(() => {
    const fetchVideoInfosInBatches = async () => {
      if (
        !optimizationEnabled ||
        activeTab !== 'sources' ||
        availableSources.length === 0
      ) {
        return;
      }

      const pendingSources = availableSources.filter((source) => {
        const sourceKey = `${source.source}-${source.id}`;
        return !attemptedSourcesRef.current.has(sourceKey);
      });

      if (pendingSources.length === 0) return;

      const batchSize = Math.ceil(pendingSources.length / 2);
      for (let start = 0; start < pendingSources.length; start += batchSize) {
        const batch = pendingSources.slice(start, start + batchSize);
        await Promise.all(batch.map(getVideoInfo));
      }
    };

    fetchVideoInfosInBatches();
  }, [activeTab, availableSources, getVideoInfo, optimizationEnabled]);

  const categories = useMemo(() => {
    return Array.from({ length: pageCount }, (_, i) => {
      const start = i * episodesPerPage + 1;
      const end = Math.min(start + episodesPerPage - 1, totalEpisodes);
      return `${start}-${end}`;
    });
  }, [pageCount, episodesPerPage, totalEpisodes]);

  const categoryContainerRef = useRef<HTMLDivElement>(null);
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    const btn = buttonRefs.current[currentPage];
    const container = categoryContainerRef.current;
    if (btn && container) {
      const containerRect = container.getBoundingClientRect();
      const btnRect = btn.getBoundingClientRect();
      const scrollLeft = container.scrollLeft;
      const btnLeft = btnRect.left - containerRect.left + scrollLeft;
      const targetScrollLeft =
        btnLeft - (containerRect.width - btnRect.width) / 2;
      container.scrollTo({ left: targetScrollLeft, behavior: 'smooth' });
    }
  }, [currentPage, pageCount]);

  const currentStart = currentPage * episodesPerPage + 1;
  const currentEnd = Math.min(
    currentStart + episodesPerPage - 1,
    totalEpisodes
  );

  return (
    <div className='flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white/90 shadow-sm dark:border-white/[0.08] dark:bg-[#13161d]'>
      {/* 頂部 Tab 列 */}
      <div className='flex flex-shrink-0 border-b border-slate-200/80 dark:border-white/[0.08]'>
        {totalEpisodes > 1 && (
          <button
            type='button'
            onClick={() => setActiveTab('episodes')}
            className={`flex flex-1 items-center justify-center gap-1.5 py-3 text-sm font-semibold transition-colors ${
              activeTab === 'episodes'
                ? 'border-b-2 border-rose-500 text-rose-600 dark:text-rose-400'
                : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            <ListVideo className='h-4 w-4' />
            <span>選集</span>
            <span className='rounded-md bg-slate-200/70 px-1.5 py-0.5 text-[11px] dark:bg-white/10'>
              {totalEpisodes}
            </span>
          </button>
        )}
        <button
          type='button'
          onClick={() => setActiveTab('sources')}
          className={`flex flex-1 items-center justify-center gap-1.5 py-3 text-sm font-semibold transition-colors ${
            activeTab === 'sources'
              ? 'border-b-2 border-rose-500 text-rose-600 dark:text-rose-400'
              : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
          }`}
        >
          <Layers className='h-4 w-4' />
          <span>切換線路</span>
          {availableSources.length > 0 && (
            <span className='rounded-md bg-slate-200/70 px-1.5 py-0.5 text-[11px] dark:bg-white/10'>
              {availableSources.length}
            </span>
          )}
        </button>
      </div>

      {/* 選集內容 */}
      {activeTab === 'episodes' && (
        <div className='flex min-h-0 flex-1 flex-col p-3.5'>
          <div className='mb-3 flex flex-shrink-0 items-center justify-between gap-2 border-b border-slate-200/70 pb-2 dark:border-white/[0.07]'>
            <div
              className='flex-1 overflow-x-auto scrollbar-hide'
              ref={categoryContainerRef}
            >
              <div className='flex min-w-max gap-1.5'>
                {categories.map((label, idx) => {
                  const isActive = idx === currentPage;
                  return (
                    <button
                      key={label}
                      type='button'
                      ref={(el) => {
                        buttonRefs.current[idx] = el;
                      }}
                      onClick={() => setCurrentPage(idx)}
                      className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                        isActive
                          ? 'bg-rose-500/15 text-rose-600 dark:bg-rose-500/20 dark:text-rose-400'
                          : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-white/[0.06] dark:hover:text-white'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type='button'
              onClick={() => setDescending((prev) => !prev)}
              title={descending ? '切換為正序排列' : '切換為倒序排列'}
              className='inline-flex flex-shrink-0 items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/[0.08] dark:hover:text-white transition-colors'
            >
              <ArrowUpDown className='h-3.5 w-3.5' />
              <span>{descending ? '倒序' : '正序'}</span>
            </button>
          </div>

          <div className='grid flex-1 grid-cols-[repeat(auto-fill,minmax(46px,1fr))] auto-rows-[38px] gap-2 overflow-y-auto pb-2'>
            {Array.from(
              { length: Math.max(0, currentEnd - currentStart + 1) },
              (_, i) => (descending ? currentEnd - i : currentStart + i)
            ).map((episodeNumber) => {
              const isActive = episodeNumber === value;
              return (
                <button
                  key={episodeNumber}
                  type='button'
                  onClick={() => onChange?.(episodeNumber - 1)}
                  className={`flex h-[38px] items-center justify-center rounded-lg text-xs sm:text-sm font-semibold transition-all ${
                    isActive
                      ? 'bg-rose-600 text-white shadow-md shadow-rose-600/25'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-white/[0.06] dark:text-slate-300 dark:hover:bg-white/[0.14] dark:hover:text-white'
                  }`}
                >
                  {episodeNumber}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 線路切換內容 */}
      {activeTab === 'sources' && (
        <div className='flex min-h-0 flex-1 flex-col p-3.5'>
          {sourceSearchLoading && (
            <div className='flex items-center justify-center py-10'>
              <div className='h-6 w-6 animate-spin rounded-full border-2 border-rose-500 border-t-transparent' />
              <span className='ml-2.5 text-xs text-slate-500 dark:text-slate-400'>
                正在搜尋可用線路...
              </span>
            </div>
          )}

          {sourceSearchError && (
            <div className='py-10 text-center text-xs text-rose-500'>
              {sourceSearchError}
            </div>
          )}

          {!sourceSearchLoading &&
            !sourceSearchError &&
            availableSources.length === 0 && (
              <div className='py-10 text-center text-xs text-slate-500 dark:text-slate-400'>
                目前沒有其他可用線路
              </div>
            )}

          {!sourceSearchLoading &&
            !sourceSearchError &&
            availableSources.length > 0 && (
              <div className='flex flex-1 flex-col gap-2 overflow-y-auto pb-2'>
                {[...availableSources]
                  .sort((a, b) => {
                    const aCur =
                      a.source?.toString() === currentSource?.toString() &&
                      a.id?.toString() === currentId?.toString();
                    const bCur =
                      b.source?.toString() === currentSource?.toString() &&
                      b.id?.toString() === currentId?.toString();
                    if (aCur && !bCur) return -1;
                    if (!aCur && bCur) return 1;
                    return 0;
                  })
                  .map((source) => {
                    const isCurrentSource =
                      source.source?.toString() === currentSource?.toString() &&
                      source.id?.toString() === currentId?.toString();
                    const sourceKey = `${source.source}-${source.id}`;
                    const videoInfo = videoInfoMap.get(sourceKey);

                    return (
                      <div
                        key={sourceKey}
                        onClick={() =>
                          !isCurrentSource &&
                          onSourceChange?.(
                            source.source,
                            source.id,
                            source.title
                          )
                        }
                        className={`flex items-center gap-3 rounded-xl border p-2.5 transition-all select-none ${
                          isCurrentSource
                            ? 'border-rose-500/40 bg-rose-500/10'
                            : 'cursor-pointer border-transparent bg-slate-100/80 hover:border-slate-300 hover:bg-slate-200/70 dark:bg-white/[0.04] dark:hover:border-white/15 dark:hover:bg-white/[0.08]'
                        }`}
                      >
                        <div className='h-14 w-10 flex-shrink-0 overflow-hidden rounded-lg bg-slate-200 dark:bg-white/10'>
                          {source.episodes && source.episodes.length > 0 && (
                            <img
                              src={processImageUrl(source.poster)}
                              alt={source.title}
                              className='h-full w-full object-cover'
                              onError={(e) => {
                                (e.target as HTMLImageElement).style.display =
                                  'none';
                              }}
                            />
                          )}
                        </div>

                        <div className='min-w-0 flex-1'>
                          <div className='flex items-center justify-between gap-2'>
                            <h3 className='truncate text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100'>
                              {source.title}
                            </h3>
                            {videoInfo && videoInfo.quality !== '未知' && (
                              <span
                                className={`flex-shrink-0 rounded px-1.5 py-0.5 text-[10px] font-bold ${
                                  videoInfo.hasError
                                    ? 'bg-rose-500/15 text-rose-500'
                                    : ['4K', '2K'].includes(videoInfo.quality)
                                    ? 'bg-amber-500/15 text-amber-500'
                                    : ['1080p', '720p'].includes(
                                        videoInfo.quality
                                      )
                                    ? 'bg-emerald-500/15 text-emerald-500'
                                    : 'bg-sky-500/15 text-sky-500'
                                }`}
                              >
                                {videoInfo.hasError
                                  ? '異常'
                                  : videoInfo.quality}
                              </span>
                            )}
                          </div>

                          <div className='mt-1 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400'>
                            <span className='truncate font-medium'>
                              {source.source_name}
                            </span>
                            {source.episodes.length > 1 && (
                              <span className='flex-shrink-0'>
                                共 {source.episodes.length} 集
                              </span>
                            )}
                          </div>

                          {videoInfo && (
                            <div className='mt-1 flex items-center gap-2.5 text-[11px]'>
                              {videoInfo.hasError ? (
                                <span className='text-rose-400'>無法測速</span>
                              ) : (
                                <>
                                  <span className='font-medium text-emerald-500'>
                                    {videoInfo.loadSpeed}
                                  </span>
                                  <span className='text-amber-500'>
                                    {videoInfo.pingTime}ms
                                  </span>
                                </>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}

                <div className='mt-auto border-t border-slate-200/70 pt-2.5 dark:border-white/[0.08]'>
                  <button
                    type='button'
                    onClick={() => {
                      if (videoTitle) {
                        router.push(
                          `/search?q=${encodeURIComponent(videoTitle)}`
                        );
                      }
                    }}
                    className='flex w-full items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-white/[0.06] dark:hover:text-rose-400 transition-colors'
                  >
                    <Search className='h-3.5 w-3.5' />
                    影片配對有誤？手動搜尋其他來源
                  </button>
                </div>
              </div>
            )}
        </div>
      )}
    </div>
  );
};

export default EpisodeSelector;
