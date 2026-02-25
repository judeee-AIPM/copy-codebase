'use client';

import * as SelectPrimitive from '@radix-ui/react-select';
import {
  Check,
  CheckIcon,
  ChevronDown,
  ChevronDownIcon,
  ChevronUp
} from 'lucide-react';
import * as React from 'react';

import { useTranslations } from '@/i18n';
import { cn, extractTextFromLabel } from '@/lib/utils';

import { Button } from './button';
import { Input } from './input';
import { Popover, PopoverContent, PopoverTrigger } from './popover';

const Select = SelectPrimitive.Root;

const SelectGroup = SelectPrimitive.Group;

const SelectValue = SelectPrimitive.Value;

const SelectTrigger = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Trigger>
>(({ className, children, ...props }, ref) => (
  <SelectPrimitive.Trigger
    ref={ref}
    className={cn(
      'flex min-h-10 w-full items-center justify-between whitespace-nowrap rounded-lg border border-border bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-grey-400 focus:outline-none focus:ring-1 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-50 [&>span]:line-clamp-1',
      className
    )}
    {...props}
  >
    <>
      {children}
      <SelectPrimitive.Icon asChild>
        <ChevronDown className='h-4 w-4 opacity-50' />
      </SelectPrimitive.Icon>
    </>
  </SelectPrimitive.Trigger>
));
SelectTrigger.displayName = SelectPrimitive.Trigger.displayName;

const SelectScrollUpButton = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.ScrollUpButton>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.ScrollUpButton>
>(({ className, ...props }, ref) => (
  <SelectPrimitive.ScrollUpButton
    ref={ref}
    className={cn(
      'flex cursor-default items-center justify-center py-1',
      className
    )}
    {...props}
  >
    <ChevronUp className='h-4 w-4' />
  </SelectPrimitive.ScrollUpButton>
));
SelectScrollUpButton.displayName = SelectPrimitive.ScrollUpButton.displayName;

const SelectScrollDownButton = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.ScrollDownButton>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.ScrollDownButton>
>(({ className, ...props }, ref) => (
  <SelectPrimitive.ScrollDownButton
    ref={ref}
    className={cn(
      'flex cursor-default items-center justify-center py-1',
      className
    )}
    {...props}
  >
    <ChevronDown className='h-4 w-4' />
  </SelectPrimitive.ScrollDownButton>
));
SelectScrollDownButton.displayName =
  SelectPrimitive.ScrollDownButton.displayName;

const SelectContent = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Content>
>(({ className, children, position = 'popper', ...props }, ref) => (
  <SelectPrimitive.Portal>
    <SelectPrimitive.Content
      ref={ref}
      className={cn(
        'relative z-50 max-h-96 min-w-[8rem] overflow-hidden rounded-md border border-border bg-card text-foreground shadow-xl data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2',
        position === 'popper' &&
          'data-[side=bottom]:translate-y-1 data-[side=left]:-translate-x-1 data-[side=right]:translate-x-1 data-[side=top]:-translate-y-1',
        className
      )}
      position={position}
      {...props}
    >
      <SelectScrollUpButton />
      <SelectPrimitive.Viewport
        className={cn(
          'p-1',
          position === 'popper' &&
            'h-[var(--radix-select-trigger-height)] w-full min-w-[var(--radix-select-trigger-width)]'
        )}
      >
        {children}
      </SelectPrimitive.Viewport>
      <SelectScrollDownButton />
    </SelectPrimitive.Content>
  </SelectPrimitive.Portal>
));
SelectContent.displayName = SelectPrimitive.Content.displayName;

const SelectLabel = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Label>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Label>
>(({ className, ...props }, ref) => (
  <SelectPrimitive.Label
    ref={ref}
    className={cn('px-2 py-1.5 text-sm font-semibold', className)}
    {...props}
  />
));
SelectLabel.displayName = SelectPrimitive.Label.displayName;

const SelectItem = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Item>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Item>
>(({ className, children, ...props }, ref) => (
  <SelectPrimitive.Item
    ref={ref}
    className={cn(
      'focus:bg-neutral-100 focus:text-neutral-900 dark:focus:bg-neutral-800 dark:focus:text-neutral-50 relative flex w-full cursor-default select-none items-center rounded-sm py-1.5 pl-2 pr-8 text-sm outline-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50',
      className
    )}
    {...props}
  >
    <span className='absolute right-2 flex h-3.5 w-3.5 items-center justify-center'>
      <SelectPrimitive.ItemIndicator>
        <Check className='h-4 w-4' />
      </SelectPrimitive.ItemIndicator>
    </span>
    <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
  </SelectPrimitive.Item>
));
SelectItem.displayName = SelectPrimitive.Item.displayName;

const SelectSeparator = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Separator>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Separator>
>(({ className, ...props }, ref) => (
  <SelectPrimitive.Separator
    ref={ref}
    className={cn('-mx-1 my-1 h-px bg-border', className)}
    {...props}
  />
));
SelectSeparator.displayName = SelectPrimitive.Separator.displayName;

export {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectScrollDownButton,
  SelectScrollUpButton,
  SelectTrigger,
  SelectValue
};

interface SelectProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'onChange'> {
  options: {
    label: React.ReactNode;
    value: string;
  }[];
  onChange: (value: string) => void;
  value?: string;
  modal?: boolean;
  header?: ({ closePopover }: { closePopover: () => void }) => React.ReactNode;
  renderValue?: (value: string) => React.ReactNode;
  placeholder?: string;
  className?: string;
  canSearch?: boolean;
  showDropdownIcon?: boolean;
}

