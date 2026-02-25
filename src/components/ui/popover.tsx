'use client';

import * as PopoverPrimitive from '@radix-ui/react-popover';
import * as React from 'react';

import { cn } from '@/lib/utils';

const Popover = PopoverPrimitive.Root;

const PopoverTrigger = PopoverPrimitive.Trigger;

const PopoverAnchor = PopoverPrimitive.Anchor;

const PopoverContent = React.forwardRef<
  React.ElementRef<typeof PopoverPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof PopoverPrimitive.Content> & {
    usePortal?: boolean;
  }
>(
  (
    { className, usePortal, align = 'center', sideOffset = 4, ...props },
    ref
  ) => {
    const [shouldUsePortal, setShouldUsePortal] = React.useState(true);

    React.useEffect(() => {
      const dialogExists = document.querySelector('[role="dialog"]') !== null;
      if (!usePortal) {
        setShouldUsePortal(!dialogExists);
      } else {
        setShouldUsePortal(usePortal);
      }
    }, [usePortal]);

    const Content = (
      <PopoverPrimitive.Content
        ref={ref}
        align={align}
        sideOffset={sideOffset}
        className={cn(
          'dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-50 z-50 w-72 rounded-md border-[0.5px] border-divider-primary bg-white p-4 text-grey-800 shadow-xl outline-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2',
          className
        )}
        {...props}
      />
    );

    return shouldUsePortal ? (
      <PopoverPrimitive.Portal>{Content}</PopoverPrimitive.Portal>
    ) : (
      Content
    );
  }
);
PopoverContent.displayName = PopoverPrimitive.Content.displayName;

export { Popover, PopoverAnchor, PopoverContent, PopoverTrigger };
