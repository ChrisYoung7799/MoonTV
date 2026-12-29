'use client';

import {
  Download,
  MonitorSmartphone,
  PlusSquare,
  Share,
  X,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

import { useSite } from './SiteProvider';

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed';
    platform: string;
  }>;
  prompt(): Promise<void>;
}

// 全域快取 beforeinstallprompt 事件，避免多元件重複監聽或遺漏
let cachedDeferredPrompt: BeforeInstallPromptEvent | null = null;
const promptListeners = new Set<
  (event: BeforeInstallPromptEvent | null) => void
>();

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e: Event) => {
    e.preventDefault();
    cachedDeferredPrompt = e as BeforeInstallPromptEvent;
    promptListeners.forEach((cb) => cb(cachedDeferredPrompt));
  });

  window.addEventListener('appinstalled', () => {
    cachedDeferredPrompt = null;
    promptListeners.forEach((cb) => cb(null));
  });
}

function usePwaInstall() {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(cachedDeferredPrompt);
  const [isStandalone, setIsStandalone] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);

    const checkStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone ===
        true;
    setIsStandalone(checkStandalone);

    const ua = window.navigator.userAgent.toLowerCase();
    const iosDevice =
      /iphone|ipad|ipod/.test(ua) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    setIsIOS(iosDevice);

    const listener = (event: BeforeInstallPromptEvent | null) => {
      setDeferredPrompt(event);
    };
    promptListeners.add(listener);
    if (cachedDeferredPrompt) {
      setDeferredPrompt(cachedDeferredPrompt);
    }

    return () => {
      promptListeners.delete(listener);
    };
  }, []);

  const triggerNativeInstall = async (): Promise<boolean> => {
    if (!deferredPrompt) return false;
    await deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    if (choice.outcome === 'accepted') {
      cachedDeferredPrompt = null;
      setDeferredPrompt(null);
      return true;
    }
    return false;
  };

  return {
    mounted,
    isStandalone,
    isIOS,
    canNativeInstall: Boolean(deferredPrompt),
    triggerNativeInstall,
  };
}

interface PwaInstallModalProps {
  open: boolean;
  onClose: () => void;
  isIOS: boolean;
  canNativeInstall: boolean;
  onNativeInstall: () => void;
}

const PwaInstallModal: React.FC<PwaInstallModalProps> = ({
  open,
  onClose,
  isIOS,
  canNativeInstall,
  onNativeInstall,
}) => {
  const { siteName } = useSite();

  if (!open || typeof document === 'undefined') return null;

  return createPortal(
    <>
      <div
        className='fixed inset-0 z-[1000] bg-black/65 backdrop-blur-sm transition-opacity'
        onClick={onClose}
      />
      <div
        role='dialog'
        aria-modal='true'
        aria-labelledby='pwa-install-title'
        className='fixed left-1/2 top-1/2 z-[1001] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-white/10 dark:bg-[#13161d]'
      >
        <div className='flex items-start justify-between gap-4'>
          <div className='flex items-center gap-3'>
            <div className='flex h-11 w-11 items-center justify-center rounded-xl bg-rose-500/15 text-rose-500'>
              <MonitorSmartphone className='h-5 w-5' />
            </div>
            <div>
              <h3
                id='pwa-install-title'
                className='text-lg font-bold text-slate-900 dark:text-white'
              >
                安裝 {siteName} 至裝置
              </h3>
              <p className='text-xs text-slate-500 dark:text-slate-400'>
                全螢幕沉浸觀看、快速啟動、完全無廣告
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className='flex h-8 w-8 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-white transition-colors'
            aria-label='關閉視窗'
          >
            <X className='h-4 w-4' />
          </button>
        </div>

        <div className='mt-5 space-y-3 text-sm text-slate-600 dark:text-slate-300'>
          {canNativeInstall ? (
            <>
              <p className='leading-relaxed'>
                您的瀏覽器支援直接安裝 PWA 應用程式。點擊下方按鈕即可將{' '}
                {siteName} 加入桌面或主畫面，享有接近原生 App 的追劇體驗。
              </p>
              <button
                onClick={onNativeInstall}
                className='mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-rose-600/20 hover:bg-rose-500 transition-colors'
              >
                <Download className='h-4 w-4' />
                立即安裝至桌面／主畫面
              </button>
            </>
          ) : isIOS ? (
            <div className='space-y-3'>
              <p className='text-xs font-medium text-slate-500 dark:text-slate-400'>
                iPhone / iPad Safari 安裝步驟：
              </p>
              <ol className='space-y-2.5 rounded-xl border border-slate-200/80 bg-slate-50 p-3.5 text-sm dark:border-white/10 dark:bg-white/[0.03]'>
                <li className='flex items-start gap-2.5'>
                  <span className='flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-rose-500/15 text-xs font-bold text-rose-500'>
                    1
                  </span>
                  <span className='flex flex-wrap items-center gap-1'>
                    點擊 Safari 底部工具列的「分享」圖示
                    <Share className='inline h-4 w-4 text-sky-500' />
                  </span>
                </li>
                <li className='flex items-start gap-2.5'>
                  <span className='flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-rose-500/15 text-xs font-bold text-rose-500'>
                    2
                  </span>
                  <span className='flex flex-wrap items-center gap-1'>
                    向上滑動選單並點擊「加入主畫面」
                    <PlusSquare className='inline h-4 w-4 text-slate-500 dark:text-slate-300' />
                  </span>
                </li>
                <li className='flex items-start gap-2.5'>
                  <span className='flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-rose-500/15 text-xs font-bold text-rose-500'>
                    3
                  </span>
                  <span>點擊右上角「新增」即完成安裝</span>
                </li>
              </ol>
            </div>
          ) : (
            <div className='space-y-3'>
              <p className='text-xs font-medium text-slate-500 dark:text-slate-400'>
                桌面與 Android 瀏覽器安裝步驟：
              </p>
              <ol className='space-y-2.5 rounded-xl border border-slate-200/80 bg-slate-50 p-3.5 text-sm dark:border-white/10 dark:bg-white/[0.03]'>
                <li className='flex items-start gap-2.5'>
                  <span className='flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-rose-500/15 text-xs font-bold text-rose-500'>
                    1
                  </span>
                  <span>
                    電腦版 Chrome / Edge：點擊網址列右側的「安裝應用程式」圖示
                  </span>
                </li>
                <li className='flex items-start gap-2.5'>
                  <span className='flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-rose-500/15 text-xs font-bold text-rose-500'>
                    2
                  </span>
                  <span>
                    Android Chrome：點擊右上角「⋮」選單 →
                    選擇「安裝應用程式」或「加到主畫面」
                  </span>
                </li>
              </ol>
            </div>
          )}
        </div>
      </div>
    </>,
    document.body
  );
};

