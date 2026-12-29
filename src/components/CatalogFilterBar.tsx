'use client';

import {
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import React, { useState } from 'react';

export type CatalogChannel = 'anime' | 'tv' | 'movie' | 'show';
export type CatalogSort = 'recommend' | 'time' | 'rank';

export interface FilterOption {
  label: string;
  value: string;
}

export const CHANNEL_OPTIONS: Array<{
  label: string;
  value: CatalogChannel;
  description: string;
}> = [
  {
    label: '戲劇',
    value: 'tv',
    description: '韓劇、日劇、美劇、陸劇、港台劇與紀實影集',
  },
  {
    label: '動漫',
    value: 'anime',
    description: '當季新番、日本動畫、國產動畫、歐美動畫與劇場版',
  },
  {
    label: '電影',
    value: 'movie',
    description: '院線強檔、高分佳片、華語與日韓歐美電影',
  },
  {
    label: '綜藝',
    value: 'show',
    description: '熱門實境秀、推理綜藝與音樂競演節目',
  },
];

export const MOVIE_CATEGORY_OPTIONS: FilterOption[] = [
  { label: '熱門電影', value: '热门' },
  { label: '最新上映', value: '最新' },
  { label: '高分必看', value: '豆瓣高分' },
  { label: '冷門佳片', value: '冷门佳片' },
];

export const SUBTYPE_OPTIONS_BY_CHANNEL: Record<
  CatalogChannel,
  FilterOption[]
> = {
  anime: [
    { label: '全部動漫', value: 'tv_animation' },
    { label: '日本動畫', value: 'anime_jp' },
    { label: '國產動畫', value: 'anime_cn' },
    { label: '歐美動畫', value: 'anime_us' },
    { label: '動畫電影', value: 'anime_movie' },
  ],
  tv: [
    { label: '全部戲劇', value: 'tv' },
    { label: '韓劇', value: 'tv_korean' },
    { label: '日劇', value: 'tv_japanese' },
    { label: '美劇', value: 'tv_american' },
    { label: '陸劇', value: 'tv_domestic' },
    { label: '港台劇', value: 'tv_tw' },
    { label: '紀錄片', value: 'tv_documentary' },
  ],
  movie: [
    { label: '全部地區', value: '全部' },
    { label: '華語', value: '华语' },
    { label: '歐美', value: '欧美' },
    { label: '韓國', value: '韩国' },
    { label: '日本', value: '日本' },
  ],
  show: [
    { label: '全部綜藝', value: 'show' },
    { label: '國內綜藝', value: 'show_domestic' },
    { label: '國外綜藝', value: 'show_foreign' },
  ],
};

export const YEAR_OPTIONS: FilterOption[] = [
  { label: '全部年份', value: 'all' },
  { label: '2026', value: '2026' },
  { label: '2025', value: '2025' },
  { label: '2024', value: '2024' },
  { label: '2023', value: '2023' },
  { label: '2022', value: '2022' },
  { label: '2021', value: '2021' },
  { label: '2020 以前', value: 'older' },
];

export const SORT_OPTIONS: Array<{ label: string; value: CatalogSort }> = [
  { label: '綜合熱門', value: 'recommend' },
  { label: '最新上線', value: 'time' },
  { label: '最高評分', value: 'rank' },
];

interface CatalogFilterBarProps {
  channel: CatalogChannel;
  movieCategory: string;
  subType: string;
  year: string;
  sort: CatalogSort;
  keyword: string;
  totalVisible: number;
  loading: boolean;
  onChannelChange: (channel: CatalogChannel) => void;
  onMovieCategoryChange: (value: string) => void;
  onSubTypeChange: (value: string) => void;
  onYearChange: (value: string) => void;
  onSortChange: (value: CatalogSort) => void;
  onKeywordChange: (value: string) => void;
  onReset: () => void;
}

const CatalogFilterBar: React.FC<CatalogFilterBarProps> = ({
  channel,
  movieCategory,
  subType,
  year,
  sort,
  keyword,
  totalVisible,
  loading,
  onChannelChange,
  onMovieCategoryChange,
  onSubTypeChange,
  onYearChange,
  onSortChange,
  onKeywordChange,
  onReset,
}) => {
  const [mobileExpanded, setMobileExpanded] = useState(true);

  const subTypeOptions = SUBTYPE_OPTIONS_BY_CHANNEL[channel];
  const defaultSubType = subTypeOptions[0].value;

  const hasCustomFilter =
    subType !== defaultSubType ||
    year !== 'all' ||
    sort !== 'recommend' ||
    keyword.trim().length > 0 ||
    (channel === 'movie' && movieCategory !== '热门');

  const renderFilterRow = (
    label: string,
    options: FilterOption[],
    activeValue: string,
    onSelect: (val: string) => void
  ) => (
    <div className='flex flex-col gap-1.5 sm:flex-row sm:items-start sm:gap-3'>
      <span className='flex-shrink-0 pt-1 text-xs font-semibold tracking-wide text-slate-500 sm:w-14 dark:text-slate-400'>
        {label}
      </span>
      <div className='flex flex-nowrap gap-1.5 overflow-x-auto pb-1 scrollbar-hide sm:flex-wrap sm:overflow-visible sm:pb-0'>
        {options.map((opt) => {
          const isActive = opt.value === activeValue;
          return (
            <button
              key={opt.value}
              type='button'
              onClick={() => onSelect(opt.value)}
              className={`flex-shrink-0 rounded-lg px-3 py-1.5 text-xs sm:text-[13px] font-medium transition-all duration-150 ${
                isActive
                  ? 'bg-rose-600 text-white shadow-sm shadow-rose-600/25'
                  : 'bg-slate-100/90 text-slate-700 hover:bg-slate-200/80 hover:text-slate-900 dark:bg-white/[0.05] dark:text-slate-300 dark:hover:bg-white/[0.11] dark:hover:text-white'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <section
      aria-label='多維度影片篩選器'
      className='rounded-2xl border border-slate-200/80 bg-white/85 p-3.5 shadow-sm backdrop-blur-md sm:p-5 dark:border-white/[0.08] dark:bg-[#13161d]/90'
    >
      {/* 頂部頻道切換列 + 行動端收合控制 */}
      <div className='flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/70 pb-3.5 dark:border-white/[0.07]'>
        <div className='flex items-center gap-1.5 overflow-x-auto scrollbar-hide'>
          {CHANNEL_OPTIONS.map((item) => {
            const active = item.value === channel;
            return (
              <button
                key={item.value}
                type='button'
                onClick={() => onChannelChange(item.value)}
                className={`rounded-xl px-4 py-2 text-sm font-semibold transition-all whitespace-nowrap ${
                  active
                    ? 'bg-slate-900 text-white shadow-sm dark:bg-white dark:text-slate-950'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/[0.07] dark:hover:text-white'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <div className='flex items-center gap-2'>
          {hasCustomFilter && (
            <button
              type='button'
              onClick={onReset}
              className='inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:border-rose-500/40 hover:text-rose-600 dark:border-white/10 dark:text-slate-300 dark:hover:border-rose-500/40 dark:hover:text-rose-400 transition-colors'
            >
              <RotateCcw className='h-3.5 w-3.5' />
              重設
            </button>
          )}
          <button
            type='button'
            onClick={() => setMobileExpanded((prev) => !prev)}
            className='inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 sm:hidden dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-200'
          >
            <SlidersHorizontal className='h-3.5 w-3.5' />
            <span>篩選</span>
            {mobileExpanded ? (
              <ChevronUp className='h-3.5 w-3.5' />
            ) : (
              <ChevronDown className='h-3.5 w-3.5' />
            )}
          </button>
        </div>
      </div>

      {/* 多維度篩選條件列 */}
      <div
        className={`${
          mobileExpanded ? 'mt-4 block' : 'hidden sm:mt-4 sm:block'
        } space-y-3.5`}
      >
        {channel === 'movie' &&
          renderFilterRow(
            '榜單',
            MOVIE_CATEGORY_OPTIONS,
            movieCategory,
            onMovieCategoryChange
          )}

        {renderFilterRow(
          channel === 'movie' ? '地區' : '分類',
          subTypeOptions,
          subType,
          onSubTypeChange
        )}

        {renderFilterRow('年份', YEAR_OPTIONS, year, onYearChange)}

        {renderFilterRow('排序', SORT_OPTIONS, sort, (v) =>
          onSortChange(v as CatalogSort)
        )}
      </div>

      {/* 底部快速過濾與結果摘要 */}
      <div className='mt-4 flex flex-col gap-2.5 border-t border-slate-200/70 pt-3.5 sm:flex-row sm:items-center sm:justify-between dark:border-white/[0.07]'>
        <div className='flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400'>
          <span>
            {loading ? '正在載入最新片單...' : `已顯示 ${totalVisible} 部作品`}
          </span>
        </div>

        <div className='relative w-full sm:w-64'>
          <Search className='pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400' />
          <input
            type='text'
            value={keyword}
            onChange={(e) => onKeywordChange(e.target.value)}
            placeholder='快速篩選目前列表片名...'
            aria-label='快速篩選目前列表片名'
            className='h-8 w-full rounded-lg border border-slate-200 bg-slate-50/90 pl-8 pr-7 text-xs text-slate-800 placeholder-slate-400 focus:border-rose-500/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-rose-500/15 dark:border-white/10 dark:bg-[#0b0d11]/80 dark:text-slate-200 dark:placeholder-slate-500 dark:focus:bg-[#1b202a]'
          />
          {keyword && (
            <button
              type='button'
              onClick={() => onKeywordChange('')}
              aria-label='清除列表篩選'
              className='absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-white'
            >
              <X className='h-3.5 w-3.5' />
            </button>
          )}
        </div>
      </div>
    </section>
  );
};

export default CatalogFilterBar;
