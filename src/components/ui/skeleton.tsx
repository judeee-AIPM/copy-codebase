import { cn } from '@/lib/utils';

function Skeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'bg-grey-700/10 dark:bg-neutral-50/10 animate-pulse rounded-md',
        className
      )}
      {...props}
    />
  );
}

export { Skeleton };
