'use client';

import { ArrowLeft } from 'lucide-react';

export function BackButton() {
  return (
    <button
      onClick={() => window.history.back()}
      className='flex h-9 w-9 items-center justify-center rounded-full text-slate-600 hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white transition-colors'
      aria-label='返回上一頁'
      title='返回上一頁'
    >
      <ArrowLeft className='h-[18px] w-[18px]' />
    </button>
  );
}
