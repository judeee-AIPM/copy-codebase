'use client';

import { Slot, Slottable } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { Loader2 } from 'lucide-react';
import * as React from 'react';
import { useFormStatus } from 'react-dom';

import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center cursor-pointer justify-center gap-2 whitespace-nowrap rounded-[8px] text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-90 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        default:
          'bg-brand-primary text-white shadow hover:bg-brand-hover disabled:bg-brand-disabled',
        destructive:
          'bg-error-primary text-neutral-50 shadow-sm hover:bg-error-primary/90 disabled:text-grey-400',
        outline:
          'border border-border bg-surface-alternate shadow-sm hover:bg-muted hover:text-foreground disabled:text-grey-400',
        secondary:
          'bg-secondary text-secondary-foreground shadow-sm hover:bg-secondary/80 disabled:text-grey-400',
        ghost: 'hover:bg-muted hover:text-foreground disabled:text-grey-400',
        link: 'text-foreground underline-offset-4 hover:underline disabled:text-grey-400'
      },
      size: {
        default: 'min-h-9 px-4 py-2.5',
        sm: 'min-h-8 rounded-md px-3 text-xs',
        lg: 'min-h-10 rounded-md px-8',
        icon: 'h-9 w-9'
      }
    },
    defaultVariants: {
      variant: 'default',
      size: 'default'
    }
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  loading?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      loading = false,
      children,
      variant = 'default',
      size,
      type = 'button',
      asChild = false,
      ...props
    },
    ref
  ) => {
    const Comp = asChild ? Slot : 'button';
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        type={type}
        disabled={loading || props.disabled}
        {...props}
      >
        {loading && <Loader2 className='h-4 w-4 animate-spin' />}
        <Slottable>{children}</Slottable>
      </Comp>
    );
  }
);

Button.displayName = 'Button';

const FormButton = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (props, ref) => {
    const { pending } = useFormStatus();

    // logger({ pending });
    return <Button ref={ref} disabled={pending} loading={pending} {...props} />;
  }
);

FormButton.displayName = 'FormButton';

export { Button, buttonVariants, FormButton };