export const PwaInstallButton: React.FC<{ compact?: boolean }> = ({
  compact = false,
}) => {
  const {
    mounted,
    isStandalone,
    isIOS,
    canNativeInstall,
    triggerNativeInstall,
  } = usePwaInstall();
  const [modalOpen, setModalOpen] = useState(false);

  if (!mounted || isStandalone) return null;

  const handleClick = async () => {
    if (canNativeInstall) {
      const accepted = await triggerNativeInstall();
      if (!accepted) {
        setModalOpen(true);
      }
    } else {
      setModalOpen(true);
    }
  };

  return (
    <>
      <button
        onClick={handleClick}
        className={
          compact
            ? 'flex h-9 w-9 items-center justify-center rounded-full text-slate-600 hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white transition-colors'
            : 'inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-100/80 px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-600 dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-200 dark:hover:border-rose-500/40 dark:hover:bg-rose-500/15 dark:hover:text-rose-400 transition-colors'
        }
        aria-label='安裝應用程式'
        title='安裝為桌面／手機 App (PWA)'
      >
        <Download className={compact ? 'h-[18px] w-[18px]' : 'h-3.5 w-3.5'} />
        {!compact && <span>安裝 App</span>}
      </button>

      <PwaInstallModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        isIOS={isIOS}
        canNativeInstall={canNativeInstall}
        onNativeInstall={async () => {
          await triggerNativeInstall();
          setModalOpen(false);
        }}
      />
    </>
  );
};

export const PwaInstallBanner: React.FC = () => {
  const { siteName } = useSite();
  const {
    mounted,
    isStandalone,
    isIOS,
    canNativeInstall,
    triggerNativeInstall,
  } = usePwaInstall();
  const [dismissed, setDismissed] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const isDismissed = localStorage.getItem('pwa_banner_dismissed') === '1';
    setDismissed(isDismissed);
  }, []);

  if (!mounted || isStandalone || dismissed || (!canNativeInstall && !isIOS)) {
    return null;
  }

  const handleDismiss = () => {
    setDismissed(true);
    localStorage.setItem('pwa_banner_dismissed', '1');
  };

  return (
    <>
      <div className='fixed bottom-[4.5rem] left-3 right-3 z-[550] md:bottom-5 md:left-auto md:right-5 md:w-96'>
        <div className='flex items-center justify-between gap-3 rounded-2xl border border-slate-200/90 bg-white/95 p-3.5 shadow-xl backdrop-blur-xl dark:border-white/10 dark:bg-[#13161d]/95'>
          <div className='flex min-w-0 items-center gap-3'>
            <div className='flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-rose-500/15 text-rose-500'>
              <MonitorSmartphone className='h-5 w-5' />
            </div>
            <div className='min-w-0'>
              <p className='truncate text-sm font-semibold text-slate-900 dark:text-white'>
                將 {siteName} 加入主畫面
              </p>
              <p className='truncate text-xs text-slate-500 dark:text-slate-400'>
                全螢幕無廣告追劇，開啟更快速
              </p>
            </div>
          </div>
          <div className='flex flex-shrink-0 items-center gap-1.5'>
            <button
              onClick={async () => {
                if (canNativeInstall) {
                  await triggerNativeInstall();
                } else {
                  setModalOpen(true);
                }
              }}
              className='rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-500 transition-colors'
            >
              安裝
            </button>
            <button
              onClick={handleDismiss}
              className='flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-white/10 dark:hover:text-slate-200 transition-colors'
              aria-label='關閉提示'
            >
              <X className='h-4 w-4' />
            </button>
          </div>
        </div>
      </div>

      <PwaInstallModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        isIOS={isIOS}
        canNativeInstall={canNativeInstall}
        onNativeInstall={async () => {
          await triggerNativeInstall();
          setModalOpen(false);
        }}
      />
    </>
  );
};
