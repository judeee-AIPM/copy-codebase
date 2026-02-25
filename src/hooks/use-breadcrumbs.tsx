'use client';

import { usePathname } from 'next/navigation';
import { useMemo } from 'react';

import { useTranslations } from '@/i18n';
import { TFunction } from '@/i18n/types';

type BreadcrumbItem = {
  title: string;
  link: string;
};

// This allows to add custom title as well
const routeMapping = (
  i18n: TFunction<'dashboard.sidebar'>
): Record<string, BreadcrumbItem[]> => ({
  '/': [{ title: i18n('overview'), link: '/' }],
  '/payment': [{ title: i18n('payment'), link: '/payment' }],
  '/invoices': [{ title: i18n('invoices'), link: '/invoices' }]
  // Add more custom mappings as needed
});

export function useBreadcrumbs() {
  const pathname = usePathname();
  const t = useTranslations('dashboard.sidebar');

  const breadcrumbs = useMemo(() => {
    // Check if we have a custom mapping for this exact path
    if (routeMapping(t)[pathname]) {
      return routeMapping(t)[pathname];
    }

    // If no exact match, fall back to generating breadcrumbs from the path
    const segments = pathname.split('/').filter(Boolean);
    return segments.map((segment, index) => {
      const path = `/${segments.slice(0, index + 1).join('/')}`;
      return {
        title: segment.charAt(0).toUpperCase() + segment.slice(1),
        link: path
      };
    });
  }, [pathname, t]);

  return breadcrumbs;
}
