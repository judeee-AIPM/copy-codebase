'use client';

import {
  format,
  isSameMonth,
  isSameYear,
  startOfMonth,
  subDays,
  subMonths
} from 'date-fns';
import { ChevronDown } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

import CalendarIcon from '@/assets/icons/calender.svg';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import {
  Popover,
  PopoverContent,
  PopoverTrigger
} from '@/components/ui/popover';
import { useIsMobile } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';

type Range = { from?: Date; to?: Date };

const getThisMonth = () => ({ from: startOfMonth(new Date()), to: new Date() });

const presets = [
  { key: 'this_month', label: 'This month', getRange: getThisMonth },
  {
    key: 'last_7',
    label: 'Last 7 days',
    getRange: () => ({ from: subDays(new Date(), 6), to: new Date() })
  },
  {
    key: 'last_30',
    label: 'Last 30 days',
    getRange: () => ({ from: subDays(new Date(), 29), to: new Date() })
  },
  {
    key: 'last_quarter',
    label: 'Last quarter',
    getRange: () => ({ from: subMonths(new Date(), 3), to: new Date() })
  },
  {
    key: 'last_year',
    label: 'Last year',
    getRange: () => ({ from: subMonths(new Date(), 12), to: new Date() })
  }
];

function formatRange(range: Range) {
  const { from, to } = range;
  if (!from || !to) return '';

  const sameMonth = isSameMonth(from, to) && isSameYear(from, to);
  if (sameMonth) return `${format(from, 'MMM d')}–${format(to, 'MMM d')}`;

  const sameYear = isSameYear(from, to);
  if (sameYear) return `${format(from, 'MMM d')}–${format(to, 'MMM d')}`;

  return `${format(from, 'MMM d, yyyy')}–${format(to, 'MMM d, yyyy')}`;
}

interface DateRangeSelectorProps {
  className?: string;
  onChange?: (range: Required<Range>) => void;
  onChangeLabel?: (label: string) => void;
}

export default function DateRangeSelector({
  className,
  onChange,
  onChangeLabel
}: DateRangeSelectorProps) {
  const isMobile = useIsMobile();
  const [open, setOpen] = useState(false);
  const [selectedPreset, setSelectedPreset] = useState<string>('this_month');
  const [range, setRange] = useState<Range>(getThisMonth());

  const displayLabel = useMemo(
    () => presets.find((p) => p.key === selectedPreset)?.label ?? 'Custom',
    [selectedPreset]
  );

  const handlePreset = (key: string) => {
    const p = presets.find((x) => x.key === key);
    if (!p) return;
    setSelectedPreset(key);
    const r = p.getRange();
    setRange(r);
    if (r.from && r.to) {
      onChange?.(r as Required<Range>);
      onChangeLabel?.(p.label);
    }
  };

  const handleSelect = (r?: Range) => {
    setRange(r ?? {});
    if (r?.from && r?.to) {
      setSelectedPreset('custom');
      onChange?.(r as Required<Range>);
      onChangeLabel?.('Custom');
      setOpen(false);
    }
  };

  useEffect(() => {
    const handler = () => setOpen(true);
    window.addEventListener('openDateRangeSelector', handler as any);
    return () =>
      window.removeEventListener('openDateRangeSelector', handler as any);
  }, []);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant='outline'
          className={cn('flex items-center gap-3 px-3 py-2 text-sm', className)}
        >
          <span className='flex items-center gap-1 text-grey-700'>
            {displayLabel}
            <ChevronDown className='h-4 w-4 text-grey-500' />
          </span>
          <span className='mx-1 h-6 w-px bg-surface-alternate' />
          <span className='flex items-center gap-2 text-grey-700'>
            <CalendarIcon />
            {formatRange(range)}
          </span>
        </Button>
      </PopoverTrigger>

      <PopoverContent
        className='mx-4 mt-2 w-[calc(100vw-2rem)] border border-divider-secondary bg-white p-3 md:mx-0 md:mt-0 md:w-auto'
        align='center'
        side='bottom'
        sideOffset={8}
      >
        <div className='flex flex-col gap-3 sm:flex-row sm:gap-4'>
          <div className='flex w-full flex-col gap-2 sm:w-[220px]'>
            {presets.map((p) => (
              <Button
                key={p.key}
                variant={selectedPreset === p.key ? 'default' : 'outline'}
                size='sm'
                className='justify-start'
                onClick={() => handlePreset(p.key)}
              >
                {p.label}
              </Button>
            ))}
          </div>
          <div className='sm:border-l sm:border-l-divider-secondary sm:pl-4'>
            <Calendar
              mode='range'
              numberOfMonths={isMobile ? 1 : 2}
              selected={range as any}
              onSelect={handleSelect as any}
            />
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