export const SelectOption = React.forwardRef<HTMLButtonElement, SelectProps>(
  (
    {
      onChange,
      options,
      modal,
      value,
      placeholder,
      header,
      className,
      canSearch,
      renderValue,
      showDropdownIcon = true,
      ...props
    },
    ref
  ) => {
    const t = useTranslations('common.select');
    const [searchQuery, setSearchQuery] = React.useState<string>('');

    const [open, setOpen] = React.useState(false);

    const filteredOptions = React.useMemo(() => {
      if (searchQuery) {
        const filtered = options.filter(
          (option) =>
            extractTextFromLabel(option.label)
              .toLowerCase()
              .includes(searchQuery) ||
            option.value.toLowerCase().includes(searchQuery)
        );

        return filtered;
      } else return options;
    }, [options, searchQuery]);

    function handleSearch(event: React.ChangeEvent<HTMLInputElement>) {
      const query = event.target.value.toLowerCase();
      setSearchQuery(query);
    }

    function toggleOption(option: string) {
      const newSelectedValues = option === value ? '' : option;
      onChange(newSelectedValues);
      if (newSelectedValues) {
        setOpen(false);
      }
    }

    return (
      <Popover open={open} onOpenChange={setOpen} modal={modal}>
        <PopoverTrigger asChild>
          <Button
            ref={ref}
            onClick={() => setOpen((prev) => !prev)}
            className={cn(
              'flex h-auto min-h-10 w-full items-center justify-between rounded-lg border border-[#d9d9d9] bg-inherit p-1 px-3 text-gray-800 shadow-none hover:bg-inherit [&_svg]:pointer-events-auto',
              value ? 'ring-1 ring-grey-400' : '',
              className
            )}
            {...props}
          >
            <div className='flex w-full items-center justify-start text-left'>
              {value ? (
                <>
                  {renderValue
                    ? renderValue(value)
                    : options.find((c) => c.value === value)?.label}
                </>
              ) : (
                <span className='text-grey-400'>
                  {placeholder || t('placeholder')}
                </span>
              )}
            </div>
            {showDropdownIcon ? <ChevronDownIcon /> : null}
          </Button>
        </PopoverTrigger>

        <PopoverContent
          usePortal={modal}
          className='z-[52] min-w-[--radix-popover-trigger-width] rounded-lg p-0'
          align='start'
          onEscapeKeyDown={() => setOpen(false)}
        >
          <div className='space-y-1 p-1.5'>
            {(header || canSearch) && (
              <div
                className={cn(
                  // !modal ? 'sticky' : '',
                  'top-0 w-full space-y-2 bg-white pb-2'
                )}
              >
                {header?.({
                  closePopover() {
                    setOpen(false);
                  }
                })}
                {canSearch && (
                  <Input
                    className='min-h-0 rounded-md py-1.5 text-xs'
                    placeholder={t('search')}
                    value={searchQuery}
                    onChange={handleSearch}
                  />
                )}
              </div>
            )}

            <div className='max-h-64 space-y-0.5 overflow-auto'>
              {filteredOptions?.length > 0 ? (
                <div className='flex flex-col gap-0.5'>
                  {filteredOptions.map((option) => {
                    const isSelected = value === option.value;
                    return (
                      <Button
                        key={option.value}
                        onClick={() => toggleOption(option.value)}
                        className={cn(
                          'justify-between px-2 py-1.5 text-sm font-normal text-grey-700',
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
              ) : (
                <div className='flex h-full items-center justify-center py-10 text-sm font-medium text-grey-700'>
                  {t('no_result')}
                </div>
              )}
            </div>
          </div>
        </PopoverContent>
      </Popover>
    );
  }
);

SelectOption.displayName = 'SelectOption';

// export const SelectOption = ({
//   onChange,
//   options,
//   value,
//   placeholder,
//   header,
//   className,
//   canSearch
// }: SelectProps) => {
//   const [filteredOptions, setFilteredOptions] = React.useState(options);
//   const [searchQuery, setSearchQuery] = React.useState<string>('');

//   const [open, setOpen] = React.useState(false);

//   function handleSearch(event: React.ChangeEvent<HTMLInputElement>) {
//     const query = event.target.value.toLowerCase();
//     setSearchQuery(query);
//     const filtered = options.filter(
//       (option) =>
//         extractTextFromLabel(option.label).toLowerCase().includes(query) ||
//         option.value.toLowerCase().includes(query)
//     );
//     setFilteredOptions(filtered);
//   }

//   return (
//     <Select
//       value={value}
//       onValueChange={onChange}
//       open={open}
//       onOpenChange={setOpen}
//     >
//       <SelectTrigger
//         className={cn('text-sm font-medium text-grey-700', className)}
//       >
//         <SelectValue placeholder={placeholder} />
//       </SelectTrigger>

//       <SelectContent className='w-full p-1'>
//         {(header || canSearch) && (
//           <div className='sticky top-0 w-full space-y-2 bg-white pb-2'>
//             {header}
//             {canSearch && (
//               <Input
//                 className='min-h-0 rounded-md py-1.5 text-xs'
//                 placeholder='Search...'
//                 value={searchQuery}
//                 onChange={handleSearch}
//               />
//             )}
//           </div>
//         )}

//         <div className='max-h-64 space-y-0.5 overflow-auto'>
//           {filteredOptions.length > 0 ? (
//             <>
//               {filteredOptions.map((option) => (
//                 <SelectItem
//                   className='rounded-md px-3 py-2'
//                   value={option.value}
//                   key={option.value}
//                 >
//                   {option.label}
//                 </SelectItem>
//               ))}
//             </>
//           ) : (
//             <div className='flex h-full items-center justify-center py-10 text-sm font-medium text-grey-700'>
//               No results found.
//             </div>
//           )}
//         </div>
//       </SelectContent>
//     </Select>
//   );
// };
