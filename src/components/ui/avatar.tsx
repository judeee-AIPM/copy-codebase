'use client';

import * as AvatarPrimitive from '@radix-ui/react-avatar';
import { cva, VariantProps } from 'class-variance-authority';
import * as React from 'react';

import { cn, getInitials } from '@/lib/utils';

const AvatarRoot = React.forwardRef<
  React.ElementRef<typeof AvatarPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof AvatarPrimitive.Root>
>(({ className, ...props }, ref) => (
  <AvatarPrimitive.Root
    ref={ref}
    className={cn('relative flex h-10 w-10 shrink-0 rounded-full', className)}
    {...props}
  />
));
AvatarRoot.displayName = AvatarPrimitive.Root.displayName;

const AvatarImage = React.forwardRef<
  React.ElementRef<typeof AvatarPrimitive.Image>,
  React.ComponentPropsWithoutRef<typeof AvatarPrimitive.Image>
>(({ className, ...props }, ref) => (
  <AvatarPrimitive.Image
    ref={ref}
    className={cn('aspect-square h-full w-full rounded-full', className)}
    {...props}
  />
));
AvatarImage.displayName = AvatarPrimitive.Image.displayName;

const AvatarFallback = React.forwardRef<
  React.ElementRef<typeof AvatarPrimitive.Fallback>,
  React.ComponentPropsWithoutRef<typeof AvatarPrimitive.Fallback>
>(({ className, ...props }, ref) => (
  <AvatarPrimitive.Fallback
    ref={ref}
    className={cn(
      'dark:bg-neutral-800 flex h-full w-full items-center justify-center rounded-full bg-inherit',
      className
    )}
    {...props}
  />
));
AvatarFallback.displayName = AvatarPrimitive.Fallback.displayName;

const avatarBadgeVariants = cva(
  'absolute rounded-full bg-background flex items-stretch justify-stretch [&>*]:grow [&>*]:rounded-full',
  {
    variants: {
      position: {
        'bottom-left': 'bottom-0 -left-1',
        'bottom-right': 'bottom-0 -right-1',
        'top-left': 'top-0 -left-1',
        'top-right': 'top-0 -right-1'
      }
    },
    defaultVariants: {
      position: 'bottom-right'
    }
  }
);

export interface AvatarBadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof avatarBadgeVariants> {
  children?:
    | React.ReactElement<any, string | React.JSXElementConstructor<any>>
    | null
    | never[];
}

const AvatarBadge = ({ className, position, ...props }: AvatarBadgeProps) => (
  <div
    className={cn(avatarBadgeVariants({ position }), className)}
    {...props}
  />
);

const Avatar = ({
  className,
  src,
  alt,
  badge,
  fallbackText = getInitials(alt)
}: {
  className: string;
  src?: string;
  alt?: string;
  fallbackText?: string;
  badge?: React.ReactNode;
}) => (
  <AvatarRoot className={cn('h-8 w-8 border text-xs', className)}>
    <AvatarImage src={src} alt={alt} />
    <AvatarFallback>{fallbackText}</AvatarFallback>
    {badge && (
      <AvatarBadge>
        <span className='relative'>{badge}</span>
      </AvatarBadge>
    )}
  </AvatarRoot>
);
export { Avatar };
