'use client';

import { Languages } from 'lucide-react';
import React, { useTransition } from 'react';

import { TranslationLocale, useLocale } from '@/i18n';
import { setUserLocale } from '@/i18n/service';
import { cn } from '@/lib/utils';

import { Select, SelectContent, SelectItem, SelectTrigger } from './ui/select';

const LANGS = [
  { name: 'English', label: 'EN', value: 'en' },
  { name: 'Français', label: 'FR', value: 'fr' }
];

export const LocaleSwitcher = (props) => {
  const locale = useLocale();

  const [isPending, startTransition] = useTransition();

  function onChange(value: string) {
    const locale = value as TranslationLocale;
    startTransition(() => {
      setUserLocale(locale);
    });
  }

  return (
    <Select defaultValue={locale} {...props} onValueChange={onChange}>
      <SelectTrigger
        className={cn(
          'w-auto gap-1 border-none px-1 shadow-none outline-none focus:ring-0',
          isPending && 'pointer-events-none opacity-60'
        )}
      >
        <Languages className='h-4 w-4' />
      </SelectTrigger>

      <SelectContent className='w-auto border-none bg-white text-center text-sm shadow-lg'>
        {LANGS.map((lang) => (
          <SelectItem
            className='flex w-auto cursor-pointer text-center text-sm font-medium text-grey-600'
            value={lang.value}
            key={lang.value}
          >
            {lang.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};
