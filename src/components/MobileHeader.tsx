'use client';

import { Clapperboard, Search } from 'lucide-react';
import Link from 'next/link';

import { BackButton } from './BackButton';
import { LogoutButton } from './LogoutButton';
import { PwaInstallButton } from './PwaInstallPrompt';
import { SettingsButton } from './SettingsButton';
import { useSite } from './SiteProvider';
import { ThemeToggle } from './ThemeToggle';

interface MobileHeaderProps {
  showBackButton?: boolean;
}

const MobileHeader = ({ showBackButton = false }: MobileHeaderProps) => {
  const { siteName } = useSite();

  return (
    <header
      className='sticky top-0 z-[500] w-full border-b border-slate-200/70 bg-white/85 backdrop-blur-xl md:hidden dark:border-white/[0.08] dark:bg-[#0b0d11]/90'
      style={{ paddingTop: 'env(safe-area-inset-top)' }}
    >
      <div className='flex h-14 items-center justify-between px-3'>
        {/* 左側：返回或品牌 Logo */}
        <div className='flex items-center gap-1.5'>
          {showBackButton ? (
            <BackButton />
          ) : (
            <Link href='/' className='flex items-center gap-2 select-none'>
              <div className='flex h-8 w-8 items-center justify-center rounded-lg bg-rose-600 text-white shadow-sm shadow-rose-600/25'>
                <Clapperboard className='h-4 w-4' />
              </div>
              <span className='text-lg font-bold tracking-tight text-slate-900 dark:text-white'>
                {siteName}
              </span>
            </Link>
          )}
        </div>

        {/* 若顯示返回按鈕，則將 Logo 置中 */}
        {showBackButton && (
          <Link
            href='/'
            className='absolute left-1/2 -translate-x-1/2 text-base font-bold tracking-tight text-slate-900 dark:text-white'
          >
            {siteName}
          </Link>
        )}

        {/* 右側操作按鈕 */}
        <div className='flex items-center gap-0.5'>
          <Link
            href='/search'
            className='flex h-9 w-9 items-center justify-center rounded-full text-slate-600 hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white transition-colors'
            aria-label='搜尋影片'
          >
            <Search className='h-[18px] w-[18px]' />
          </Link>
          <PwaInstallButton compact />
          <SettingsButton />
          <ThemeToggle />
          <LogoutButton />
        </div>
      </div>
    </header>
  );
};

export default MobileHeader;
