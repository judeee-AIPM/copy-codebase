'use client';
import { Fragment } from 'react';

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator
} from '@/components/ui/breadcrumb';
// import { useTranslations } from '@/i18n';

export const RequestDetailsBreadcrumb = () => {
  // const t = useTranslations('buy_dealroom.request_details.breadcrumbs');

  const items = [
    {
      title: 'Marketplace',
      link: '/buy'
    },
    {
      title: 'Received Quotes',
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
              <BreadcrumbPage className='font-normal text-grey-800 max-md:text-lg max-md:font-medium'>
                {item.title}
              </BreadcrumbPage>
            )}
          </Fragment>
        ))}
      </BreadcrumbList>
    </Breadcrumb>
  );
};
