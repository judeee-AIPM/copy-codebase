import * as React from 'react';

import { Calendar, CalendarProps } from '@/components/ui/calendar';
import {
  Popover,
  PopoverContent,
  PopoverTrigger
} from '@/components/ui/popover';

type DatePickerProps = CalendarProps & {
  trigger: React.ReactNode;
};

export const DatePicker = ({ trigger, ...restProps }: DatePickerProps) => {
  return (
    <Popover modal>
      <PopoverTrigger asChild>{trigger}</PopoverTrigger>
      <PopoverContent
        className='w-auto border-[0.5px] bg-white p-0'
        align='start'
      >
        <Calendar autoFocus {...restProps} />
      </PopoverContent>
    </Popover>
  );
};
