'use client';

import { Film, Home, Search, Sparkles, Tv } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';

interface MobileBottomNavProps {
  activePath?: string;
}

const MobileBottomNav = ({ activePath }: MobileBottomNavProps) => {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const currentActive = (() => {
    if (activePath) return decodeURIComponent(activePath);
    const qs = searchParams.toString();
    return decodeURIComponent(qs ? `${pathname}?${qs}` : pathname);
  })();

  const navItems = [
    { icon: Home, label: '首頁', href: '/' },
    { icon: Tv, label: '戲劇', href: '/douban?type=tv' },
    { icon: Sparkles, label: '動漫', href: '/douban?type=anime' },
    { icon: Film, label: '電影', href: '/douban?type=movie' },
    { icon: Search, label: '搜尋', href: '/search' },
  ];

  const isActive = (href: string) => {
    if (href === '/') {
      return currentActive === '/' || currentActive.startsWith('/?tab=');
    }
    if (href === '/search') {
      return currentActive.startsWith('/search');
    }
    const typeMatch = href.match(/type=([^&]+)/)?.[1];
    return (
      currentActive === href ||
      (currentActive.startsWith('/douban') &&
        Boolean(typeMatch) &&
        currentActive.includes(`type=${typeMatch}`))
    );
  };

  return (
    <nav
      aria-label='行動版底部導覽列'
      className='fixed bottom-0 left-0 right-0 z-[600] border-t border-slate-200/80 bg-white/95 backdrop-blur-xl md:hidden dark:border-white/[0.08] dark:bg-[#0b0d11]/95'
      style={{
        paddingBottom: 'env(safe-area-inset-bottom)',
      }}
    >
      <ul className='grid grid-cols-5 items-center'>
        {navItems.map((item) => {
          const active = isActive(item.href);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                className='flex h-14 w-full flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors'
              >
                <item.icon
                  className={`h-5 w-5 transition-transform duration-200 ${
                    active
                      ? 'scale-105 text-rose-600 dark:text-rose-400'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                />
                <span
                  className={
                    active
                      ? 'text-rose-600 dark:text-rose-400'
                      : 'text-slate-500 dark:text-slate-400'
                  }
                >
                  {item.label}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};

export default MobileBottomNav;
