import { cva, type VariantProps } from 'class-variance-authority';
import * as React from 'react';

import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center border px-2.5 py-0.5 text-xs font-semibold bg-transparent p-0.5 px-1 rounded-[3px]',
  {
    variants: {
      variant: {
        pending: 'border-divider-primary text-grey-500',
        success: 'border-[#E4ECE2] text-success',
        approved: 'border-[#E4ECE2]/70 text-success/80',
        processing: 'border-warning-200 text-warning-600',
        failed: 'border-error-outline text-error-primary'
      }
    },
    defaultVariants: {
      variant: 'pending'
    }
  }
);

export type BadgeVariants =
  | 'pending'
  | 'success'
  | 'approved'
  | 'processing'
  | 'failed';

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

function StatusIndicator({ variant, ...props }: BadgeProps) {
  return (
    <Badge variant={variant} {...props}>
      <p className='text-xxs uppercase'>{variant}</p>
    </Badge>
  );
}

export { Badge, badgeVariants, StatusIndicator };
