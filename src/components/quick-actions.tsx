import { ChevronDown } from 'lucide-react';
import Link from 'next/link';
import React from 'react';

import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { QuickActionsList } from '@/constants/quick-actions';
import { useTranslations } from '@/i18n';
import { cn } from '@/lib/utils';

export const QuickActionsButton = ({
  trigger,
  buttonClassName
}: {
  trigger?: React.ReactNode;
  buttonClassName?: string;
}) => {
  const t = useTranslations('dashboard.quick_actions');
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        {trigger || (
          <Button className={buttonClassName}>
            <span>{t('label')}</span>
            <ChevronDown />
          </Button>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent
        className='w-auto min-w-56 rounded-lg border-[0.5px] border-divider-primary/50 shadow-xl'
        align='end'
      >
        <DropdownMenuGroup className='flex flex-col gap-1 p-2'>
          {QuickActionsList(t).map((listItem, index) => {
            const Icon = (
              <listItem.icon className={cn('h-5 w-5 text-grey-600')} />
            );

            return (
              <DropdownMenuItem
                key={index}
                asChild
                className='flex min-w-[150px] cursor-pointer items-center gap-3 rounded-md px-3 py-2'
              >
                <Link href={listItem.url}>
                  {Icon}
                  <span className='text-sm text-grey-700'>
                    {listItem.title}
                  </span>
                </Link>
              </DropdownMenuItem>
            );
          })}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
