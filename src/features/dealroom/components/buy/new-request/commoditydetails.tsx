'use client';

import { Country } from 'country-state-city';
import { ArrowLeft, Info } from 'lucide-react';
import { useMemo } from 'react';
import { useFormContext, Controller } from 'react-hook-form';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  SelectOption
} from '@/components/ui/select';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger
} from '@/components/ui/tooltip';
const tooltipClass =
  'max-w-[320px] rounded-md border border-divider-secondary bg-white p-3 text-xs leading-snug text-grey-700 shadow-lg';
interface CommodityDetailsStepProps {
  onNext?: () => void;
  onBack?: () => void;
  previousStepLabel?: string;
}

export function CommodityDetailsStep({
  onNext,
  onBack,
  previousStepLabel
}: CommodityDetailsStepProps) {
  const { control } = useFormContext();

  const countryOptions = useMemo(() => {
    return Country.getAllCountries().map((c) => ({
      label: (
        <div className='flex items-center gap-2'>
          <span className='text-base'>{c.flag}</span>
          <span className='text-xs sm:text-sm'>
            {c.name} {c.isoCode}
          </span>
        </div>
      ),
      value: c.name
    }));
  }, []);

  return (
    <TooltipProvider>
      <div className='space-y-4 sm:space-y-6'>
        <div className='flex flex-col gap-1'>
          <h4 className='text-2xl font-[600] capitalize text-grey-800 sm:text-3xl'>
            Commodity details
          </h4>
          <p className='text-xs text-grey-400 sm:text-sm'>Incoterms required</p>
        </div>
        <div className='grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4'>
          <div>
            <div className='mb-2 flex items-center gap-2'>
              <label className='block text-xs font-semibold text-gray-900 sm:text-sm'>
                Item Name
              </label>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    type='button'
                    aria-label='Item help'
                    className='text-grey-500 hover:text-grey-700'
                  >
                    <Info size={12} />
                  </button>
                </TooltipTrigger>
                <TooltipContent className='max-w-[300px] rounded-md border border-divider-secondary bg-white text-grey-700 shadow-lg'>
                  Enter the specific name or title of the product you wish to
                  purchase. Be as precise as possible to help suppliers identify
                  the exact item.
                </TooltipContent>
              </Tooltip>
            </div>
            <Controller
              control={control}
              name='commodityDetails.item_name'
              render={({ field }) => (
                <Input
                  {...field}
                  value={field.value || ''}
                  placeholder='Big company'
                  className='h-10 bg-white sm:h-auto'
                />
              )}
            />
          </div>

          <div>
            <div className='mb-2 flex items-center gap-2'>
              <label className='block text-xs font-semibold text-gray-900 sm:text-sm'>
                Description
              </label>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    type='button'
                    aria-label='Description help'
                    className='text-grey-500 hover:text-grey-700'
                  >
                    <Info size={12} />
                  </button>
                </TooltipTrigger>
                <TooltipContent className={tooltipClass}>
                  Provide detailed specifications of the item. Include
                  dimensions, material type, color, or any technical
                  requirements the supplier needs to know to give an accurate
                  quote.
                </TooltipContent>
              </Tooltip>
            </div>
            <Controller
              control={control}
              name='commodityDetails.description'
              render={({ field }) => (
                <Input
                  {...field}
                  value={field.value || ''}
                  placeholder=''
                  className='h-10 bg-white sm:h-auto'
                />
              )}
            />
          </div>
        </div>

        <div className='grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4'>
          <div>
            <div className='mb-2 flex items-center gap-2'>
              <label className='block text-xs font-semibold text-gray-900 sm:text-sm'>
                HS code
              </label>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    type='button'
                    aria-label='HS code help'
                    className='text-grey-500 hover:text-grey-700'
                  >
                    <Info size={12} />
                  </button>
                </TooltipTrigger>
                <TooltipContent className={tooltipClass}>
                  <p className='mb-2'>
                    Enter the standard 6 to 12-digit numerical code used for
                    international product classification.
                  </p>
                  <p className='mb-1'>
                    <span className='font-[700]'>Example:</span> 6109.10 (for
                    Cotton T-shirts).
                  </p>
                  <p>
                    <span className='font-[700]'>Resource:</span> You can find
                    the correct code on the{' '}
                    <a
                      href='https://trade.gov.ng/en/it-is-all-about-tariffs'
                      target='_blank'
                      rel='noreferrer'
                      className='text-blue-600 underline hover:text-blue-700'
                    >
                      Nigeria Customs Service Trade Portal
                    </a>
                  </p>
                </TooltipContent>
              </Tooltip>
            </div>
            {/* <Controller
            control={control}
            name='commodityDetails.hs_code'
            render={({ field }) => (
              <Input
                {...field}
                value={field.value || ''}
                placeholder='Search for code'
                className='h-10 bg-white sm:h-auto'
              />
            )}
          /> */}
            <Controller
              control={control}
              name='commodityDetails.hs_code'
              render={({ field }) => (
                <Select
                  onValueChange={field.onChange}
                  value={field.value || ''}
                >
                  <SelectTrigger className='h-10 bg-white sm:h-auto'>
                    <SelectValue placeholder='Search for code' />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='0101.21'>0101.21</SelectItem>
                    <SelectItem value='0406.30'>0406.30</SelectItem>
                    <SelectItem value='8517.12'>8517.12</SelectItem>
                    <SelectItem value='9403.60'>9403.60</SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
          </div>
          <div>
            <div className='mb-2 flex items-center gap-2'>
              <label className='block text-xs font-semibold text-gray-900 sm:text-sm'>
                Quantity
              </label>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    type='button'
                    aria-label='Quantity help'
                    className='text-grey-500 hover:text-grey-700'
                  >
                    <Info size={12} />
                  </button>
                </TooltipTrigger>
                <TooltipContent className={tooltipClass}>
                  Specify the total number of items or the volume of goods you
                  wish to request in this quote. Ensure this number matches the
                  unit of measurement selected.
                </TooltipContent>
              </Tooltip>
            </div>
            <Controller
              control={control}
              name='commodityDetails.quantity'
              render={({ field }) => (
                <Input
                  {...field}
                  value={field.value ?? ''}
                  type='number'
                  // min='0'
                  placeholder=''
                  className='h-10 bg-white sm:h-auto'
                  onChange={(e) => {
                    const v = e.target.value;
                    field.onChange(v === '' ? undefined : Number(v));
                  }}
                />
              )}
            />
          </div>
        </div>

        <div className='grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4'>
          <div>
            <div className='mb-2 flex items-center gap-2'>
              <label className='block text-xs font-semibold text-gray-900 sm:text-sm'>
                Unit (UoM)
              </label>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    type='button'
                    aria-label='Unit help'
                    className='text-grey-500 hover:text-grey-700'
                  >
                    <Info size={12} />
                  </button>
                </TooltipTrigger>
                <TooltipContent className={tooltipClass}>
                  Select the unit of measurement for your item from the dropdown
                  list (e.g., kg, Liters, Units). This defines how the quantity
                  will be measured and priced.
                </TooltipContent>
              </Tooltip>
            </div>
            <Controller
              control={control}
              name='commodityDetails.unit'
              render={({ field }) => (
                <Select
                  onValueChange={field.onChange}
                  value={field.value || ''}
                >
                  <SelectTrigger className='h-10 bg-white sm:h-auto'>
                    <SelectValue placeholder='Select' />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='kg'>Kilogram (kg)</SelectItem>
                    <SelectItem value='lbs'>Pounds (lbs)</SelectItem>
                    <SelectItem value='ton'>Metric Ton</SelectItem>
                    <SelectItem value='unit'>Unit</SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
          </div>
          <div>
            <div className='mb-2 flex items-center gap-2'>
              <label className='block text-xs font-semibold text-gray-900 sm:text-sm'>
                Quality Grade
              </label>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    type='button'
                    aria-label='Quality grade help'
                    className='text-grey-500 hover:text-grey-700'
                  >
                    <Info size={12} />
                  </button>
                </TooltipTrigger>
                <TooltipContent className={tooltipClass}>
                  Indicate the specific quality level required for this item
                  (e.g., Premium, Standard, Economy, or Industrial Grade) to
                  ensure the product meets your expectations.
                </TooltipContent>
              </Tooltip>
            </div>
            <Controller
              control={control}
              name='commodityDetails.quality_grade'
              render={({ field }) => (
                <Input
                  {...field}
                  value={field.value || ''}
                  placeholder='Enter grade'
                  className='h-10 bg-white sm:h-auto'
                />
              )}
            />
          </div>
        </div>

        <div>
          <div className='mb-2 flex items-center gap-2'>
            <label className='block text-xs font-semibold text-gray-900 sm:text-sm'>
              Product grade
            </label>
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type='button'
                  aria-label='Product grade help'
                  className='text-grey-500 hover:text-grey-700'
                >
                  <Info size={12} />
                </button>
              </TooltipTrigger>
              <TooltipContent className={tooltipClass}>
                Specify the technical or physical classification of the product,
                such as &apos;Food Grade&apos;, &apos;A-Grade&apos;, or
                &apos;Construction Grade&apos;.
              </TooltipContent>
            </Tooltip>
          </div>
          <Controller
            control={control}
            name='commodityDetails.product_grade'
            render={({ field }) => (
              <Input
                {...field}
                value={field.value || ''}
                placeholder='Enter details'
                className='h-10 bg-white sm:h-auto'
              />
            )}
          />
        </div>

        <div className='grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4'>
          <div>
            <div className='mb-2 flex items-center gap-2'>
              <label className='block text-xs font-semibold text-gray-900 sm:text-sm'>
                Origin country preferred
              </label>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    type='button'
                    aria-label='Origin country help'
                    className='text-grey-500 hover:text-grey-700'
                  >
                    <Info size={12} />
                  </button>
                </TooltipTrigger>
                <TooltipContent className={tooltipClass}>
                  Select the specific country where you would like the product
                  to be manufactured or sourced from.
                </TooltipContent>
              </Tooltip>
            </div>
            <Controller
              control={control}
              name='commodityDetails.origin_country'
              render={({ field }) => (
                <SelectOption
                  className='h-10 truncate bg-white px-4 py-2'
                  canSearch
                  showDropdownIcon={!!countryOptions.length}
                  options={countryOptions}
                  onChange={field.onChange}
                  value={field.value || ''}
                  placeholder='Select country'
                />
              )}
            />
          </div>
          <div>
            <div className='mb-2 flex items-center gap-2'>
              <label className='block text-xs font-semibold text-gray-900 sm:text-sm'>
                Brand (if applicable)
              </label>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    type='button'
                    aria-label='Brand help'
                    className='text-grey-500 hover:text-grey-700'
                  >
                    <Info size={12} />
                  </button>
                </TooltipTrigger>
                <TooltipContent className={tooltipClass}>
                  If you require a specific brand (e.g., Samsung, Dangote, HP),
                  enter it here. Leave this blank if you are open to any brand
                  that meets your specifications.
                </TooltipContent>
              </Tooltip>
            </div>
            <Controller
              control={control}
              name='commodityDetails.brand'
              render={({ field }) => (
                <Input
                  {...field}
                  value={field.value || ''}
                  placeholder='Enter your preferred brand'
                  className='h-10 bg-white sm:h-auto'
                />
              )}
            />
          </div>
        </div>

        <div className='grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4'>
          <div>
            <div className='mb-2 flex items-center gap-2'>
              <label className='block text-xs font-semibold text-gray-900 sm:text-sm'>
                Packaging requirements
              </label>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    type='button'
                    aria-label='Packaging help'
                    className='text-grey-500 hover:text-grey-700'
                  >
                    <Info size={12} />
                  </button>
                </TooltipTrigger>
                <TooltipContent className={tooltipClass}>
                  Describe how you want the items to be packed for delivery
                  (e.g., &apos;Vacuum sealed&apos;, &apos;50kg bags&apos;, or
                  &apos;Palletized&apos;) to prevent damage during transit.
                </TooltipContent>
              </Tooltip>
            </div>
            <Controller
              control={control}
              name='commodityDetails.packaging_requirements'
              render={({ field }) => (
                <Input
                  {...field}
                  value={field.value || ''}
                  placeholder='Enter details'
                  className='h-10 bg-white sm:h-auto'
                />
              )}
            />
          </div>
          <div>
            <div className='mb-2 flex items-center gap-2'>
              <label className='block text-xs font-semibold text-gray-900 sm:text-sm'>
                Shelf life required
              </label>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    type='button'
                    aria-label='Shelf life help'
                    className='text-grey-500 hover:text-grey-700'
                  >
                    <Info size={12} />
                  </button>
                </TooltipTrigger>
                <TooltipContent className={tooltipClass}>
                  State the minimum remaining shelf life or expiration period
                  required upon delivery (e.g., &apos;Minimum 12 months
                  remaining&apos;).
                </TooltipContent>
              </Tooltip>
            </div>
            <Controller
              control={control}
              name='commodityDetails.shelf_life'
              render={({ field }) => (
                <Input
                  {...field}
                  value={field.value || ''}
                  placeholder=''
                  className='h-10 bg-white sm:h-auto'
                />
              )}
            />
          </div>
        </div>

        <div>
          <div className='mb-2 flex items-center gap-2'>
            <label className='block text-xs font-semibold text-gray-900 sm:text-sm'>
              Certification required
            </label>
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type='button'
                  aria-label='Certification help'
                  className='text-grey-500 hover:text-grey-700'
                >
                  <Info size={12} />
                </button>
              </TooltipTrigger>
              <TooltipContent className={tooltipClass}>
                List the specific certificates the product must have, such as
                NAFDAC, SONCAP, ISO 9001, or a Certificate of Analysis (COA).
              </TooltipContent>
            </Tooltip>
          </div>
          <Controller
            control={control}
            name='commodityDetails.certification_required'
            render={({ field }) => (
              <Input
                {...field}
                value={field.value || ''}
                placeholder='Enter certifications you need'
                className='h-10 bg-white sm:h-auto'
              />
            )}
          />
        </div>

        <div className='flex flex-col gap-3 pt-4 sm:flex-row sm:pt-6'>
          <Button
            variant='outline'
            className='h-10 flex-1 bg-transparent text-sm sm:h-auto sm:text-base'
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
            className='h-10 flex-1 bg-green-600 text-sm text-white hover:bg-green-700 sm:h-auto sm:text-base'
          >
            Continue
          </Button>
        </div>
      </div>
    </TooltipProvider>
  );
}
