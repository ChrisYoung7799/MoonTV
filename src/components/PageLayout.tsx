'use client';

import { ShieldCheck } from 'lucide-react';
import Link from 'next/link';
import { Suspense } from 'react';

import MobileBottomNav from './MobileBottomNav';
import MobileHeader from './MobileHeader';
import { PwaInstallBanner, PwaInstallButton } from './PwaInstallPrompt';
import { useSite } from './SiteProvider';
import TopNavbar from './TopNavbar';

interface PageLayoutProps {
  children: React.ReactNode;
  activePath?: string;
}

const PageLayout = ({ children, activePath = '/' }: PageLayoutProps) => {
  const { siteName } = useSite();

  return (
    <div className='flex min-h-screen w-full flex-col'>
      {/* 桌面與平板頂部導覽列 */}
      <Suspense fallback={<div className='hidden h-16 md:block' />}>
        <TopNavbar activePath={activePath} />
      </Suspense>

      {/* 手機版頂部導覽列 */}
      <MobileHeader showBackButton={['/play'].includes(activePath)} />

      {/* 主內容區域 */}
      <main className='mx-auto w-full max-w-[1440px] flex-1 pb-20 md:pb-10'>
        {children}
      </main>

      {/* 簡潔無廣告頁尾（桌面與平板） */}
      <footer className='hidden border-t border-slate-200/70 bg-white/50 py-6 md:block dark:border-white/[0.06] dark:bg-[#0b0d11]/60'>
        <div className='mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-4 text-xs text-slate-500 lg:px-8 dark:text-slate-400'>
          <div className='flex items-center gap-3'>
            <span className='font-semibold text-slate-700 dark:text-slate-200'>
              {siteName}
            </span>
            <span className='inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-600 dark:text-emerald-400'>
              <ShieldCheck className='h-3.5 w-3.5' />
              100% 無廣告串流體驗
            </span>
          </div>
          <div className='flex items-center gap-4'>
            <Link
              href='/douban?type=anime'
              className='hover:text-slate-900 dark:hover:text-white transition-colors'
            >
              動漫列表
            </Link>
            <Link
              href='/douban?type=tv'
              className='hover:text-slate-900 dark:hover:text-white transition-colors'
            >
              戲劇列表
            </Link>
            <Link
              href='/douban?type=movie'
              className='hover:text-slate-900 dark:hover:text-white transition-colors'
            >
              電影列表
            </Link>
            <Link
              href='/douban?type=show'
              className='hover:text-slate-900 dark:hover:text-white transition-colors'
            >
              綜藝節目
            </Link>
            <PwaInstallButton />
          </div>
        </div>
      </footer>

      {/* PWA 安裝引導橫幅 */}
      <PwaInstallBanner />

      {/* 手機版底部導覽列 */}
      <Suspense fallback={null}>
        <MobileBottomNav activePath={activePath} />
      </Suspense>
    </div>
  );
};

export default PageLayout;
