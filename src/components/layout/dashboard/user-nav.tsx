'use client';

import Link from 'next/link';
import { useState } from 'react';

import CaretIcon from '@/assets/icons/caret.svg';
import ComplianceIcon from '@/assets/icons/compliance.svg';
import SignoutIcon from '@/assets/icons/logout.svg';
import PlanIcon from '@/assets/icons/plan.svg';
import SettingsIcon from '@/assets/icons/settings.svg';
import StatusCheckIcon from '@/assets/icons/status-check.svg';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger
} from '@/components/ui/popover';
import { useSidebar } from '@/components/ui/sidebar';
import { paths } from '@/config/paths';
import { useTranslations } from '@/i18n';
import { TFunction } from '@/i18n/types';
import { capitalize, cn, shortenUUID } from '@/lib/utils';
import { useAuth } from '@/providers/auth-provider';
import { useBusiness, useUser } from '@/store';

const LINKS = (i18n: TFunction, business: any) => {
  const baseLinks = [
    {
      label: i18n('dashboard.user_nav.personal_settings'),
      icon: SettingsIcon,
      link: paths.dashboard.settings.personal()
    },
    {
      label: i18n('dashboard.user_nav.business_settings'),
      icon: SettingsIcon,
      link: paths.dashboard.settings.business()
    }
  ];
  if (business?.verification_status !== 'approved') {
    baseLinks.push({
      label: i18n('dashboard.user_nav.compliance'),
      icon: ComplianceIcon,
      link: paths.dashboard.settings.verification()
    });
  }

  return baseLinks;
};

export const UserNav = () => {
  const [open, setOpen] = useState(false);
  const { isMobile } = useSidebar();

  const t = useTranslations('dashboard.user_nav');
  const i18n = useTranslations();
  const { logout } = useAuth();
  const business = useBusiness((state) => state.business);
  const user = useUser((state) => state.user);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button className='inline-flex w-full items-center rounded-md border border-divider-secondary bg-surface-alternate p-2.5 shadow-sm transition-colors hover:bg-surface-secondary'>
          <div className='flex-1 text-left text-sm leading-tight'>
            <p className='truncate font-medium text-grey-800'>
              {capitalize(user?.first_name) + ' ' + capitalize(user?.last_name)}
            </p>
            <p className='truncate pb-2 text-xs text-grey-400'>
              {capitalize(business?.name)}
            </p>
            <p className='truncate text-xs'>
              {t('id')}: {shortenUUID(business?.id)}
            </p>
          </div>
          <span className='flex size-4 items-center justify-center'>
            <CaretIcon
              className={cn('transition-transform', open ? 'rotate-180' : '')}
            />
          </span>
        </button>
      </PopoverTrigger>

      <PopoverContent
        side={isMobile ? 'bottom' : 'right'}
        className='m-2 w-auto max-w-sm rounded-lg border-[0.5px] border-divider-secondary p-0 shadow-xl'
      >
        <div className='flex items-start gap-4 p-3 font-normal'>
          <Avatar
            alt={
              capitalize(user?.first_name) + ' ' + capitalize(user?.last_name)
            }
            src={'https://github.cm/shadcn.png'}
            className='h-9 w-9 border text-xs font-semibold'
            badge={<StatusCheckIcon className='text-brand-primary' />}
          />
          <div className='flex-1 text-left leading-tight'>
            <p className='truncate text-base font-medium text-grey-800'>
              {capitalize(user?.first_name) + ' ' + capitalize(user?.last_name)}
            </p>
            <p className='truncate pb-2 text-sm text-grey-400'>
              {capitalize(business?.name)}
            </p>
            <p className='truncate text-xs'>
              {t('id')}: {shortenUUID(business?.id)}
            </p>
          </div>
          <p className='inline-block h-auto rounded-md px-2 py-1 text-xs'>
            Admin
          </p>
        </div>

        <div className='space-y-px border-y-[0.5px] border-divider-secondary p-1'>
          {LINKS(i18n, business).map((l) => (
            <Button
              key={l.label}
              variant='ghost'
              className='flex h-8 justify-start px-3 text-sm font-medium text-grey-700'
              asChild
              onClick={() => setOpen(false)}
            >
              <Link href={l.link}>
                <div className='flex items-center gap-2'>
                  <l.icon />
                  <span>{l.label}</span>
                </div>
              </Link>
            </Button>
          ))}

          <Button
            variant='ghost'
            className='flex h-8 justify-between px-3 text-sm font-medium text-grey-700'
            asChild
          >
            <Link href={''}>
              <div className='flex items-center gap-2'>
                <PlanIcon />
                <span>{t('plan')}</span>
              </div>

              <span className='font-normal text-grey-600'>Starter</span>
            </Link>
          </Button>
        </div>

        <div className='p-1'>
          <Button
            onClick={logout}
            variant={'ghost'}
            className='h-8 w-full justify-start px-3 text-left text-sm'
          >
            <SignoutIcon className='text-error-primary' />
            {t('signout')}
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
};
