'use client';

import { RefreshCw, WifiOff } from 'lucide-react';
import Link from 'next/link';

export default function OfflinePage() {
  return (
    <div className='flex min-h-screen flex-col items-center justify-center bg-[#0b0d11] px-6 text-center text-slate-100'>
      <div className='flex h-20 w-20 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-500 shadow-lg'>
        <WifiOff className='h-10 w-10' />
      </div>
      <h1 className='mt-6 text-2xl font-bold tracking-tight text-white'>
        目前處於離線狀態
      </h1>
      <p className='mt-2 max-w-sm text-sm leading-relaxed text-slate-400'>
        請確認您的網路連線是否正常。恢復連線後，點擊下方按鈕即可繼續無廣告觀看影片。
      </p>
      <div className='mt-7 flex items-center gap-3'>
        <button
          type='button'
          onClick={() => window.location.reload()}
          className='inline-flex items-center gap-2 rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-rose-500 transition-colors'
        >
          <RefreshCw className='h-4 w-4' />
          重新整理
        </button>
        <Link
          href='/'
          className='rounded-xl border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-medium text-slate-200 hover:bg-white/10 transition-colors'
        >
          回到首頁
        </Link>
      </div>
    </div>
  );
}
