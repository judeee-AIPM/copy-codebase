'use client';
import { ChevronLeft } from 'lucide-react';
import { Fragment } from 'react';

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator
} from '@/components/ui/breadcrumb';
import { shortenUUIDToSIx } from '@/lib/utils';
// import { useTranslations } from '@/i18n';

export const InvoiceBreadcrumb = ({ id }: { id: string }) => {
  // const t = useTranslations('buy_dealroom.request_details.breadcrumbs');

  const items = [
    {
      title: 'Invoices',
      link: '/invoices'
    },
    {
      title: `Invoice`,
      link: ''
    }
  ];
  return (
    <Breadcrumb>
      <BreadcrumbList className='text-base'>
        {items.map((item, index) => (
          <Fragment key={item.title}>
            {index !== items.length - 1 && (
              <BreadcrumbItem className='hidden font-medium text-grey-400 md:block'>
                <BreadcrumbLink href={item.link}>{item.title}</BreadcrumbLink>
              </BreadcrumbItem>
            )}
            {index < items.length - 1 && (
              <BreadcrumbSeparator className='hidden md:block' />
            )}
            {index === items.length - 1 && (
              <BreadcrumbPage className='flex items-center gap-2 font-medium text-grey-800 max-md:text-lg max-md:font-medium'>
                <ChevronLeft className='text-grey-800 md:hidden' size={12} />
                <span>{item.title}</span>
                <span className='text-grey-500 max-md:hidden'>
                  {' '}
                  {id && shortenUUIDToSIx(id)}
                </span>
              </BreadcrumbPage>
            )}
          </Fragment>
        ))}
      </BreadcrumbList>
    </Breadcrumb>
  );
};
