import * as React from 'react';

import { cn } from '@/lib/utils';

const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.ComponentProps<'textarea'>
>(({ className, ...props }, ref) => {
  return (
    <textarea
      className={cn(
        'text-sm autofill:border-grey-400 autofill:shadow-[inset_0_0_0px_1000px_#fff]',
        'autofill:duration-[5000] autofill:transition-[background-color] autofill:delay-0 autofill:ease-in-out',

        'flex min-h-20 w-full rounded-lg border border-[#d9d9d9] bg-transparent px-3 py-2 font-medium text-grey-800 shadow-sm',
        'file:text-neutral-950 transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium',
        'placeholder:text-grey-400 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-grey-400',
        'dark:border-neutral-800 dark:file:text-neutral-50 dark:placeholder:text-neutral-400 dark:focus-visible:ring-neutral-300 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm',

        className
      )}
      ref={ref}
      {...props}
    />
  );
});
Textarea.displayName = 'Textarea';

export { Textarea };
