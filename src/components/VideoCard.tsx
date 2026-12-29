/* eslint-disable @typescript-eslint/no-explicit-any */

'use client';

import { CheckCircle2, ExternalLink, Heart, Play, Star } from 'lucide-react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import React, { useCallback, useEffect, useMemo, useState } from 'react';

import {
  deleteFavorite,
  deletePlayRecord,
  generateStorageKey,
  isFavorited,
  saveFavorite,
  subscribeToDataUpdates,
} from '@/lib/db.client';
import { SearchResult } from '@/lib/types';
import { processImageUrl } from '@/lib/utils';

import { ImagePlaceholder } from '@/components/ImagePlaceholder';

interface VideoCardProps {
  id?: string;
  source?: string;
  title?: string;
  query?: string;
  poster?: string;
  episodes?: number;
  source_name?: string;
  progress?: number;
  year?: string;
  region?: string;
  subtitle?: string;
  episodes_info?: string;
  from: 'playrecord' | 'favorite' | 'search' | 'douban';
  currentEpisode?: number;
  douban_id?: string;
  onDelete?: () => void;
  rate?: string;
  items?: SearchResult[];
  type?: string;
}

export default function VideoCard({
  id,
  title = '',
  query = '',
  poster = '',
  episodes,
  source,
  source_name,
  progress = 0,
  year,
  region,
  subtitle,
  episodes_info,
  from,
  currentEpisode,
  douban_id,
  onDelete,
  rate,
  items,
  type = '',
}: VideoCardProps) {
  const router = useRouter();
  const [favorited, setFavorited] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [imgError, setImgError] = useState(false);

  const isAggregate = from === 'search' && !!items?.length;

  const aggregateData = useMemo(() => {
    if (!isAggregate || !items) return null;
    const countMap = new Map<string | number, number>();
    const episodeCountMap = new Map<number, number>();
    items.forEach((item) => {
      if (item.douban_id && item.douban_id !== 0) {
        countMap.set(item.douban_id, (countMap.get(item.douban_id) || 0) + 1);
      }
      const len = item.episodes?.length || 0;
      if (len > 0) {
        episodeCountMap.set(len, (episodeCountMap.get(len) || 0) + 1);
      }
    });

    const getMostFrequent = <T extends string | number>(
      map: Map<T, number>
    ) => {
      let maxCount = 0;
      let result: T | undefined;
      map.forEach((cnt, key) => {
        if (cnt > maxCount) {
          maxCount = cnt;
          result = key;
        }
      });
      return result;
    };

    return {
      first: items[0],
      mostFrequentDoubanId: getMostFrequent(countMap),
      mostFrequentEpisodes: getMostFrequent(episodeCountMap) || 0,
    };
  }, [isAggregate, items]);

  const actualTitle = aggregateData?.first.title ?? title;
  const actualPoster = aggregateData?.first.poster ?? poster;
  const actualSource = aggregateData?.first.source ?? source;
  const actualId = aggregateData?.first.id ?? id;
  const actualDoubanId = String(
    aggregateData?.mostFrequentDoubanId ?? douban_id ?? ''
  );
  const actualEpisodes = aggregateData?.mostFrequentEpisodes ?? episodes;
  const actualYear = aggregateData?.first.year ?? year;
  const actualQuery = query || '';
  const actualSearchType = isAggregate
    ? aggregateData?.first.episodes?.length === 1
      ? 'movie'
      : 'tv'
    : type;

  useEffect(() => {
    if (from === 'douban' || !actualSource || !actualId) return;

    const fetchFavoriteStatus = async () => {
      try {
        const fav = await isFavorited(actualSource, actualId);
        setFavorited(fav);
      } catch {
        // 忽略檢查失敗
      }
    };

    fetchFavoriteStatus();

    const storageKey = generateStorageKey(actualSource, actualId);
    const unsubscribe = subscribeToDataUpdates(
      'favoritesUpdated',
      (newFavorites: Record<string, any>) => {
        setFavorited(!!newFavorites[storageKey]);
      }
    );

    return unsubscribe;
  }, [from, actualSource, actualId]);

  const handleToggleFavorite = useCallback(
    async (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (from === 'douban' || !actualSource || !actualId) return;
      try {
        if (favorited) {
          await deleteFavorite(actualSource, actualId);
          setFavorited(false);
        } else {
          await saveFavorite(actualSource, actualId, {
            title: actualTitle,
            source_name: source_name || '',
            year: actualYear || '',
            cover: actualPoster,
            total_episodes: actualEpisodes ?? 1,
            save_time: Date.now(),
          });
          setFavorited(true);
        }
      } catch {
        // 忽略切換失敗
      }
    },
    [
      from,
      actualSource,
      actualId,
      actualTitle,
      source_name,
      actualYear,
      actualPoster,
      actualEpisodes,
      favorited,
    ]
  );

  const handleDeleteRecord = useCallback(
    async (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (from !== 'playrecord' || !actualSource || !actualId) return;
      try {
        await deletePlayRecord(actualSource, actualId);
        onDelete?.();
      } catch {
        // 忽略刪除失敗
      }
    },
    [from, actualSource, actualId, onDelete]
  );

  const handleClick = useCallback(() => {
    if (from === 'douban') {
      router.push(
        `/play?title=${encodeURIComponent(actualTitle.trim())}${
          actualYear ? `&year=${actualYear}` : ''
        }${actualSearchType ? `&stype=${actualSearchType}` : ''}`
      );
    } else if (actualSource && actualId) {
      router.push(
        `/play?source=${actualSource}&id=${actualId}&title=${encodeURIComponent(
          actualTitle
        )}${actualYear ? `&year=${actualYear}` : ''}${
          isAggregate ? '&prefer=true' : ''
        }${
          actualQuery ? `&stitle=${encodeURIComponent(actualQuery.trim())}` : ''
        }${actualSearchType ? `&stype=${actualSearchType}` : ''}`
      );
    }
  }, [
    from,
    actualSource,
    actualId,
    router,
    actualTitle,
    actualYear,
    isAggregate,
    actualQuery,
    actualSearchType,
  ]);

  const config = useMemo(() => {
    const configs = {
      playrecord: {
        showSourceName: true,
        showProgress: true,
        showPlayButton: true,
        showHeart: true,
        showCheckCircle: true,
        showDoubanLink: false,
        showRating: false,
      },
      favorite: {
        showSourceName: true,
        showProgress: false,
        showPlayButton: true,
        showHeart: true,
        showCheckCircle: false,
        showDoubanLink: false,
        showRating: false,
      },
      search: {
        showSourceName: true,
        showProgress: false,
        showPlayButton: true,
        showHeart: !isAggregate,
        showCheckCircle: false,
        showDoubanLink: !!actualDoubanId,
        showRating: false,
      },
      douban: {
        showSourceName: false,
        showProgress: false,
        showPlayButton: true,
        showHeart: false,
        showCheckCircle: false,
        showDoubanLink: Boolean(actualDoubanId),
        showRating: !!rate,
      },
    };
    return configs[from] || configs.search;
  }, [from, isAggregate, actualDoubanId, rate]);

  // 狀態角標文字（集數 / 更新狀態 / 多源數量）
  const badgeLabel = useMemo(() => {
    if (actualEpisodes && actualEpisodes > 1) {
      return currentEpisode
        ? `第 ${currentEpisode}/${actualEpisodes} 集`
        : `全 ${actualEpisodes} 集`;
    }
    if (episodes_info) return episodes_info;
    if (isAggregate && items && items.length > 1) {
      return `${items.length} 線路`;
    }
    return '';
  }, [actualEpisodes, currentEpisode, episodes_info, isAggregate, items]);

  const posterSrc = useMemo(() => {
    if (!actualPoster) return '';
    if (actualPoster.startsWith('data:')) return actualPoster;
    return processImageUrl(actualPoster);
  }, [actualPoster]);

  // 副資訊文字（年份 / 地區 / 來源）
  const metaLine = useMemo(() => {
    const parts: string[] = [];
    if (actualYear && actualYear !== 'unknown') parts.push(actualYear);
    if (region) parts.push(region);
    if (config.showSourceName && source_name) parts.push(source_name);
    return parts.join(' · ');
  }, [actualYear, region, config.showSourceName, source_name]);

  return (
    <article
      className='group relative w-full cursor-pointer select-none'
      onClick={handleClick}
    >
      {/* 海報容器 */}
      <div className='relative aspect-[2/3] w-full overflow-hidden rounded-xl border border-black/[0.06] bg-slate-200 shadow-sm transition-all duration-300 group-hover:-translate-y-1 group-hover:shadow-xl group-hover:shadow-black/25 dark:border-white/[0.07] dark:bg-[#13161d] dark:group-hover:shadow-black/60'>
        {!isLoaded && !imgError && (
          <ImagePlaceholder aspectRatio='aspect-[2/3]' />
        )}

        {posterSrc && !imgError ? (
          <Image
            src={posterSrc}
            alt={actualTitle}
            fill
            sizes='(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 18vw'
            className={`object-cover transition-transform duration-500 ease-out group-hover:scale-105 ${
              isLoaded ? 'opacity-100' : 'opacity-0'
            }`}
            referrerPolicy='no-referrer'
            onLoad={() => setIsLoaded(true)}
            onError={() => {
              setImgError(true);
              setIsLoaded(true);
            }}
          />
        ) : (
          <div className='flex h-full w-full flex-col items-center justify-end bg-gradient-to-br from-slate-800 via-[#151923] to-[#0b0d11] p-3 text-center'>
            <span className='line-clamp-3 text-xs font-semibold text-slate-300'>
              {actualTitle}
            </span>
          </div>
        )}

        {/* 底部常駐柔光漸層，確保角標與進度條清晰 */}
        <div className='pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/75 via-black/20 to-transparent' />

        {/* 滑鼠懸浮詳情漸層遮罩 */}
        <div className='pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-black/15 opacity-0 transition-opacity duration-300 group-hover:opacity-100' />

        {/* 左上角：評分角標 */}
        {config.showRating && rate && (
          <div className='absolute left-2 top-2 z-10 inline-flex items-center gap-0.5 rounded-md bg-black/70 px-1.5 py-0.5 text-[11px] font-bold text-amber-400 backdrop-blur-md'>
            <Star className='h-3 w-3 fill-amber-400 text-amber-400' />
            <span>{rate}</span>
          </div>
        )}

        {/* 右上角：集數／更新狀態角標 */}
        {badgeLabel && (
          <div className='absolute right-2 top-2 z-10 max-w-[70%] truncate rounded-md bg-black/70 px-1.5 py-0.5 text-[10px] sm:text-[11px] font-medium text-white/95 backdrop-blur-md'>
            {badgeLabel}
          </div>
        )}

        {/* 懸浮中央播放按鈕 */}
        {config.showPlayButton && (
          <div className='pointer-events-none absolute inset-0 flex items-center justify-center opacity-0 transition-all duration-300 group-hover:opacity-100'>
            <div className='flex h-12 w-12 scale-90 items-center justify-center rounded-full bg-rose-600/95 text-white shadow-lg shadow-rose-600/40 transition-transform duration-300 group-hover:scale-100'>
              <Play className='ml-0.5 h-5 w-5 fill-white' />
            </div>
          </div>
        )}

        {/* 懸浮底部預覽資訊（桌機） */}
        {subtitle && (
          <div className='pointer-events-none absolute inset-x-2.5 bottom-2.5 hidden translate-y-1 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 sm:block'>
            <p className='line-clamp-2 text-[11px] leading-snug text-slate-200/95'>
              {subtitle}
            </p>
          </div>
        )}

        {/* 快速操作按鈕（收藏 / 移除觀看紀錄 / 豆瓣連結） */}
        {(config.showHeart || config.showCheckCircle) && (
          <div className='absolute bottom-2.5 right-2.5 z-20 flex items-center gap-1.5 opacity-95 sm:opacity-0 sm:translate-y-1 sm:group-hover:opacity-100 sm:group-hover:translate-y-0 transition-all duration-200'>
            {config.showCheckCircle && (
              <button
                type='button'
                onClick={handleDeleteRecord}
                title='標記為已看完並移除紀錄'
                aria-label='移除播放紀錄'
                className='flex h-7 w-7 items-center justify-center rounded-full bg-black/70 text-white backdrop-blur-md hover:bg-emerald-600 transition-colors'
              >
                <CheckCircle2 className='h-4 w-4' />
              </button>
            )}
            {config.showHeart && (
              <button
                type='button'
                onClick={handleToggleFavorite}
                title={favorited ? '取消收藏' : '加入收藏'}
                aria-label={favorited ? '取消收藏' : '加入收藏'}
                className='flex h-7 w-7 items-center justify-center rounded-full bg-black/70 text-white backdrop-blur-md hover:bg-rose-600 transition-colors'
              >
                <Heart
                  className={`h-3.5 w-3.5 ${
                    favorited ? 'fill-rose-500 text-rose-500' : ''
                  }`}
                />
              </button>
            )}
          </div>
        )}

        {config.showDoubanLink && actualDoubanId && (
          <a
            href={`https://movie.douban.com/subject/${actualDoubanId}`}
            target='_blank'
            rel='noopener noreferrer'
            onClick={(e) => e.stopPropagation()}
            title='檢視豆瓣條目詳情'
            aria-label='檢視豆瓣條目詳情'
            className='absolute bottom-2 left-2 z-20 hidden h-7 w-7 items-center justify-center rounded-full bg-black/70 text-slate-200 opacity-0 backdrop-blur-md transition-all duration-200 hover:bg-emerald-600 hover:text-white group-hover:opacity-100 sm:flex'
          >
            <ExternalLink className='h-3.5 w-3.5' />
          </a>
        )}

        {/* 內嵌於海報底部的播放進度條 */}
        {config.showProgress && progress > 0 && (
          <div className='absolute inset-x-0 bottom-0 z-10 h-1 bg-white/25'>
            <div
              className='h-full bg-rose-500 transition-all duration-500'
              style={{ width: `${Math.min(100, Math.max(2, progress))}%` }}
            />
          </div>
        )}
      </div>

      {/* 卡片文字資訊區 */}
      <div className='mt-2 px-0.5'>
        <h3
          title={actualTitle}
          className='line-clamp-1 text-[13px] sm:text-sm font-semibold text-slate-900 transition-colors duration-200 group-hover:text-rose-600 dark:text-slate-100 dark:group-hover:text-rose-400'
        >
          {actualTitle}
        </h3>
        {metaLine && (
          <p className='mt-0.5 line-clamp-1 text-[11px] text-slate-500 dark:text-slate-400'>
            {metaLine}
          </p>
        )}
      </div>
    </article>
  );
}
