/* eslint-disable @typescript-eslint/no-explicit-any */

'use client';

import { Clapperboard, Lock, ShieldCheck } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';

import { useSite } from '@/components/SiteProvider';
import { ThemeToggle } from '@/components/ThemeToggle';

function LoginPageClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [shouldAskUsername, setShouldAskUsername] = useState(false);
  const [enableRegister, setEnableRegister] = useState(false);
  const { siteName } = useSite();

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const storageType = (window as any).RUNTIME_CONFIG?.STORAGE_TYPE;
      setShouldAskUsername(storageType && storageType !== 'localstorage');
      setEnableRegister(
        Boolean((window as any).RUNTIME_CONFIG?.ENABLE_REGISTER)
      );
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    if (!password || (shouldAskUsername && !username)) return;

    try {
      setLoading(true);
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          password,
          ...(shouldAskUsername ? { username } : {}),
        }),
      });

      if (res.ok) {
        const redirect = searchParams.get('redirect') || '/';
        router.replace(redirect);
      } else if (res.status === 401) {
        setError('訪問密碼不正確，請重新輸入');
      } else {
        const data = await res.json().catch(() => ({}));
        setError(data.error ?? '伺服器錯誤，請稍後再試');
      }
    } catch {
      setError('網路連線異常，請稍後重試');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    setError(null);
    if (!password || !username) return;

    try {
      setLoading(true);
      const res = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });

      if (res.ok) {
        const redirect = searchParams.get('redirect') || '/';
        router.replace(redirect);
      } else {
        const data = await res.json().catch(() => ({}));
        setError(data.error ?? '伺服器錯誤，請稍後再試');
      }
    } catch {
      setError('網路連線異常，請稍後重試');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='relative flex min-h-screen items-center justify-center px-4'>
      <div className='absolute right-4 top-4'>
        <ThemeToggle />
      </div>

      <div className='w-full max-w-sm rounded-2xl border border-slate-200/80 bg-white/90 p-7 shadow-2xl backdrop-blur-xl sm:p-8 dark:border-white/10 dark:bg-[#13161d]/95'>
        <div className='mb-7 flex flex-col items-center text-center'>
          <div className='mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-600 text-white shadow-lg shadow-rose-600/25'>
            <Clapperboard className='h-6 w-6' />
          </div>
          <h1 className='text-2xl font-bold tracking-tight text-slate-900 dark:text-white'>
            {siteName}
          </h1>
          <p className='mt-1 flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400'>
            <ShieldCheck className='h-3.5 w-3.5 text-emerald-500' />
            私人無廣告劇院・請輸入訪問密碼
          </p>
        </div>

        <form onSubmit={handleSubmit} className='space-y-4'>
          {shouldAskUsername && (
            <div>
              <label htmlFor='username' className='sr-only'>
                使用者名稱
              </label>
              <input
                id='username'
                type='text'
                autoComplete='username'
                className='block w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 placeholder-slate-400 focus:border-rose-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-rose-500/20 dark:border-white/10 dark:bg-[#1b202a] dark:text-slate-100 dark:placeholder-slate-500'
                placeholder='輸入使用者名稱'
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>
          )}

          <div className='relative'>
            <label htmlFor='password' className='sr-only'>
              訪問密碼
            </label>
            <Lock className='pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400' />
            <input
              id='password'
              type='password'
              autoComplete='current-password'
              autoFocus
              className='block w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm text-slate-900 placeholder-slate-400 focus:border-rose-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-rose-500/20 dark:border-white/10 dark:bg-[#1b202a] dark:text-slate-100 dark:placeholder-slate-500'
              placeholder='輸入訪問密碼'
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {error && (
            <p className='rounded-lg border border-rose-500/25 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-600 dark:text-rose-400'>
              {error}
            </p>
          )}

          {shouldAskUsername && enableRegister ? (
            <div className='flex gap-3 pt-1'>
              <button
                type='button'
                onClick={handleRegister}
                disabled={!password || !username || loading}
                className='flex-1 rounded-xl border border-slate-200 bg-slate-100 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/10 dark:bg-white/10 dark:text-white dark:hover:bg-white/15 transition-colors'
              >
                {loading ? '註冊中...' : '註冊'}
              </button>
              <button
                type='submit'
                disabled={
                  !password || loading || (shouldAskUsername && !username)
                }
                className='flex-1 rounded-xl bg-rose-600 py-3 text-sm font-semibold text-white shadow-lg shadow-rose-600/25 hover:bg-rose-500 disabled:cursor-not-allowed disabled:opacity-50 transition-colors'
              >
                {loading ? '驗證中...' : '登入'}
              </button>
            </div>
          ) : (
            <button
              type='submit'
              disabled={!password || loading}
              className='mt-2 w-full rounded-xl bg-rose-600 py-3 text-sm font-semibold text-white shadow-lg shadow-rose-600/25 hover:bg-rose-500 disabled:cursor-not-allowed disabled:opacity-50 transition-colors'
            >
              {loading ? '驗證中...' : '進入劇院'}
            </button>
          )}
        </form>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className='flex min-h-screen items-center justify-center bg-[#0b0d11] text-sm text-slate-400'>
          載入中...
        </div>
      }
    >
      <LoginPageClient />
    </Suspense>
  );
}
