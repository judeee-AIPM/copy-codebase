import { CheckIcon, CircleIcon } from 'lucide-react';
import React from 'react';

import { useTranslations } from '@/i18n';
import { cn } from '@/lib/utils';

export const PasswordRules = ({
  value,
  className
}: {
  value: string;
  className?: string;
}) => {
  const t = useTranslations('auth.password_rules');
  return (
    <div className={cn('space-y-3 py-6 text-xs', className)}>
      <p className='text-grey-700'>{t('label')}</p>

      <div className='grid max-w-screen-sm gap-1.5 px-1 text-grey-600 sm:grid-cols-2'>
        <div className='flex items-center gap-2'>
          {checkLength(value) ? (
            <CheckIcon className='h-4 w-4 text-brand-primary' />
          ) : (
            <CircleIcon className='mr-1 h-3 w-3 text-grey-400' />
          )}
          <p>{t('length')}</p>
        </div>
        <div className='flex items-center gap-2'>
          {checkNumber(value) ? (
            <CheckIcon className='h-4 w-4 text-brand-primary' />
          ) : (
            <CircleIcon className='mr-1 h-3 w-3 text-grey-400' />
          )}
          <p>{t('number')}</p>
        </div>
        <div className='flex items-center gap-2'>
          {checkCase(value) ? (
            <CheckIcon className='h-4 w-4 text-brand-primary' />
          ) : (
            <CircleIcon className='mr-1 h-3 w-3 text-grey-400' />
          )}
          <p>{t('case')}</p>
        </div>
        <div className='flex items-center gap-2'>
          {checkSpecialChar(value) ? (
            <CheckIcon className='h-4 w-4 text-brand-primary' />
          ) : (
            <CircleIcon className='mr-1 h-3 w-3 text-grey-400' />
          )}
          <p>{t('special_character')}</p>
        </div>
      </div>
    </div>
  );
};

function checkLength(s = '') {
  return s.length >= 8;
}

function checkNumber(s = '') {
  return /\d/.test(s);
}

function checkCase(s = '') {
  return /[a-z]/.test(s) && /[A-Z]/.test(s);
}

function checkSpecialChar(s = '') {
  return /[^a-zA-Z0-9]/.test(s);
}
