'use client';

import {
  Clapperboard,
  Film,
  Heart,
  Home,
  Search,
  Sparkles,
  Tv,
  Tv2,
  X,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import React, { useEffect, useRef, useState } from 'react';

import { LogoutButton } from './LogoutButton';
import { PwaInstallButton } from './PwaInstallPrompt';
import { SettingsButton } from './SettingsButton';
import { useSite } from './SiteProvider';
import { ThemeToggle } from './ThemeToggle';

interface TopNavbarProps {
  activePath?: string;
}

const NAV_ITEMS = [
  { label: '首頁', href: '/', icon: Home, match: (p: string) => p === '/' },
  {
    label: '戲劇',
    href: '/douban?type=tv',
    icon: Tv,
    match: (p: string) => p.includes('/douban') && p.includes('type=tv'),
  },
  {
    label: '動漫',
    href: '/douban?type=anime',
    icon: Sparkles,
    match: (p: string) => p.includes('/douban') && p.includes('type=anime'),
  },
  {
    label: '電影',
    href: '/douban?type=movie',
    icon: Film,
    match: (p: string) => p.includes('/douban') && p.includes('type=movie'),
  },
  {
    label: '綜藝',
    href: '/douban?type=show',
    icon: Tv2,
    match: (p: string) => p.includes('/douban') && p.includes('type=show'),
  },
  {
    label: '收藏',
    href: '/?tab=favorites',
    icon: Heart,
    match: (p: string) => p.includes('tab=favorites'),
  },
];

export const TopNavbar: React.FC<TopNavbarProps> = ({ activePath }) => {
  const { siteName } = useSite();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const searchInputRef = useRef<HTMLInputElement>(null);

  const [query, setQuery] = useState('');
  const [scrolled, setScrolled] = useState(false);

  const fullPath = (() => {
    if (activePath) return decodeURIComponent(activePath);
    const qs = searchParams.toString();
    return decodeURIComponent(qs ? `${pathname}?${qs}` : pathname);
  })();

  // 監聽頁面捲動，增強頂部導覽列玻璃質感
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // 按 `/` 快速聚焦搜尋框
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // 若在搜尋頁，同步搜尋字詞
  useEffect(() => {
    if (pathname === '/search') {
      setQuery(searchParams.get('q') || '');
    }
  }, [pathname, searchParams]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) {
      router.push('/search');
      return;
    }
    router.push(`/search?q=${encodeURIComponent(trimmed)}`);
  };

  return (
    <header
      className={`sticky top-0 z-[500] hidden w-full md:block transition-all duration-200 ${
        scrolled
          ? 'border-b border-slate-200/80 bg-white/90 shadow-sm backdrop-blur-xl dark:border-white/[0.08] dark:bg-[#0b0d11]/90'
          : 'border-b border-slate-200/50 bg-white/75 backdrop-blur-lg dark:border-white/[0.06] dark:bg-[#0b0d11]/75'
      }`}
    >
      <div className='mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-2 px-4 lg:gap-4 lg:px-8'>
        {/* 左側：品牌 Logo + 主導覽分類 */}
        <div className='flex min-w-0 items-center gap-3 lg:gap-6'>
          <Link
            href='/'
            className='group flex flex-shrink-0 items-center gap-2 select-none lg:gap-2.5'
          >
            <div className='flex h-8 w-8 items-center justify-center rounded-xl bg-rose-600 text-white shadow-md shadow-rose-600/25 transition-transform duration-200 group-hover:scale-105 lg:h-9 lg:w-9'>
              <Clapperboard className='h-4 w-4 lg:h-5 lg:w-5' />
            </div>
            <div className='flex flex-col leading-none'>
              <span className='text-base font-bold tracking-tight text-slate-900 lg:text-lg dark:text-white'>
                {siteName}
              </span>
              <span className='mt-0.5 hidden text-[10px] font-medium tracking-wider text-slate-500 xl:block dark:text-slate-400'>
                AD-FREE STREAM
              </span>
            </div>
          </Link>

          <nav
            aria-label='主導覽列'
            className='flex items-center gap-0.5 lg:gap-1'
          >
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isFavorites = item.href.includes('tab=favorites');
              const isHome = item.href === '/';
              const active = isHome
                ? fullPath === '/' && !fullPath.includes('tab=favorites')
                : isFavorites
                ? fullPath.includes('tab=favorites')
                : item.match(fullPath);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors whitespace-nowrap lg:px-3 ${
                    active
                      ? 'bg-rose-500/15 text-rose-600 dark:bg-rose-500/20 dark:text-rose-400'
                      : 'text-slate-600 hover:bg-slate-200/60 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/[0.07] dark:hover:text-white'
                  }`}
                >
                  <Icon className='hidden h-4 w-4 lg:block' />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* 右側：即時搜尋框 + PWA 安裝 + 設定 + 主題 + 登出 */}
        <div className='flex flex-shrink-0 items-center gap-1.5 lg:gap-2'>
          {/* 平板版緊湊搜尋圖示 */}
          <Link
            href='/search'
            aria-label='搜尋影片'
            title='搜尋影片'
            className='flex h-9 w-9 items-center justify-center rounded-full text-slate-600 hover:bg-slate-200/70 hover:text-slate-900 lg:hidden dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white transition-colors'
          >
            <Search className='h-[18px] w-[18px]' />
          </Link>

          {/* 桌機版內嵌搜尋框 */}
          <form
            onSubmit={handleSearchSubmit}
            className='relative hidden lg:block lg:w-52 xl:w-64'
          >
            <Search className='pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400' />
            <input
              ref={searchInputRef}
              type='text'
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder='搜尋動漫、戲劇、電影...'
              aria-label='搜尋影片'
              className='h-9 w-full rounded-full border border-slate-200 bg-slate-100/90 pl-9 pr-8 text-sm text-slate-900 placeholder-slate-400 transition-all focus:border-rose-500/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-rose-500/20 dark:border-white/10 dark:bg-[#13161d] dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-rose-500/60 dark:focus:bg-[#1b202a]'
            />
            {query ? (
              <button
                type='button'
                onClick={() => setQuery('')}
                className='absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-slate-400 hover:text-slate-700 dark:hover:text-white'
                aria-label='清除搜尋文字'
              >
                <X className='h-3.5 w-3.5' />
              </button>
            ) : (
              <kbd className='pointer-events-none absolute right-2.5 top-1/2 hidden -translate-y-1/2 rounded border border-slate-300/80 px-1.5 py-0.5 text-[10px] font-medium text-slate-400 xl:inline-block dark:border-white/15 dark:text-slate-500'>
                /
              </kbd>
            )}
          </form>

          <div className='xl:hidden'>
            <PwaInstallButton compact />
          </div>
          <div className='hidden xl:block'>
            <PwaInstallButton />
          </div>
          <SettingsButton />
          <ThemeToggle />
          <LogoutButton />
        </div>
      </div>
    </header>
  );
};

export default TopNavbar;
