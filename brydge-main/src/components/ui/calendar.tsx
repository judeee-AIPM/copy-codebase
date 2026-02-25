'use client';

import { differenceInCalendarDays } from 'date-fns';
import { enUS, fr } from 'date-fns/locale';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import * as React from 'react';
import {
  DayPicker,
  labelNext,
  labelPrevious,
  useDayPicker,
  type DayPickerProps
} from 'react-day-picker';

import { Button, buttonVariants } from '@/components/ui/button';
import { useLocale } from '@/i18n';
import { cn } from '@/lib/utils';

const LOCALES = {
  en: enUS,
  fr: fr
};

export type CalendarProps = DayPickerProps & {
  /**
   * In the year view, the number of years to display at once.
   * @default 12
   */
  yearRange?: number;

  /**
   * Wether to show the year switcher in the caption.
   * @default true
   */
  showYearSwitcher?: boolean;

  monthsClassName?: string;
  monthCaptionClassName?: string;
  weekdaysClassName?: string;
  weekdayClassName?: string;
  monthClassName?: string;
  captionClassName?: string;
  captionLabelClassName?: string;
  buttonNextClassName?: string;
  buttonPreviousClassName?: string;
  navClassName?: string;
  monthGridClassName?: string;
  weekClassName?: string;
  dayClassName?: string;
  dayButtonClassName?: string;
  rangeStartClassName?: string;
  rangeEndClassName?: string;
  selectedClassName?: string;
  todayClassName?: string;
  outsideClassName?: string;
  disabledClassName?: string;
  rangeMiddleClassName?: string;
  hiddenClassName?: string;
};

/**
 * A custom calendar component built on top of react-day-picker.
 * @param props The props for the calendar.
 * @default yearRange 12
 * @returns
 */
