import { CheckIcon, XCircle, ChevronDown, XIcon } from 'lucide-react';
import * as React from 'react';

import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger
} from '@/components/ui/popover';
import { Separator } from '@/components/ui/separator';
import { useTranslations } from '@/i18n';
import { cn, extractTextFromLabel } from '@/lib/utils';

import { Input } from './input';

interface MultiSelectProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'onChange'> {
  options: {
    label: React.ReactNode;
    value: string;
  }[];
  onChange: (value: string[]) => void;
  value?: string[];
  placeholder?: string;
  animation?: number;
  maxCount?: number;
  modalPopover?: boolean;
  asChild?: boolean;
  className?: string;
  header?: ({ closePopover }: { closePopover: () => void }) => React.ReactNode;
}

export const MultiSelect = React.forwardRef<
  HTMLButtonElement,
  MultiSelectProps
>(
  (
    {
      options,
      onChange,
      header,
      value = [],
      placeholder,
      animation = 0,
      maxCount = 3,
      modalPopover = false,
      disabled,
      className,
      ...props
    },
    ref
  ) => {
    const t = useTranslations('common.select');
    const [filteredOptions, setFilteredOptions] = React.useState(options);
    const [searchQuery, setSearchQuery] = React.useState<string>('');

    const [selectedValues, setSelectedValues] = React.useState<string[]>(value);

    const [isPopoverOpen, setIsPopoverOpen] = React.useState(false);
    const [isAnimating] = React.useState(false);

    function toggleOption(option: string) {
      const newSelectedValues = selectedValues.includes(option)
        ? selectedValues.filter((value) => value !== option)
        : [...selectedValues, option];
      setSelectedValues(newSelectedValues);
      onChange(newSelectedValues);
    }

    React.useEffect(() => {
      setFilteredOptions(options);
    }, [options]);

    function handleClear() {
      setSelectedValues([]);
      onChange([]);
    }

    function handleTogglePopover() {
      setIsPopoverOpen((prev) => !prev);
    }

    function clearExtraOptions() {
      const newSelectedValues = selectedValues.slice(0, maxCount);
      setSelectedValues(newSelectedValues);
      onChange(newSelectedValues);
    }

    function toggleAll() {
      if (selectedValues.length === options.length) {
        handleClear();
      } else {
        const allValues = options.map((option) => option.value);
        setSelectedValues(allValues);
        onChange(allValues);
      }
    }

    function handleSearch(event: React.ChangeEvent<HTMLInputElement>) {
      const query = event.target.value.toLowerCase();
      setSearchQuery(query);

      const filtered = options.filter(
        (option) =>
          extractTextFromLabel(option.label).toLowerCase().includes(query) ||
          option.value.toLowerCase().includes(query)
      );

      setFilteredOptions(filtered);
    }

    return (
      <Popover
        open={isPopoverOpen}
        onOpenChange={setIsPopoverOpen}
        modal={modalPopover}
      >
        <PopoverTrigger asChild>
          <Button
            ref={ref}
            disabled={disabled}
            onClick={handleTogglePopover}
            className={cn(
              'flex h-auto min-h-10 w-full items-center justify-between rounded-lg border border-[#d9d9d9] bg-inherit p-1 shadow-none hover:bg-inherit [&_svg]:pointer-events-auto',
              className
            )}
            {...props}
          >
            {selectedValues.length > 0 ? (
              <div className='flex w-full items-center justify-between px-2'>
                <div className='flex flex-wrap items-center gap-2'>
                  {selectedValues.slice(0, maxCount).map((value) => {
                    const option = options.find((o) => o.value === value);
                    return (
                      <div
                        key={value}
                        className={cn(
                          'flex items-center gap-1 rounded-full border px-2 py-1 text-xs text-grey-700',
                          isAnimating ? 'animate-bounce' : ''
                        )}
                        style={{ animationDuration: `${animation}s` }}
                      >
                        {option?.label}
                        <XCircle
                          className='h-4 w-4 cursor-pointer'
                          onClick={(event) => {
                            event.stopPropagation();
                            toggleOption(value);
                          }}
                        />
                      </div>
                    );
                  })}

                  {selectedValues.length > maxCount && (
                    <div
                      className={cn(
                        'border-foreground/1 flex items-center bg-transparent text-xs text-foreground text-grey-700 hover:bg-transparent',
                        isAnimating ? 'animate-bounce' : ''
                      )}
                      style={{ animationDuration: `${animation}s` }}
                    >
                      {`+ ${selectedValues.length - maxCount} more`}
                      <XCircle
                        className='ml-2 h-4 w-4 cursor-pointer'
                        onClick={(event) => {
                          event.stopPropagation();
                          clearExtraOptions();
                        }}
                      />
                    </div>
                  )}
                </div>
                <div className='flex items-center justify-between'>
                  <XIcon
                    className='mx-2 h-4 cursor-pointer text-grey-400'
                    onClick={(event) => {
                      event.stopPropagation();
                      handleClear();
                      setIsPopoverOpen(false);
                    }}
                  />
                  <Separator
                    orientation='vertical'
                    className='flex h-full min-h-6'
                  />
                  <ChevronDown className='mx-2 h-4 cursor-pointer text-grey-400' />
                </div>
              </div>
            ) : (
              <div className='mx-auto flex w-full items-center justify-between'>
                <span className='px-2 text-sm text-grey-400'>
                  {placeholder || t('placeholder')}
                </span>
                <ChevronDown className='mx-2 h-4 cursor-pointer text-grey-400' />
              </div>
            )}
          </Button>
        </PopoverTrigger>

        <PopoverContent
          className='z-[52] min-w-[--radix-popover-trigger-width] rounded-lg p-0'
          align='start'
          onEscapeKeyDown={() => setIsPopoverOpen(false)}
        >
          <div className='space-y-1 p-1.5'>
            <div className='sticky top-0 w-full space-y-2 bg-white pb-2'>
              {header({
                closePopover() {
                  setIsPopoverOpen(false);
                }
              })}
              <Input
                className='min-h-0 rounded-md py-1.5 text-xs'
                placeholder={t('search')}
                value={searchQuery}
                onChange={handleSearch}
              />
            </div>

            <div className='max-h-64 overflow-auto'>
              {filteredOptions.length === 0 ? (
                <div className='flex h-full items-center justify-center py-8 text-sm font-medium text-grey-700'>
                  {t('no_result')}
                </div>
              ) : (
                <div className='flex flex-col gap-0.5'>
                  {filteredOptions.map((option) => {
                    const isSelected = selectedValues.includes(option.value);
                    return (
                      <Button
                        key={option.value}
                        onClick={() => toggleOption(option.value)}
                        className={cn(
                          'justify-between px-2.5 py-1.5 text-sm font-normal text-grey-700',
                          isSelected
                            ? 'bg-divider-primary/50 font-medium text-grey-800'
                            : ''
                        )}
                        variant='ghost'
                      >
                        <span>{option.label}</span>
                        <CheckIcon
                          className={cn(
                            'h-4 w-4',
                            isSelected
                              ? 'text-grey-600'
                              : 'text-transparent opacity-50 [&_svg]:invisible'
                          )}
                        />
                      </Button>
                    );
                  })}
                </div>
              )}
            </div>

            {filteredOptions?.length > 0 && (
              <div className='w-full bg-white'>
                <Button
                  className={cn(
                    'w-full justify-between px-2.5 py-1.5 font-normal text-grey-700',
                    selectedValues.length === options.length
                      ? 'bg-divider-primary/50 font-medium text-grey-800'
                      : ''
                  )}
                  variant='ghost'
                  key='all'
                  onClick={toggleAll}
                >
                  <span>({t('select_all')})</span>
                  <CheckIcon
                    className={cn(
                      'h-4 w-4',
                      selectedValues.length === options.length
                        ? 'text-grey-600'
                        : 'text-transparent opacity-50 [&_svg]:invisible'
                    )}
                  />
                </Button>
              </div>
            )}
          </div>
        </PopoverContent>
      </Popover>
    );
  }
);

MultiSelect.displayName = 'MultiSelect';
