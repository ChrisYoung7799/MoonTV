/* eslint-disable @typescript-eslint/no-explicit-any */

'use client';

import { Settings, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

export const SettingsButton: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [defaultAggregateSearch, setDefaultAggregateSearch] = useState(true);
  const [doubanProxyUrl, setDoubanProxyUrl] = useState('');
  const [imageProxyUrl, setImageProxyUrl] = useState('');
  const [enableOptimization, setEnableOptimization] = useState(true);
  const [enableImageProxy, setEnableImageProxy] = useState(false);
  const [enableBlockAd, setEnableBlockAd] = useState(true);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedAggregateSearch = localStorage.getItem(
        'defaultAggregateSearch'
      );
      if (savedAggregateSearch !== null) {
        setDefaultAggregateSearch(JSON.parse(savedAggregateSearch));
      }

      const savedDoubanProxyUrl = localStorage.getItem('doubanProxyUrl');
      if (savedDoubanProxyUrl !== null) {
        setDoubanProxyUrl(savedDoubanProxyUrl);
      }

      const savedEnableImageProxy = localStorage.getItem('enableImageProxy');
      const defaultImageProxy =
        (window as any).RUNTIME_CONFIG?.IMAGE_PROXY || '';
      if (savedEnableImageProxy !== null) {
        setEnableImageProxy(JSON.parse(savedEnableImageProxy));
      } else if (defaultImageProxy) {
        setEnableImageProxy(true);
      }

      const savedImageProxyUrl = localStorage.getItem('imageProxyUrl');
      if (savedImageProxyUrl !== null) {
        setImageProxyUrl(savedImageProxyUrl);
      } else if (defaultImageProxy) {
        setImageProxyUrl(defaultImageProxy);
      }

      const savedEnableOptimization =
        localStorage.getItem('enableOptimization');
      if (savedEnableOptimization !== null) {
        setEnableOptimization(JSON.parse(savedEnableOptimization));
      }

      const savedBlockAd = localStorage.getItem('enable_blockad');
      if (savedBlockAd !== null) {
        setEnableBlockAd(savedBlockAd === 'true');
      }
    }
  }, []);

  const handleAggregateToggle = (value: boolean) => {
    setDefaultAggregateSearch(value);
    if (typeof window !== 'undefined') {
      localStorage.setItem('defaultAggregateSearch', JSON.stringify(value));
    }
  };

  const handleDoubanProxyUrlChange = (value: string) => {
    setDoubanProxyUrl(value);
    if (typeof window !== 'undefined') {
      localStorage.setItem('doubanProxyUrl', value);
    }
  };

  const handleImageProxyUrlChange = (value: string) => {
    setImageProxyUrl(value);
    if (typeof window !== 'undefined') {
      localStorage.setItem('imageProxyUrl', value);
    }
  };

  const handleOptimizationToggle = (value: boolean) => {
    setEnableOptimization(value);
    if (typeof window !== 'undefined') {
      localStorage.setItem('enableOptimization', JSON.stringify(value));
    }
  };

  const handleImageProxyToggle = (value: boolean) => {
    setEnableImageProxy(value);
    if (typeof window !== 'undefined') {
      localStorage.setItem('enableImageProxy', JSON.stringify(value));
    }
  };

  const handleBlockAdToggle = (value: boolean) => {
    setEnableBlockAd(value);
    if (typeof window !== 'undefined') {
      localStorage.setItem('enable_blockad', String(value));
    }
  };

  const handleResetSettings = () => {
    const defaultImageProxy = (window as any).RUNTIME_CONFIG?.IMAGE_PROXY || '';

    setDefaultAggregateSearch(true);
    setEnableOptimization(true);
    setEnableBlockAd(true);
    setDoubanProxyUrl('');
    setEnableImageProxy(!!defaultImageProxy);
    setImageProxyUrl(defaultImageProxy);

    if (typeof window !== 'undefined') {
      localStorage.setItem('defaultAggregateSearch', JSON.stringify(true));
      localStorage.setItem('enableOptimization', JSON.stringify(true));
      localStorage.setItem('enable_blockad', 'true');
      localStorage.setItem('doubanProxyUrl', '');
      localStorage.setItem(
        'enableImageProxy',
        JSON.stringify(!!defaultImageProxy)
      );
      localStorage.setItem('imageProxyUrl', defaultImageProxy);
    }
  };

  const settingsPanel = (
    <>
      <div
        className='fixed inset-0 z-[1000] bg-black/65 backdrop-blur-sm'
        onClick={() => setIsOpen(false)}
      />

      <div
        role='dialog'
        aria-modal='true'
        aria-labelledby='settings-modal-title'
        className='fixed left-1/2 top-1/2 z-[1001] max-h-[85vh] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-white/10 dark:bg-[#13161d]'
      >
        <div className='mb-6 flex items-center justify-between'>
          <div className='flex items-center gap-3'>
            <h3
              id='settings-modal-title'
              className='text-lg font-bold text-slate-900 dark:text-white'
            >
              播放與瀏覽設定
            </h3>
            <button
              onClick={handleResetSettings}
              className='rounded-lg border border-rose-200 px-2 py-0.5 text-xs font-medium text-rose-600 hover:bg-rose-50 dark:border-rose-500/30 dark:text-rose-400 dark:hover:bg-rose-500/10 transition-colors'
              title='重設為預設值'
            >
              重設
            </button>
          </div>
          <button
            onClick={() => setIsOpen(false)}
            className='flex h-8 w-8 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-white transition-colors'
            aria-label='關閉設定'
          >
            <X className='h-4 w-4' />
          </button>
        </div>

        <div className='space-y-5'>
          {/* 無廣告片段濾淨 */}
          <div className='flex items-center justify-between gap-4'>
            <div>
              <h4 className='text-sm font-medium text-slate-800 dark:text-slate-100'>
                智慧過濾插播廣告
              </h4>
              <p className='mt-0.5 text-xs text-slate-500 dark:text-slate-400'>
                播放 M3U8 串流時自動移除切片穿插廣告
              </p>
            </div>
            <label className='flex cursor-pointer items-center'>
              <div className='relative'>
                <input
                  type='checkbox'
                  className='peer sr-only'
                  checked={enableBlockAd}
                  onChange={(e) => handleBlockAdToggle(e.target.checked)}
                />
                <div className='h-6 w-11 rounded-full bg-slate-300 transition-colors peer-checked:bg-rose-600 dark:bg-slate-700'></div>
                <div className='absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform peer-checked:translate-x-5'></div>
              </div>
            </label>
          </div>

          {/* 預設聚合搜尋結果 */}
          <div className='flex items-center justify-between gap-4'>
            <div>
              <h4 className='text-sm font-medium text-slate-800 dark:text-slate-100'>
                預設聚合搜尋結果
              </h4>
              <p className='mt-0.5 text-xs text-slate-500 dark:text-slate-400'>
                依片名與年份整合多個來源，介面更整潔
              </p>
            </div>
            <label className='flex cursor-pointer items-center'>
              <div className='relative'>
                <input
                  type='checkbox'
                  className='peer sr-only'
                  checked={defaultAggregateSearch}
                  onChange={(e) => handleAggregateToggle(e.target.checked)}
                />
                <div className='h-6 w-11 rounded-full bg-slate-300 transition-colors peer-checked:bg-rose-600 dark:bg-slate-700'></div>
                <div className='absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform peer-checked:translate-x-5'></div>
              </div>
            </label>
          </div>

          {/* 優選與測速 */}
          <div className='flex items-center justify-between gap-4'>
            <div>
              <h4 className='text-sm font-medium text-slate-800 dark:text-slate-100'>
                啟用自動優選與測速
              </h4>
              <p className='mt-0.5 text-xs text-slate-500 dark:text-slate-400'>
                自動挑選高畫質與低延遲的串流線路
              </p>
            </div>
            <label className='flex cursor-pointer items-center'>
              <div className='relative'>
                <input
                  type='checkbox'
                  className='peer sr-only'
                  checked={enableOptimization}
                  onChange={(e) => handleOptimizationToggle(e.target.checked)}
                />
                <div className='h-6 w-11 rounded-full bg-slate-300 transition-colors peer-checked:bg-rose-600 dark:bg-slate-700'></div>
                <div className='absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform peer-checked:translate-x-5'></div>
              </div>
            </label>
          </div>

          {/* 片庫資料代理 */}
          <div className='space-y-2 border-t border-slate-200/80 pt-4 dark:border-white/[0.08]'>
            <div>
              <h4 className='text-sm font-medium text-slate-800 dark:text-slate-100'>
                豆瓣片庫代理網址
              </h4>
              <p className='mt-0.5 text-xs text-slate-500 dark:text-slate-400'>
                留空則使用伺服器 API；若遇限流可填入自訂代理前綴
              </p>
            </div>
            <input
              type='text'
              className='w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-500/20 dark:border-white/10 dark:bg-[#1b202a] dark:text-slate-100 dark:placeholder-slate-500'
              placeholder='例如：https://proxy.example.com/fetch?url='
              value={doubanProxyUrl}
              onChange={(e) => handleDoubanProxyUrlChange(e.target.value)}
            />
          </div>

          {/* 圖片代理開關 */}
          <div className='flex items-center justify-between gap-4'>
            <div>
              <h4 className='text-sm font-medium text-slate-800 dark:text-slate-100'>
                啟用海報圖片代理
              </h4>
              <p className='mt-0.5 text-xs text-slate-500 dark:text-slate-400'>
                開啟後所有海報圖片將透過代理伺服器載入
              </p>
            </div>
            <label className='flex cursor-pointer items-center'>
              <div className='relative'>
                <input
                  type='checkbox'
                  className='peer sr-only'
                  checked={enableImageProxy}
                  onChange={(e) => handleImageProxyToggle(e.target.checked)}
                />
                <div className='h-6 w-11 rounded-full bg-slate-300 transition-colors peer-checked:bg-rose-600 dark:bg-slate-700'></div>
                <div className='absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform peer-checked:translate-x-5'></div>
              </div>
            </label>
          </div>

          {/* 圖片代理網址 */}
          <div className='space-y-2'>
            <input
              type='text'
              className={`w-full rounded-xl border px-3 py-2 text-sm focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-500/20 transition-colors ${
                enableImageProxy
                  ? 'border-slate-300 bg-white text-slate-900 placeholder-slate-400 dark:border-white/10 dark:bg-[#1b202a] dark:text-slate-100 dark:placeholder-slate-500'
                  : 'cursor-not-allowed border-slate-200 bg-slate-50 text-slate-400 placeholder-slate-400 dark:border-white/[0.06] dark:bg-white/[0.03] dark:text-slate-500'
              }`}
              placeholder='例如：https://imageproxy.example.com/?url='
              value={imageProxyUrl}
              onChange={(e) => handleImageProxyUrlChange(e.target.value)}
              disabled={!enableImageProxy}
            />
          </div>
        </div>

        <div className='mt-6 border-t border-slate-200/80 pt-4 dark:border-white/[0.08]'>
          <p className='text-center text-xs text-slate-500 dark:text-slate-400'>
            所有偏好設定皆儲存於您的本機瀏覽器中
          </p>
        </div>
      </div>
    </>
  );

  return (
    <>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className='flex h-9 w-9 items-center justify-center rounded-full text-slate-600 hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white transition-colors'
        aria-label='開啟設定'
        title='播放與瀏覽設定'
      >
        <Settings className='h-[18px] w-[18px]' />
      </button>

      {isOpen && mounted && createPortal(settingsPanel, document.body)}
    </>
  );
};