function Calendar({
  className,
  showOutsideDays = true,
  showYearSwitcher = true,
  yearRange = 12,
  numberOfMonths,
  ...props
}: CalendarProps) {
  const locale = useLocale();
  const [navView, setNavView] = React.useState<'days' | 'years'>('days');

  const [displayYears, setDisplayYears] = React.useState<{
    from: number;
    to: number;
  }>(
    React.useMemo(() => {
      const currentYear = new Date().getFullYear();
      return {
        from: currentYear - Math.floor(yearRange / 2 - 1),
        to: currentYear + Math.ceil(yearRange / 2)
      };
    }, [yearRange])
  );

  const { onNextClick, onPrevClick, startMonth, endMonth } = props;

  const columnsDisplayed = navView === 'years' ? 1 : numberOfMonths;

  const _monthsClassName = cn('relative flex', props.monthsClassName);
  const _monthCaptionClassName = cn(
    'relative mx-10 flex h-8 items-center justify-center',
    props.monthCaptionClassName
  );
  const _weekdaysClassName = cn('flex flex-row', props.weekdaysClassName);
  const _weekdayClassName = cn(
    'text-grey-400 rounded-none w-9 py-2 font-normal text-xxs',
    props.weekdayClassName
  );
  const _monthClassName = cn('w-full', props.monthClassName);
  const _captionClassName = cn(
    'relative flex items-center justify-center pt-1',
    props.captionClassName
  );
  const _captionLabelClassName = cn(
    'truncate text-sm font-medium',
    props.captionLabelClassName
  );
  const buttonNavClassName = cn(
    buttonVariants({ variant: 'ghost' }),
    'h-8 w-8 bg-transparent min-h-0 p-0 opacity-50 hover:opacity-100',
    'absolute left-1 top-0'
  );

  const _buttonNextClassName = cn(
    buttonNavClassName,
    'right-0',
    props.buttonNextClassName
  );
  const _buttonPreviousClassName = cn(
    buttonNavClassName,
    'left-0',
    props.buttonPreviousClassName
  );
  const _navClassName = cn('flex items-start', props.navClassName);
  const _monthGridClassName = cn('mx-auto mt-2', props.monthGridClassName);
  const _weekClassName = cn('flex w-full', props.weekClassName);
  const _dayClassName = cn(
    'flex w-9 h-9 flex-1 items-center justify-center p-0 text-sm',
    props.dayClassName
  );

  const _dayButtonClassName = cn(
    buttonVariants({ variant: 'ghost' }),
    'h-9 w-9 min-h-0 rounded-none hover:bg-brand-primary/20 text-grey-600 border-[0.5px] border-divider-secondary/30 text-xs font-medium p-0 aria-selected:opacity-100',
    props.dayButtonClassName
  );
  const buttonRangeClassName =
    '[&>button]:bg-brand-primary [&>button]:text-white [&>button]:hover:bg-brand-primary/95 ';

  const _rangeStartClassName = cn(
    buttonRangeClassName,
    'day-range-start [&>button]:rounded-l-md',
    props.rangeStartClassName
  );
  const _rangeEndClassName = cn(
    buttonRangeClassName,
    'day-range-end [&>button]:rounded-r-md',
    props.rangeEndClassName
  );
  const _rangeMiddleClassName = cn(
    'text-white [&>button]:bg-[#5FD08A]/75',
    props.rangeMiddleClassName
  );
  const _selectedClassName = cn(
    '[&>button]:bg-brand-primary [&>button]:text-white [&>button]:hover:bg-brand-primary [&>button]:hover:text-white',
    props.selectedClassName
  );
  const _todayClassName = cn(
    'bg-neutral-100 text-neutral-900 dark:bg-neutral-800 dark:text-neutral-50',
    props.todayClassName
  );
  const _outsideClassName = cn(
    'day-outside text-grey-600 opacity-60 aria-selected:bg-brand-outline/90 aria-selected:text-white dark:text-neutral-400 dark:aria-selected:bg-neutral-800/50 dark:aria-selected:text-neutral-400',
    props.outsideClassName
  );
  const _disabledClassName = cn(
    'day-disabled text-neutral-500 opacity-50 dark:text-neutral-400',
    props.disabledClassName
  );
  const _hiddenClassName = cn('invisible flex-1', props.hiddenClassName);

  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn('p-2 font-figtree', className)}
      classNames={{
        months: _monthsClassName,
        month: _monthClassName,
        month_caption: _monthCaptionClassName,
        month_grid: _monthGridClassName,
        week: _weekClassName,
        weekdays: _weekdaysClassName,
        weekday: _weekdayClassName,
        caption: _captionClassName,
        caption_label: _captionLabelClassName,
        button_next: _buttonNextClassName,
        button_previous: _buttonPreviousClassName,
        nav: _navClassName,
        day: _dayClassName,
        day_button: _dayButtonClassName,
        range_start: _rangeStartClassName,
        range_middle: _rangeMiddleClassName,
        range_end: _rangeEndClassName,
        selected: _selectedClassName,
        today: _todayClassName,
        outside: _outsideClassName,
        disabled: _disabledClassName,
        hidden: _hiddenClassName
      }}
      components={{
        Chevron: ({ orientation }) => {
          const Icon = orientation === 'left' ? ChevronLeft : ChevronRight;
          return <Icon className='h-4 w-4' />;
        },

        Nav: ({ className }) => {
          const { nextMonth, previousMonth, goToMonth } = useDayPicker();

          const isPreviousDisabled = (() => {
            if (navView === 'years') {
              return (
                (startMonth &&
                  differenceInCalendarDays(
                    new Date(displayYears.from - 1, 0, 1),
                    startMonth
                  ) < 0) ||
                (endMonth &&
                  differenceInCalendarDays(
                    new Date(displayYears.from - 1, 0, 1),
                    endMonth
                  ) > 0)
              );
            }
            return !previousMonth;
          })();

          const isNextDisabled = (() => {
            if (navView === 'years') {
              return (
                (startMonth &&
                  differenceInCalendarDays(
                    new Date(displayYears.to + 1, 0, 1),
                    startMonth
                  ) < 0) ||
                (endMonth &&
                  differenceInCalendarDays(
                    new Date(displayYears.to + 1, 0, 1),
                    endMonth
                  ) > 0)
              );
            }
            return !nextMonth;
          })();

          const handlePreviousClick = React.useCallback(() => {
            if (!previousMonth) return;
            if (navView === 'years') {
              setDisplayYears((prev) => ({
                from: prev.from - (prev.to - prev.from + 1),
                to: prev.to - (prev.to - prev.from + 1)
              }));
              onPrevClick?.(
                new Date(
                  displayYears.from - (displayYears.to - displayYears.from),
                  0,
                  1
                )
              );
              return;
            }
            goToMonth(previousMonth);
            onPrevClick?.(previousMonth);
          }, [previousMonth, goToMonth]);

          const handleNextClick = React.useCallback(() => {
            if (!nextMonth) return;
            if (navView === 'years') {
              setDisplayYears((prev) => ({
                from: prev.from + (prev.to - prev.from + 1),
                to: prev.to + (prev.to - prev.from + 1)
              }));
              onNextClick?.(
                new Date(
                  displayYears.from + (displayYears.to - displayYears.from),
                  0,
                  1
                )
              );
              return;
            }
            goToMonth(nextMonth);
            onNextClick?.(nextMonth);
          }, [goToMonth, nextMonth]);

          return (
            <nav className={cn('flex items-center', className)}>
              <Button
                variant='ghost'
                className='absolute left-0 h-8 min-h-0 w-8 bg-transparent p-0'
                type='button'
                tabIndex={isPreviousDisabled ? undefined : -1}
                disabled={isPreviousDisabled}
                aria-label={
                  navView === 'years'
                    ? `Go to the previous ${
                        displayYears.to - displayYears.from + 1
                      } years`
                    : labelPrevious(previousMonth)
                }
                onClick={handlePreviousClick}
              >
                <ChevronLeft className='h-4 w-4' />
              </Button>

              <Button
                variant='ghost'
                className='absolute right-0 h-8 min-h-0 w-8 bg-transparent p-0'
                type='button'
                tabIndex={isNextDisabled ? undefined : -1}
                disabled={isNextDisabled}
                aria-label={
                  navView === 'years'
                    ? `Go to the next ${
                        displayYears.to - displayYears.from + 1
                      } years`
                    : labelNext(nextMonth)
                }
                onClick={handleNextClick}
              >
                <ChevronRight className='h-4 w-4' />
              </Button>
            </nav>
          );
        },

        CaptionLabel: ({ children, ...props }) => {
          if (!showYearSwitcher) return <span {...props}>{children}</span>;
          return (
            <Button
              className='h-8 min-h-0 w-full truncate text-xs font-medium'
              variant='ghost'
              size='sm'
              onClick={() =>
                setNavView((prev) => (prev === 'days' ? 'years' : 'days'))
              }
            >
              {navView === 'days'
                ? children
                : displayYears.from + ' - ' + displayYears.to}
            </Button>
          );
        },

        MonthGrid: ({ className, children, ...props }) => {
          const { goToMonth, selected } = useDayPicker();
          if (navView === 'years') {
            return (
              <div
                className={cn('grid grid-cols-4 gap-y-2', className)}
                {...props}
              >
                {Array.from(
                  { length: displayYears.to - displayYears.from + 1 },
                  (_, i) => {
                    const isBefore =
                      differenceInCalendarDays(
                        new Date(displayYears.from + i, 11, 31),
                        startMonth!
                      ) < 0;

                    const isAfter =
                      differenceInCalendarDays(
                        new Date(displayYears.from + i, 0, 0),
                        endMonth!
                      ) > 0;

                    const isDisabled = isBefore || isAfter;
                    return (
                      <Button
                        key={i}
                        className={cn(
                          'h-8 w-full text-xs font-normal text-foreground',
                          displayYears.from + i === new Date().getFullYear() &&
                            'bg-accent font-medium text-accent-foreground'
                        )}
                        variant='ghost'
                        onClick={() => {
                          setNavView('days');
                          goToMonth(
                            new Date(
                              displayYears.from + i,
                              (selected as Date | undefined)?.getMonth() ?? 0
                            )
                          );
                        }}
                        disabled={navView === 'years' ? isDisabled : undefined}
                      >
                        {displayYears.from + i}
                      </Button>
                    );
                  }
                )}
              </div>
            );
          }
          return (
            <table className={className} {...props}>
              {children}
            </table>
          );
        }
      }}
      numberOfMonths={columnsDisplayed}
      locale={LOCALES[locale]}
      {...props}
    />
  );
}
Calendar.displayName = 'Calendar';

export { Calendar };
