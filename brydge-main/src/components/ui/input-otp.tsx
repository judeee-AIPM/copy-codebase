'use client';

import {
  OTPInput,
  OTPInputContext,
  REGEXP_ONLY_DIGITS_AND_CHARS,
  REGEXP_ONLY_CHARS,
  REGEXP_ONLY_DIGITS
} from 'input-otp';
import { Minus } from 'lucide-react';
import * as React from 'react';
import { Control, Path } from 'react-hook-form';

import { cn } from '@/lib/utils';

import { FormField, FormItem, FormLabel, FormMessage } from './form';

type PATTERN_TYPES = 'numeric' | 'alpha' | 'alpha-numeric';

const InputOTP = React.forwardRef<
  React.ElementRef<typeof OTPInput>,
  React.ComponentPropsWithoutRef<typeof OTPInput> & {
    patternType?: PATTERN_TYPES;
  }
>(({ className, pattern, patternType, containerClassName, ...props }, ref) => {
  function renderPattern(type: PATTERN_TYPES) {
    switch (type) {
      case 'alpha':
        return REGEXP_ONLY_CHARS;
      case 'numeric':
        return REGEXP_ONLY_DIGITS;
      case 'alpha-numeric':
        return REGEXP_ONLY_DIGITS_AND_CHARS;
      default:
        return REGEXP_ONLY_DIGITS_AND_CHARS;
    }
  }

  return (
    <OTPInput
      ref={ref}
      pattern={pattern || renderPattern(patternType)}
      containerClassName={cn(
        'flex items-center gap-2 has-[:disabled]:opacity-50',
        containerClassName
      )}
      className={cn('disabled:cursor-not-allowed', className)}
      {...props}
    />
  );
});
InputOTP.displayName = 'InputOTP';

const InputOTPGroup = React.forwardRef<
  React.ElementRef<'div'>,
  React.ComponentPropsWithoutRef<'div'>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn('flex items-center', className)} {...props} />
));
InputOTPGroup.displayName = 'InputOTPGroup';

const InputOTPSlot = React.forwardRef<
  React.ElementRef<'div'>,
  React.ComponentPropsWithoutRef<'div'> & { index: number }
>(({ index, className, hidden, ...props }, ref) => {
  const inputOTPContext = React.useContext(OTPInputContext);
  const { char, hasFakeCaret, isActive } = inputOTPContext.slots[index];

  return (
    <div
      ref={ref}
      className={cn(
        'dark:border-neutral-800 relative flex h-9 w-9 items-center justify-center border-divider-tertiary bg-inherit text-sm shadow-sm transition-all',
        isActive && 'z-10 ring-1 ring-grey-400',
        className
      )}
      {...props}
    >
      {char && <>{hidden ? '•' : char}</>}
      {hasFakeCaret && (
        <div className='pointer-events-none absolute inset-0 flex items-center justify-center'>
          <div className='animate-caret-blink h-4 w-px bg-neutral duration-1000 dark:bg-neutral' />
        </div>
      )}
    </div>
  );
});
InputOTPSlot.displayName = 'InputOTPSlot';

const InputOTPSeparator = React.forwardRef<
  React.ElementRef<'div'>,
  React.ComponentPropsWithoutRef<'div'>
>(({ ...props }, ref) => (
  <div ref={ref} role='separator' {...props}>
    <Minus />
  </div>
));
InputOTPSeparator.displayName = 'InputOTPSeparator';

interface InputFieldOTPProps<T> {
  control: Control<T>;
  label: string;
  name: Path<T>;
  length?: number;
  disabled: boolean;
  labelEnd?: React.ReactNode;
  labelClassName?: string;
}

const InputFieldOTP = <T,>({
  label,
  labelEnd,
  length = 6,
  name,
  control,
  labelClassName
}: InputFieldOTPProps<T>) => {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem className=''>
          <div className='flex items-center justify-between'>
            <FormLabel className={cn('text-sm', labelClassName)}>
              {label}
            </FormLabel>
            {labelEnd}
          </div>
          <div className='w-auto pt-px'>
            {/* @ts-expect-error "React hook error"*/}
            <InputOTP
              containerClassName='max-md:gap-2 flex justify-around'
              maxLength={length}
              patternType={'numeric'}
              {...field}
            >
              <>
                {[...Array(length)].map((_, i) => (
                  <InputOTPSlot
                    key={i}
                    hidden
                    className='h-12 w-12 rounded-lg border text-xl font-medium text-grey-800'
                    index={i}
                  />
                ))}
              </>
            </InputOTP>
          </div>

          <FormMessage />
        </FormItem>
      )}
    />
  );
};

export {
  InputOTP,
  InputFieldOTP,
  InputOTPGroup,
  InputOTPSlot,
  InputOTPSeparator
};
