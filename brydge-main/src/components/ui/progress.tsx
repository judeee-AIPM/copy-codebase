'use client';

import * as ProgressPrimitive from '@radix-ui/react-progress';
import * as React from 'react';

import { cn } from '@/lib/utils';

const Progress = React.forwardRef<
  React.ElementRef<typeof ProgressPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof ProgressPrimitive.Root> & {
    containerClassName?: string;
  }
>(({ className, containerClassName, value, ...props }, ref) => (
  <ProgressPrimitive.Root
    ref={ref}
    className={cn(
      'bg-neutral-900/20 dark:bg-neutral-50/20 relative h-2 w-full overflow-hidden rounded-full',
      containerClassName
    )}
    {...props}
  >
    <ProgressPrimitive.Indicator
      className={cn(
        'bg-neutral-900 dark:bg-neutral-50 h-full w-full flex-1 transition-all',
        className
      )}
      style={{ transform: `translateX(-${100 - (value || 0)}%)` }}
    />
  </ProgressPrimitive.Root>
));
Progress.displayName = ProgressPrimitive.Root.displayName;

export { Progress };
