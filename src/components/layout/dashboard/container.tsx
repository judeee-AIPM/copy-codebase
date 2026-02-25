'use client';

import React from 'react';

// import { ScrollArea } from '@/components/ui/scroll-area';
// import { useSidebar } from '@/components/ui/sidebar';
import { cn } from '@/lib/utils';

export const PageContainer = ({
  children,
  scrollable = true,
  className
}: {
  children: React.ReactNode;
  scrollable?: boolean;
  className?: string;
}) => {
  // const { isMobile } = useSidebar();
  return (
    <>
      {scrollable ? (
        <div
          className={cn(
            'bg-surface-primary p-4 md:px-6',
            'min-h-screen',
            '',
            className
          )}
        >
          {children}
        </div>
      ) : (
        <div
          className={cn(
            'flex flex-1 flex-col bg-surface-primary p-4 md:px-6',
            className
          )}
        >
          {children}
        </div>
      )}
    </>
  );
};
