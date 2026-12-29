/* eslint-disable @typescript-eslint/no-explicit-any,react-hooks/exhaustive-deps */

'use client';

import { Moon, Sun } from 'lucide-react';
import { useTheme } from 'next-themes';
import { useEffect, useState } from 'react';

export function ThemeToggle() {
  const [mounted, setMounted] = useState(false);
  const { setTheme, resolvedTheme } = useTheme();

  const setThemeColor = (theme?: string) => {
    const color = theme === 'dark' ? '#0b0d11' : '#f8fafc';
    let meta = document.querySelector('meta[name="theme-color"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.setAttribute('name', 'theme-color');
      document.head.appendChild(meta);
    }
    meta.setAttribute('content', color);
  };

  useEffect(() => {
    setMounted(true);
    setThemeColor(resolvedTheme);
  }, [resolvedTheme]);

  if (!mounted) {
    return <div className='w-9 h-9' />;
  }

  const toggleTheme = () => {
    const targetTheme = resolvedTheme === 'dark' ? 'light' : 'dark';
    setThemeColor(targetTheme);
    if (!(document as any).startViewTransition) {
      setTheme(targetTheme);
      return;
    }

    (document as any).startViewTransition(() => {
      setTheme(targetTheme);
    });
  };

  const isDark = resolvedTheme === 'dark';

  return (
    <button
      onClick={toggleTheme}
      className='w-9 h-9 rounded-full flex items-center justify-center text-slate-600 hover:text-slate-900 hover:bg-slate-200/70 dark:text-slate-300 dark:hover:text-white dark:hover:bg-white/10 transition-colors'
      aria-label={isDark ? '切換為淺色模式' : '切換為深色劇院模式'}
      title={isDark ? '切換為淺色模式' : '切換為深色劇院模式'}
    >
      {isDark ? (
        <Sun className='w-[18px] h-[18px]' />
      ) : (
        <Moon className='w-[18px] h-[18px]' />
      )}
    </button>
  );
}
