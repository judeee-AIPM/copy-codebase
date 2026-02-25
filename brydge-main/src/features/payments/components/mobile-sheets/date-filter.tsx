import { X } from 'lucide-react';
import { useState } from 'react';

import CalendarIcon from '@/assets/icons/date.svg';
import { BottomSheet } from '@/components/bottom-sheet';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Separator } from '@/components/ui/separator';
import { useTranslations } from '@/i18n';
import { TFunction } from '@/i18n/types';

import { FilterState } from '../table';

const filterOptions = (i18n: TFunction<'payments.filter.filters.date'>) => [
  {
    label: i18n('sub_items.today'),
    value: 'today'
  },
  {
    label: i18n('sub_items.week.mobile'),
    value: 'seven_days'
  },
  {
    label: i18n('sub_items.month.mobile'),
    value: 'thirty_days'
  },
  {
    label: i18n('sub_items.quarter.mobile'),
    value: 'three_months'
  },
  {
    label: i18n('sub_items.six_months.mobile'),
    value: 'six_months'
  },
  {
    label: i18n('sub_items.custom'),
    value: 'custom'
  }
];

interface DateMobileFilterProps {
  onFilterChange: (filters: FilterState) => void;
}

// Helper function to format date ranges
const getDateRangeLabel = (
  filterValue: string | null,
  dateRange?: { from?: Date; to?: Date },
  t?: TFunction<'payments.filter.filters.date'>
): string => {
  if (!filterValue) return t?.('title') || 'Date';

  const formatDate = (date: Date) => {
    const month = date.toLocaleDateString('en-US', { month: 'short' });
    const day = date.getDate();
    const year = date.getFullYear();
    return `${month} ${day}, ${year}`;
  };

  // For custom date range
  if (filterValue === 'custom' && dateRange?.from && dateRange?.to) {
    return `${formatDate(dateRange.from)} - ${formatDate(dateRange.to)}`;
  }

  // For predefined ranges, calculate the actual dates
  const now = new Date();
  const startDate = new Date();

  switch (filterValue) {
    case 'today':
      return formatDate(now);
    case 'seven_days':
      startDate.setDate(now.getDate() - 7);
      return `${formatDate(startDate)} - ${formatDate(now)}`;
    case 'thirty_days':
      startDate.setDate(now.getDate() - 30);
      return `${formatDate(startDate)} - ${formatDate(now)}`;
    case 'three_months':
      startDate.setMonth(now.getMonth() - 3);
      return `${formatDate(startDate)} - ${formatDate(now)}`;
    case 'six_months':
      startDate.setMonth(now.getMonth() - 6);
      return `${formatDate(startDate)} - ${formatDate(now)}`;
    default:
      return t?.('title') || 'Date';
  }
};

export default function DateMobileFilter({
  onFilterChange
}: DateMobileFilterProps) {
  const [filterValue, setFilterValue] = useState<string | null>(null);
  const [dateRange, setDateRange] = useState<{ from?: Date; to?: Date }>();
  const [isOpen, setIsOpen] = useState(false);
  const t = useTranslations('payments.filter.filters.date');

  const closeSheet = () => {
    setIsOpen(false);
  };

  const handleApply = () => {
    if (filterValue === 'custom' && dateRange?.from && dateRange?.to) {
      onFilterChange({
        dateRange: { from: dateRange.from, to: dateRange.to }
      });
    } else if (filterValue) {
      onFilterChange({ date: filterValue });
    }
    closeSheet();
  };

  const handleReset = () => {
    setFilterValue(null);
    setDateRange(undefined);
    onFilterChange({});
  };

  return (
    <BottomSheet
      toggleClose={(v) => setIsOpen(v)}
      isOpen={isOpen}
      trigger={
        <Button variant='outline' className='flex w-full items-center gap-2'>
          <CalendarIcon />
          <p className='text-sm'>
            {getDateRangeLabel(filterValue, dateRange, t)}
          </p>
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
        <Button
          onClick={handleApply}
          disabled={
            !filterValue ||
            (filterValue === 'custom' && (!dateRange?.from || !dateRange?.to))
          }
        >
          {t('button.apply')}
        </Button>
      }
    >
      <div>
        <div className='relative rounded-lg border border-divider-secondary bg-white p-3'>
          <RadioGroup
            onValueChange={(value) => setFilterValue(value)}
            value={filterValue || undefined}
            className='flex flex-col gap-6'
          >
            {filterOptions(t).map((option, i) => (
              <div
                key={option.value}
                className='flex items-center justify-between'
              >
                <Label htmlFor={'r' + i}>
                  <p className='text-sm font-medium'>{option.label}</p>{' '}
                </Label>
                <RadioGroupItem
                  className='h-4 w-4 text-transparent focus-visible:!ring-2 focus-visible:!ring-brand-primary data-[state=checked]:border-4 data-[state=checked]:border-brand-primary data-[state=checked]:shadow-radio-checked data-[state=unchecked]:shadow-none'
                  value={option.value}
                  id={'r' + i}
                />
              </div>
            ))}
          </RadioGroup>
          {filterValue === 'custom' ? (
            <div
              style={{ boxShadow: '0px 10px 30px -5px rgba(0, 0, 0, 0.15)' }}
              className='absolute bottom-0 left-0 right-0 top-0 z-50 w-full rounded-lg bg-white'
            >
              <Calendar
                mode='range'
                selected={dateRange as any}
                onSelect={setDateRange}
              />
            </div>
          ) : null}
        </div>
        <Separator className='mt-5' />
      </div>
    </BottomSheet>
  );
}
