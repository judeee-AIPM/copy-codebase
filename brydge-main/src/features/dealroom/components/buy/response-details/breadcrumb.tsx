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
import { useTranslations } from '@/i18n';

export const ResponseDetailsBreadcrumb = ({
  requestId
}: {
  requestId: string;
}) => {
  const t = useTranslations('buy_dealroom.response_details.breadcrumbs');

  const items = [
    {
      title: t('buy'),
      link: '/buy'
    },
    {
      title: t('request_details'),
      link: `/buy/${requestId}`
    },
    {
      title: 'Response details',
      link: ''
    }
  ];
  return (
    <Breadcrumb>
      <BreadcrumbList className='text-sm'>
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
