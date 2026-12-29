'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

interface ScrollableRowProps {
  children: React.ReactNode;
  scrollDistance?: number;
}

export default function ScrollableRow({
  children,
  scrollDistance = 720,
}: ScrollableRowProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [showLeftScroll, setShowLeftScroll] = useState(false);
  const [showRightScroll, setShowRightScroll] = useState(false);

  const checkScroll = () => {
    if (!containerRef.current) return;
    const { scrollWidth, clientWidth, scrollLeft } = containerRef.current;
    setShowLeftScroll(scrollLeft > 4);
    setShowRightScroll(scrollWidth - (scrollLeft + clientWidth) > 4);
  };

  useEffect(() => {
    checkScroll();
    window.addEventListener('resize', checkScroll);

    const resizeObserver = new ResizeObserver(checkScroll);
    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }

    return () => {
      window.removeEventListener('resize', checkScroll);
      resizeObserver.disconnect();
    };
  }, [children]);

  const scrollByAmount = (delta: number) => {
    containerRef.current?.scrollBy({ left: delta, behavior: 'smooth' });
  };

  return (
    <div className='group/row relative'>
      <div
        ref={containerRef}
        onScroll={checkScroll}
        className='flex gap-3.5 sm:gap-4 md:gap-5 overflow-x-auto scrollbar-hide pb-2 pt-1 scroll-smooth'
      >
        {children}
      </div>

      {showLeftScroll && (
        <button
          type='button'
          onClick={() => scrollByAmount(-scrollDistance)}
          aria-label='向左捲動'
          className='absolute -left-3 top-[38%] z-30 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200/80 bg-white/95 text-slate-800 shadow-lg backdrop-blur-md opacity-0 transition-all duration-200 hover:scale-105 hover:bg-white group-hover/row:opacity-100 md:flex dark:border-white/15 dark:bg-[#1b202a]/95 dark:text-white dark:hover:bg-[#252b37]'
        >
          <ChevronLeft className='h-5 w-5' />
        </button>
      )}

      {showRightScroll && (
        <button
          type='button'
          onClick={() => scrollByAmount(scrollDistance)}
          aria-label='向右捲動'
          className='absolute -right-3 top-[38%] z-30 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200/80 bg-white/95 text-slate-800 shadow-lg backdrop-blur-md opacity-0 transition-all duration-200 hover:scale-105 hover:bg-white group-hover/row:opacity-100 md:flex dark:border-white/15 dark:bg-[#1b202a]/95 dark:text-white dark:hover:bg-[#252b37]'
        >
          <ChevronRight className='h-5 w-5' />
        </button>
      )}
    </div>
  );
}
