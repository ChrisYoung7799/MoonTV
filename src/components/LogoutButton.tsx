/* eslint-disable no-console */

'use client';

import { LogOut } from 'lucide-react';
import { useState } from 'react';

export const LogoutButton: React.FC = () => {
  const [loading, setLoading] = useState(false);

  const handleLogout = async () => {
    if (loading) return;

    setLoading(true);

    try {
      await fetch('/api/logout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
    } catch (error) {
      console.error('登出請求失敗:', error);
    }

    window.location.reload();
  };

  return (
    <button
      onClick={handleLogout}
      className='flex h-9 w-9 items-center justify-center rounded-full text-slate-600 hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white transition-colors'
      aria-label='登出帳號'
      title='登出'
    >
      <LogOut className='h-[18px] w-[18px]' />
    </button>
  );
};
