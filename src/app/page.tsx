/* eslint-disable @typescript-eslint/no-explicit-any, react-hooks/exhaustive-deps, no-console */

'use client';

import {
  ChevronRight,
  Compass,
  Film,
  Heart,
  Play,
  ShieldCheck,
  Sparkles,
  Star,
  Trash2,
  Tv,
  Tv2,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useMemo, useState } from 'react';

import {
  clearAllFavorites,
  getAllFavorites,
  getAllPlayRecords,
  subscribeToDataUpdates,
} from '@/lib/db.client';
import { getDoubanCategories } from '@/lib/douban.client';
import { DoubanItem } from '@/lib/types';
import { processImageUrl } from '@/lib/utils';

import ContinueWatching from '@/components/ContinueWatching';
import PageLayout from '@/components/PageLayout';
import ScrollableRow from '@/components/ScrollableRow';
import { useSite } from '@/components/SiteProvider';
import VideoCard from '@/components/VideoCard';

const QUICK_SHORTCUTS = [
  { label: '熱門動漫', href: '/douban?type=anime' },
  { label: '日本動畫', href: '/douban?type=anime&sub=anime_jp' },
  { label: '熱門韓劇', href: '/douban?type=tv&sub=tv_korean' },
  { label: '熱門日劇', href: '/douban?type=tv&sub=tv_japanese' },
  { label: '歐美影集', href: '/douban?type=tv&sub=tv_american' },
  { label: '華語電影', href: '/douban?type=movie&sub=%E5%8D%8E%E8%AF%AD' },
  {
    label: '高分電影',
    href: '/douban?type=movie&cat=%E8%B1%86%E7%93%A3%E9%AB%98%E5%88%86',
  },
  { label: '熱門綜藝', href: '/douban?type=show' },
];

type FavoriteItem = {
  id: string;
  source: string;
  title: string;
  year?: string;
  poster: string;
  episodes: number;
  source_name: string;
  currentEpisode?: number;
  search_title?: string;
};

function HomeClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialTab =
    searchParams.get('tab') === 'favorites' ? 'favorites' : 'home';

  const [activeTab, setActiveTab] = useState<'home' | 'favorites'>(initialTab);
  const [hotAnime, setHotAnime] = useState<DoubanItem[]>([]);
  const [hotTvShows, setHotTvShows] = useState<DoubanItem[]>([]);
  const [hotMovies, setHotMovies] = useState<DoubanItem[]>([]);
  const [hotShows, setHotShows] = useState<DoubanItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [heroIndex, setHeroIndex] = useState(0);

  const { announcement } = useSite();
  const [showAnnouncement, setShowAnnouncement] = useState(false);
  const [favoriteItems, setFavoriteItems] = useState<FavoriteItem[]>([]);

  useEffect(() => {
    const tabParam = searchParams.get('tab');
    setActiveTab(tabParam === 'favorites' ? 'favorites' : 'home');
  }, [searchParams]);

  useEffect(() => {
    if (typeof window !== 'undefined' && announcement) {
      const hasSeenAnnouncement = localStorage.getItem('hasSeenAnnouncement');
      if (hasSeenAnnouncement !== announcement) {
        setShowAnnouncement(true);
      }
    }
  }, [announcement]);

  useEffect(() => {
    const fetchHomeData = async () => {
      try {
        setLoading(true);
        const [animeData, tvData, movieData, showData] = await Promise.all([
          getDoubanCategories({
            kind: 'tv',
            category: 'tv',
            type: 'tv_animation',
            pageLimit: 18,
          }),
          getDoubanCategories({
            kind: 'tv',
            category: 'tv',
            type: 'tv',
            pageLimit: 18,
          }),
          getDoubanCategories({
            kind: 'movie',
            category: '热门',
            type: '全部',
            pageLimit: 18,
          }),
          getDoubanCategories({
            kind: 'tv',
            category: 'show',
            type: 'show',
            pageLimit: 18,
          }),
        ]);

        if (animeData.code === 200) setHotAnime(animeData.list);
        if (tvData.code === 200) setHotTvShows(tvData.list);
        if (movieData.code === 200) setHotMovies(movieData.list);
        if (showData.code === 200) setHotShows(showData.list);
      } catch (error) {
        console.error('取得首頁片單失敗:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchHomeData();
  }, []);

  // 精選輪播項目（取動漫與戲劇、電影的高分熱門前 5 部）
  const featuredItems = useMemo(() => {
    const pool = [
      ...hotAnime
        .slice(0, 2)
        .map((item) => ({ ...item, badge: '熱門動漫', stype: '' })),
      ...hotTvShows
        .slice(0, 2)
        .map((item) => ({ ...item, badge: '人氣戲劇', stype: '' })),
      ...hotMovies
        .slice(0, 1)
        .map((item) => ({ ...item, badge: '精選電影', stype: 'movie' })),
    ];
    return pool;
  }, [hotAnime, hotTvShows, hotMovies]);

  useEffect(() => {
    if (featuredItems.length <= 1) return;
    const timer = setInterval(() => {
      setHeroIndex((prev) => (prev + 1) % featuredItems.length);
    }, 7000);
    return () => clearInterval(timer);
  }, [featuredItems.length]);

  const currentHero = featuredItems[heroIndex] || featuredItems[0];

  const updateFavoriteItems = async (allFavorites: Record<string, any>) => {
    const allPlayRecords = await getAllPlayRecords();
    const sorted = Object.entries(allFavorites)
      .sort(([, a], [, b]) => b.save_time - a.save_time)
      .map(([key, fav]) => {
        const plusIndex = key.indexOf('+');
        const source = key.slice(0, plusIndex);
        const id = key.slice(plusIndex + 1);
        const playRecord = allPlayRecords[key];

        return {
          id,
          source,
          title: fav.title,
          year: fav.year,
          poster: fav.cover,
          episodes: fav.total_episodes,
          source_name: fav.source_name,
          currentEpisode: playRecord?.index,
          search_title: fav?.search_title,
        } as FavoriteItem;
      });
    setFavoriteItems(sorted);
  };

  useEffect(() => {
    if (activeTab !== 'favorites') return;

    const loadFavorites = async () => {
      const allFavorites = await getAllFavorites();
      await updateFavoriteItems(allFavorites);
    };

    loadFavorites();

    const unsubscribe = subscribeToDataUpdates(
      'favoritesUpdated',
      (newFavorites: Record<string, any>) => {
        updateFavoriteItems(newFavorites);
      }
    );

    return unsubscribe;
  }, [activeTab]);

  const handleTabSwitch = (nextTab: 'home' | 'favorites') => {
    setActiveTab(nextTab);
    router.replace(nextTab === 'favorites' ? '/?tab=favorites' : '/', {
      scroll: false,
    });
  };

  const handleCloseAnnouncement = (msg: string) => {
    setShowAnnouncement(false);
    localStorage.setItem('hasSeenAnnouncement', msg);
  };

  const renderSection = (
    title: string,
    href: string,
    items: DoubanItem[],
    Icon: React.ElementType,
    cardType = ''
  ) => (
    <section className='mb-10'>
      <div className='mb-4 flex items-center justify-between'>
        <div className='flex items-center gap-2'>
          <span className='h-5 w-1 rounded-full bg-rose-500' />
          <Icon className='h-4 w-4 text-rose-500' />
          <h2 className='text-lg sm:text-xl font-bold text-slate-900 dark:text-white'>
            {title}
          </h2>
        </div>
        <Link
          href={href}
          className='inline-flex items-center gap-0.5 rounded-lg px-2.5 py-1 text-xs sm:text-sm font-medium text-slate-500 hover:bg-slate-200/60 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-white/[0.07] dark:hover:text-rose-400 transition-colors'
        >
          <span>查看全部</span>
          <ChevronRight className='h-4 w-4' />
        </Link>
      </div>

      <ScrollableRow>
        {loading
          ? Array.from({ length: 8 }).map((_, idx) => (
              <div key={idx} className='w-32 flex-shrink-0 sm:w-40 md:w-44'>
                <div className='aspect-[2/3] w-full rounded-xl cinema-skeleton' />
                <div className='mt-2 h-4 w-4/5 rounded cinema-skeleton' />
                <div className='mt-1.5 h-3 w-1/2 rounded cinema-skeleton opacity-70' />
              </div>
            ))
          : items.map((item, idx) => (
              <div
                key={`${item.id}-${idx}`}
                className='w-32 flex-shrink-0 sm:w-40 md:w-44'
              >
                <VideoCard
                  from='douban'
                  title={item.title}
                  poster={item.poster}
                  douban_id={item.id}
                  rate={item.rate}
                  year={item.year}
                  region={item.region}
                  subtitle={item.subtitle}
                  episodes_info={item.episodes_info}
                  type={cardType}
                />
              </div>
            ))}
      </ScrollableRow>
    </section>
  );

  const heroPosterSrc = currentHero?.poster
    ? currentHero.poster.startsWith('data:')
      ? currentHero.poster
      : processImageUrl(currentHero.poster)
    : '';

  return (
    <PageLayout
      activePath={activeTab === 'favorites' ? '/?tab=favorites' : '/'}
    >
      <div className='px-3 py-4 sm:px-6 lg:px-8 sm:py-6'>
        {/* 行動版與桌機版通用首頁/收藏切換 */}
        <div className='mb-5 flex items-center justify-between gap-3'>
          <div className='inline-flex rounded-xl border border-slate-200/80 bg-white/80 p-1 shadow-sm dark:border-white/10 dark:bg-[#13161d]'>
            <button
              type='button'
              onClick={() => handleTabSwitch('home')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs sm:text-sm font-semibold transition-all ${
                activeTab === 'home'
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              <Compass className='h-3.5 w-3.5' />
              <span>探索片庫</span>
            </button>
            <button
              type='button'
              onClick={() => handleTabSwitch('favorites')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs sm:text-sm font-semibold transition-all ${
                activeTab === 'favorites'
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              <Heart className='h-3.5 w-3.5' />
              <span>我的收藏</span>
            </button>
          </div>

          <span className='hidden items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-600 sm:inline-flex dark:text-emerald-400'>
            <ShieldCheck className='h-3.5 w-3.5' />
            純淨無廣告串流
          </span>
        </div>

        {activeTab === 'favorites' ? (
          <section className='mb-10'>
            <div className='mb-5 flex items-center justify-between'>
              <div className='flex items-center gap-2'>
                <span className='h-5 w-1 rounded-full bg-rose-500' />
                <h1 className='text-xl sm:text-2xl font-bold text-slate-900 dark:text-white'>
                  我的收藏清單
                </h1>
                {favoriteItems.length > 0 && (
                  <span className='rounded-full bg-slate-200/80 px-2.5 py-0.5 text-xs font-medium text-slate-600 dark:bg-white/10 dark:text-slate-300'>
                    {favoriteItems.length} 部
                  </span>
                )}
              </div>
              {favoriteItems.length > 0 && (
                <button
                  type='button'
                  className='inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium text-slate-500 hover:bg-slate-200/70 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-rose-400 transition-colors'
                  onClick={async () => {
                    await clearAllFavorites();
                    setFavoriteItems([]);
                  }}
                >
                  <Trash2 className='h-3.5 w-3.5' />
                  清空收藏
                </button>
              )}
            </div>

            {favoriteItems.length > 0 ? (
              <div className='grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-x-3 gap-y-6 sm:gap-x-4 sm:gap-y-7'>
                {favoriteItems.map((item) => (
                  <VideoCard
                    key={`${item.id}-${item.source}`}
                    query={item.search_title}
                    {...item}
                    from='favorite'
                    type={item.episodes > 1 ? 'tv' : ''}
                  />
                ))}
              </div>
            ) : (
              <div className='my-10 rounded-2xl border border-dashed border-slate-300 bg-white/60 px-6 py-16 text-center dark:border-white/10 dark:bg-[#13161d]/60'>
                <Heart className='mx-auto mb-3 h-10 w-10 text-slate-300 dark:text-slate-600' />
                <p className='text-base font-semibold text-slate-800 dark:text-slate-200'>
                  目前尚未收藏任何影片
                </p>
                <p className='mt-1 text-xs text-slate-500 dark:text-slate-400'>
                  在播放頁面點擊愛心即可將喜愛的動漫與戲劇加入收藏
                </p>
                <Link
                  href='/douban?type=anime'
                  className='mt-5 inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-500 transition-colors'
                >
                  瀏覽熱門動漫片庫
                </Link>
              </div>
            )}
          </section>
        ) : (
          <>
            {/* 劇院焦點橫幅 Hero Spotlight */}
            {currentHero && (
              <section className='relative mb-6 overflow-hidden rounded-2xl border border-slate-200/80 bg-[#111520] text-white shadow-xl dark:border-white/[0.08]'>
                {/* 氛圍背景模糊圖 */}
                {heroPosterSrc && (
                  <div className='pointer-events-none absolute inset-0'>
                    <Image
                      src={heroPosterSrc}
                      alt=''
                      fill
                      className='scale-110 object-cover opacity-30 blur-2xl'
                      referrerPolicy='no-referrer'
                      priority
                    />
                    <div className='absolute inset-0 bg-gradient-to-r from-[#0b0d11]/95 via-[#0b0d11]/75 to-[#0b0d11]/45' />
                  </div>
                )}

                <div className='relative z-10 flex flex-col justify-between gap-6 p-5 sm:flex-row sm:items-center sm:p-7 lg:p-9'>
                  <div className='max-w-2xl space-y-3'>
                    <div className='flex flex-wrap items-center gap-2 text-xs font-medium'>
                      <span className='rounded-md bg-rose-600 px-2 py-0.5 font-semibold text-white'>
                        {currentHero.badge}
                      </span>
                      {currentHero.rate && (
                        <span className='inline-flex items-center gap-1 rounded-md bg-white/10 px-2 py-0.5 text-amber-400 backdrop-blur-md'>
                          <Star className='h-3 w-3 fill-amber-400' />
                          {currentHero.rate}
                        </span>
                      )}
                      {currentHero.year && (
                        <span className='rounded-md bg-white/10 px-2 py-0.5 text-slate-200'>
                          {currentHero.year}
                        </span>
                      )}
                      {currentHero.episodes_info && (
                        <span className='rounded-md bg-white/10 px-2 py-0.5 text-slate-200'>
                          {currentHero.episodes_info}
                        </span>
                      )}
                    </div>

                    <h1 className='text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-white'>
                      {currentHero.title}
                    </h1>

                    {currentHero.subtitle && (
                      <p className='line-clamp-2 text-xs sm:text-sm text-slate-300'>
                        {currentHero.subtitle}
                      </p>
                    )}

                    <div className='flex flex-wrap items-center gap-2.5 pt-2'>
                      <Link
                        href={`/play?title=${encodeURIComponent(
                          currentHero.title
                        )}${
                          currentHero.year ? `&year=${currentHero.year}` : ''
                        }${
                          currentHero.stype ? `&stype=${currentHero.stype}` : ''
                        }`}
                        className='inline-flex items-center gap-2 rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-rose-600/30 hover:bg-rose-500 transition-colors'
                      >
                        <Play className='h-4 w-4 fill-white' />
                        立即無廣告觀看
                      </Link>
                      <Link
                        href='/douban?type=anime'
                        className='inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-4 py-2.5 text-sm font-medium text-white backdrop-blur-md hover:bg-white/20 transition-colors'
                      >
                        <Sparkles className='h-4 w-4' />
                        瀏覽動漫列表
                      </Link>
                      <Link
                        href='/douban?type=tv'
                        className='hidden items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-4 py-2.5 text-sm font-medium text-white backdrop-blur-md hover:bg-white/20 transition-colors sm:inline-flex'
                      >
                        <Tv className='h-4 w-4' />
                        瀏覽戲劇列表
                      </Link>
                    </div>

                    {/* 輪播切換指示點 */}
                    {featuredItems.length > 1 && (
                      <div className='flex items-center gap-1.5 pt-2'>
                        {featuredItems.map((item, idx) => (
                          <button
                            key={item.id + idx}
                            type='button'
                            onClick={() => setHeroIndex(idx)}
                            aria-label={`切換焦點推薦 ${item.title}`}
                            className={`h-1.5 rounded-full transition-all duration-300 ${
                              idx === heroIndex
                                ? 'w-6 bg-rose-500'
                                : 'w-2 bg-white/30 hover:bg-white/55'
                            }`}
                          />
                        ))}
                      </div>
                    )}
                  </div>

                  {/* 桌機版右側立體海報 */}
                  {heroPosterSrc && (
                    <div className='relative hidden h-56 w-36 flex-shrink-0 overflow-hidden rounded-xl border border-white/15 shadow-2xl sm:block lg:h-64 lg:w-44'>
                      <Image
                        src={heroPosterSrc}
                        alt={currentHero.title}
                        fill
                        className='object-cover'
                        referrerPolicy='no-referrer'
                      />
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* 快速分類入口列（參考 mvffm.net 直覺跳轉） */}
            <div className='mb-8 flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide'>
              {QUICK_SHORTCUTS.map((shortcut) => (
                <Link
                  key={shortcut.href}
                  href={shortcut.href}
                  className='flex-shrink-0 rounded-xl border border-slate-200/80 bg-white/80 px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-700 hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-600 dark:border-white/[0.08] dark:bg-[#13161d] dark:text-slate-200 dark:hover:border-rose-500/40 dark:hover:bg-rose-500/15 dark:hover:text-rose-400 transition-colors'
                >
                  {shortcut.label}
                </Link>
              ))}
            </div>

            {/* 繼續觀看 */}
            <ContinueWatching />

            {/* 四大精選分類橫列 */}
            {renderSection(
              '熱門動漫',
              '/douban?type=anime',
              hotAnime,
              Sparkles
            )}
            {renderSection('熱門戲劇', '/douban?type=tv', hotTvShows, Tv)}
            {renderSection(
              '熱門電影',
              '/douban?type=movie',
              hotMovies,
              Film,
              'movie'
            )}
            {renderSection('熱門綜藝', '/douban?type=show', hotShows, Tv2)}
          </>
        )}
      </div>

      {/* 站點公告對話框（可永久關閉，無任何廣告） */}
      {announcement && showAnnouncement && (
        <div className='fixed inset-0 z-[1000] flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm'>
          <div className='w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-white/10 dark:bg-[#13161d]'>
            <h3 className='text-lg font-bold text-slate-900 dark:text-white'>
              使用說明
            </h3>
            <div className='mt-4 rounded-xl border border-slate-200/80 bg-slate-50 p-4 dark:border-white/[0.08] dark:bg-white/[0.03]'>
              <p className='text-sm leading-relaxed text-slate-600 dark:text-slate-300'>
                {announcement}
              </p>
            </div>
            <button
              type='button'
              onClick={() => handleCloseAnnouncement(announcement)}
              className='mt-5 w-full rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-rose-600/20 hover:bg-rose-500 transition-colors'
            >
              開始觀看
            </button>
          </div>
        </div>
      )}
    </PageLayout>
  );
}

export default function Home() {
  return (
    <Suspense>
      <HomeClient />
    </Suspense>
  );
}
