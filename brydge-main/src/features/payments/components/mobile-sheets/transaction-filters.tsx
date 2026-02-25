import { ChevronDown, Filter, X } from 'lucide-react';
import { useState } from 'react';

import { BottomSheet } from '@/components/bottom-sheet';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger
} from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { useTranslations } from '@/i18n';
import { TFunction } from '@/i18n/types';
import { cn } from '@/lib/utils';

import { FilterState } from '../table';

const filterOptions = (i18n: TFunction<'payments.filter.filters'>) => [
  {
    title: i18n('category.title'),
    type: 'category',
    subItems: [
      {
        label: i18n('category.sub_items.sent'),
        value: 'sent'
      },
      {
        label: i18n('category.sub_items.received'),
        value: 'received'
      },
      {
        label: i18n('category.sub_items.all'),
        value: 'all'
      }
    ]
  },
  {
    title: i18n('payment_method.title'),
    type: 'payment_method',
    subItems: [
      {
        label: i18n('payment_method.sub_items.bank_transfer'),
        value: 'bank_transfer'
      }
    ]
  },
  {
    title: i18n('account.title'),
    type: 'account',
    subItems: [
      {
        label: i18n('account.sub_items.ngn_wallet'),
        value: 'ngn_wallet'
      }
    ]
  },
  {
    title: i18n('status.title'),
    type: 'status',
    subItems: [
      {
        label: i18n('status.sub_items.successful'),
        value: 'success'
      },
      {
        label: i18n('status.sub_items.pending'),
        value: 'pending'
      },
      {
        label: i18n('status.sub_items.failed'),
        value: 'failed'
      }
    ]
  }
];

interface TransactionFiltersProps {
  onFilterChange: (filters: FilterState) => void;
}

export default function TransactionFilters({
  onFilterChange
}: TransactionFiltersProps) {
  const [filterValues, setFilterValues] = useState<FilterState>({});
  const [isOpen, setIsOpen] = useState(false);

  const t = useTranslations('payments.filter');
  const tf = useTranslations('payments.filter.filters');

  const closeSheet = () => {
    setIsOpen(false);
  };

  const handleApply = () => {
    onFilterChange(filterValues);
    closeSheet();
  };

  const handleReset = () => {
    setFilterValues({});
    onFilterChange({});
  };

  const toggleFilter = (type: string, value: string) => {
    const newFilters = { ...filterValues };

    // if (type === 'category') {
    //   const categories = newFilters.categories || [];
    //   if (categories.includes(value)) {
    //     newFilters.categories = categories.filter((c) => c !== value);
    //   } else {
    //     newFilters.categories = [...categories, value];
    //   }
    if (type === 'category') {
      if (newFilters.categories?.[0] === value) {
        newFilters.categories = [];
      } else {
        newFilters.categories = [value];
      }
    } else if (type === 'status') {
      const statuses = newFilters.statuses || [];
      if (statuses.includes(value)) {
        newFilters.statuses = statuses.filter((s) => s !== value);
      } else {
        newFilters.statuses = [...statuses, value];
      }
    } else if (type === 'payment_method') {
      const methods = newFilters.paymentMethods || [];
      if (methods.includes(value)) {
        newFilters.paymentMethods = methods.filter((m) => m !== value);
      } else {
        newFilters.paymentMethods = [...methods, value];
      }
    } else if (type === 'account') {
      const accounts = newFilters.accounts || [];
      if (accounts.includes(value)) {
        newFilters.accounts = accounts.filter((a) => a !== value);
      } else {
        newFilters.accounts = [...accounts, value];
      }
    }

    setFilterValues(newFilters);
  };

  const isFilterActive = (type: string, value: string) => {
    if (type === 'category') return filterValues.categories?.includes(value);
    if (type === 'status') return filterValues.statuses?.includes(value);
    if (type === 'payment_method')
      return filterValues.paymentMethods?.includes(value);
    if (type === 'account') return filterValues.accounts?.includes(value);
    return false;
  };

  const hasActiveFilters =
    (filterValues.categories?.length || 0) +
      (filterValues.statuses?.length || 0) +
      (filterValues.paymentMethods?.length || 0) +
      (filterValues.accounts?.length || 0) >
    0;

  return (
    <BottomSheet
      isOpen={isOpen}
      toggleClose={(v) => setIsOpen(v)}
      trigger={
        <Button variant='outline' className='flex items-center gap-2'>
          <p className='max-md:hidden'>{t('title')}</p>
          <ChevronDown className='max-md:hidden' />
          <Filter className='text-grey-800 md:hidden' />
        </Button>
      }
      header={
        <div className='flex items-center justify-between'>
          <Button onClick={closeSheet} size='icon' variant='ghost'>
            <X size={20} />
          </Button>
          <p className='font-semibold'>{t('title')}</p>
          <Button
            onClick={handleReset}
            variant='ghost'
            className='!w-fit !p-0 focus:!bg-transparent'
          >
            <p className='text-sm font-medium'>{t('button.reset')}</p>
          </Button>
        </div>
      }
      footer={
        <Button onClick={handleApply} disabled={!hasActiveFilters}>
          {t('button.apply')}
        </Button>
      }
    >
      <div>
        <div>
          <Accordion type='multiple' className='w-full'>
            {filterOptions(tf).map((option) => (
              <AccordionItem key={option.title} value={option.title}>
                <AccordionTrigger className='flex items-center justify-between'>
                  <p className='text-sm font-medium'>{option.title}</p>
                </AccordionTrigger>
                <AccordionContent>
                  <div className='flex flex-wrap items-center gap-2'>
                    {option.subItems.map((item) => (
                      <div
                        key={item.value}
                        onClick={() => toggleFilter(option.type, item.value)}
                        className={cn(
                          'cursor-pointer rounded-full px-4 py-2 transition-colors duration-500',
                          isFilterActive(option.type, item.value)
                            ? 'bg-brand-dark text-white'
                            : 'text-grey-70 bg-surface-navigation'
                        )}
                      >
                        <p className='text-sm font-medium'>{item.label}</p>
                      </div>
                    ))}
                  </div>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </BottomSheet>
  );
}
