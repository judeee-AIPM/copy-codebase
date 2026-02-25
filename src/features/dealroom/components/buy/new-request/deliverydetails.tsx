'use client';

import { ArrowLeft, Info } from 'lucide-react';
import { useFormContext, Controller } from 'react-hook-form';

import Calendar from '@/assets/icons/calender.svg';
import { DatePicker } from '@/components/date-picker';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger
} from '@/components/ui/tooltip';

const tooltipClass =
  'max-w-[320px] rounded-md border border-divider-secondary bg-white p-3 text-xs leading-snug text-grey-700 shadow-lg';

interface DeliveryRequirementsStepProps {
  onNext: () => void;
  onBack: () => void;
  previousStepLabel?: string;
}

export function DeliveryRequirementsStep({
  onNext,
  onBack,
  previousStepLabel
}: DeliveryRequirementsStepProps) {
  const { control } = useFormContext();

  return (
    <TooltipProvider>
      <div className='space-y-4 sm:space-y-6'>
        <h4 className='text-2xl font-[600] capitalize text-grey-800 sm:text-3xl'>
          Delivery Requirements
        </h4>

        <div>
          <div className='mb-2 flex items-center gap-2'>
            <label className='block text-xs font-semibold text-gray-900 sm:text-sm'>
              Delivery location
            </label>
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type='button'
                  aria-label='Delivery location help'
                  className='text-grey-500 hover:text-grey-700'
                >
                  <Info size={12} />
                </button>
              </TooltipTrigger>
              <TooltipContent className={tooltipClass}>
                Specify the exact physical address or destination where you
                would like your products to be delivered.
              </TooltipContent>
            </Tooltip>
          </div>
          <Controller
            control={control}
            name='deliveryRequirements.delivery_location'
            render={({ field }) => (
              <Input
                {...field}
                value={field.value || ''}
                placeholder='Enter delivery address'
                className='h-10 bg-white sm:h-auto'
              />
            )}
          />
        </div>

        <div className='grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4'>
          <div>
            <div className='mb-2 flex items-center gap-2'>
              <label className='block text-xs font-semibold text-gray-900 sm:text-sm'>
                Port of loading
              </label>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    type='button'
                    aria-label='Port of loading help'
                    className='text-grey-500 hover:text-grey-700'
                  >
                    <Info size={12} />
                  </button>
                </TooltipTrigger>
                <TooltipContent className={tooltipClass}>
                  Indicate the specific port or shipping location from which you
                  would like your product to be dispatched.
                </TooltipContent>
              </Tooltip>
            </div>
            <Controller
              control={control}
              name='deliveryRequirements.port_of_loading'
              render={({ field }) => (
                <Input
                  {...field}
                  value={field.value || ''}
                  placeholder='Enter port details'
                  className='h-10 bg-white sm:h-auto'
                />
              )}
            />
          </div>

          <div>
            <div className='mb-2 flex items-center gap-2'>
              <label className='block text-xs font-semibold text-gray-900 sm:text-sm'>
                Port of discharge
              </label>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    type='button'
                    aria-label='Port of discharge help'
                    className='text-grey-500 hover:text-grey-700'
                  >
                    <Info size={12} />
                  </button>
                </TooltipTrigger>
                <TooltipContent className={tooltipClass}>
                  Enter the location or port where you want your products to be
                  unloaded (discharged) upon arrival.
                </TooltipContent>
              </Tooltip>
            </div>
            <Controller
              control={control}
              name='deliveryRequirements.port_of_discharge'
              render={({ field }) => (
                <Input
                  {...field}
                  value={field.value || ''}
                  placeholder='Enter port details'
                  className='h-10 bg-white sm:h-auto'
                />
              )}
            />
          </div>
        </div>

        <div>
          <div className='mb-2 flex items-center gap-2'>
            <label className='block text-xs font-semibold text-gray-900 sm:text-sm'>
              Delivery timeline
            </label>
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type='button'
                  aria-label='Delivery timeline help'
                  className='text-grey-500 hover:text-grey-700'
                >
                  <Info size={12} />
                </button>
              </TooltipTrigger>
              <TooltipContent className={tooltipClass}>
                Define the full timeline you would like for the delivery,
                including the expected start date and the final completion date.
              </TooltipContent>
            </Tooltip>
          </div>

          <div className='grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4'>
            <Controller
              control={control}
              name='deliveryRequirements.delivery_from'
              render={({ field }) => (
                <DatePicker
                  mode='single'
                  selected={field.value ? new Date(field.value) : undefined}
                  onSelect={(date) =>
                    field.onChange(date?.toISOString() || null)
                  }
                  trigger={
                    <Button
                      type='button'
                      className='flex h-10 w-full items-center justify-between gap-2 rounded-md border border-divider-secondary bg-white px-3 py-2 hover:bg-gray-50 sm:h-auto'
                    >
                      <span className='truncate text-xs text-grey-600 sm:text-sm'>
                        {field.value
                          ? new Date(field.value).toLocaleDateString()
                          : 'From'}
                      </span>
                      <Calendar />
                    </Button>
                  }
                />
              )}
            />

            <Controller
              control={control}
              name='deliveryRequirements.delivery_to'
              render={({ field }) => (
                <DatePicker
                  mode='single'
                  selected={field.value ? new Date(field.value) : undefined}
                  onSelect={(date) =>
                    field.onChange(date?.toISOString() || null)
                  }
                  trigger={
                    <Button
                      type='button'
                      className='flex h-10 w-full items-center justify-between gap-2 truncate rounded-md border border-divider-secondary bg-white px-3 py-2 text-xs text-grey-600 hover:bg-gray-50 sm:h-auto sm:text-sm'
                    >
                      <span className=''>
                        {field.value
                          ? new Date(field.value).toLocaleDateString()
                          : 'To'}
                      </span>
                      <Calendar />
                    </Button>
                  }
                />
              )}
            />
          </div>
        </div>

        <div>
          <div className='mb-2 flex items-center gap-2'>
            <label className='block text-xs font-semibold text-gray-900 sm:text-sm'>
              Shipping method preferred
            </label>
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type='button'
                  aria-label='Shipping method help'
                  className='text-grey-500 hover:text-grey-700'
                >
                  <Info size={12} />
                </button>
              </TooltipTrigger>
              <TooltipContent className={tooltipClass}>
                Select the mode of transport you would like to use for this
                shipment (e.g., Air Freight, Sea Freight, or Road Transport).
              </TooltipContent>
            </Tooltip>
          </div>
          <Controller
            control={control}
            name='deliveryRequirements.shipping_method'
            render={({ field }) => (
              <Select onValueChange={field.onChange} value={field.value || ''}>
                <SelectTrigger className='h-10 bg-white sm:h-auto'>
                  <SelectValue placeholder='Select shipping method' />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='Sea Freight'>Sea Freight</SelectItem>
                  <SelectItem value='Air Freight'>Air Freight</SelectItem>
                  <SelectItem value='Rail Freight'>Rail Freight</SelectItem>
                  <SelectItem value='Truck/Road'>Truck/Road</SelectItem>
                </SelectContent>
              </Select>
            )}
          />
        </div>

        <div>
          <label className='mb-2 block text-xs font-semibold text-gray-900 sm:text-sm'>
            Vessel / Aircraft
          </label>
          <Controller
            control={control}
            name='deliveryRequirements.vessel_aircraft'
            render={({ field }) => (
              <Input
                {...field}
                value={field.value || ''}
                placeholder='Enter vessel or aircraft name'
                className='h-10 bg-white sm:h-auto'
              />
            )}
          />
        </div>

        <div>
          <div className='mb-2 flex items-center gap-2'>
            <label className='block text-xs font-semibold text-gray-900 sm:text-sm'>
              Order frequency
            </label>
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type='button'
                  aria-label='Order frequency help'
                  className='text-grey-500 hover:text-grey-700'
                >
                  <Info size={12} />
                </button>
              </TooltipTrigger>
              <TooltipContent className={tooltipClass}>
                Specify the frequency of the order—how often you will need this
                delivery to repeat (e.g., One-off, Weekly, or Monthly).
              </TooltipContent>
            </Tooltip>
          </div>
          <Controller
            control={control}
            name='deliveryRequirements.order_frequency'
            render={({ field }) => (
              <Select onValueChange={field.onChange} value={field.value || ''}>
                <SelectTrigger className='h-10 bg-white sm:h-auto'>
                  <SelectValue placeholder='Select order frequency' />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='One-time'>One-time</SelectItem>
                  <SelectItem value='Monthly'>Monthly</SelectItem>
                  <SelectItem value='Quarterly'>Quarterly</SelectItem>
                  <SelectItem value='Yearly'>Yearly</SelectItem>
                </SelectContent>
              </Select>
            )}
          />
        </div>

        <div className='flex flex-col gap-3 pt-4 sm:flex-row sm:pt-6'>
          <Button
            variant='outline'
            className='flex-1 bg-transparent text-sm sm:h-auto sm:text-base'
            onClick={onBack}
            type='button'
          >
            <span className='flex items-center justify-center gap-2'>
              <ArrowLeft size={12} />
              {previousStepLabel || 'Back'}
            </span>
          </Button>
          <Button
            onClick={onNext}
            type='button'
            className='flex-1 text-sm text-white hover:bg-green-700'
          >
            Continue
          </Button>
        </div>
      </div>
    </TooltipProvider>
  );
}
