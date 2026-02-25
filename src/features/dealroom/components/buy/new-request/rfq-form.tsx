import { format } from 'date-fns';

import Calendar from '@/assets/icons/calender.svg';
import { RFQ } from '@/features/dealroom/types';

interface RFQFormProps {
  rfq: RFQ;
}

interface FormFieldProps {
  label: string;
  value?: string | number;
  placeholder?: string;
  rightIcon?: React.ReactNode;
}

const FormField = ({
  label,
  value,
  placeholder = '',
  rightIcon
}: FormFieldProps) => (
  <div>
    <label className='mb-1 block text-xs text-grey-500'>{label}</label>
    <div className='flex w-full items-center justify-between rounded-md border border-divider-secondary bg-white px-3 py-2 text-sm text-grey-700'>
      <span className='truncate'>{value || placeholder || '-'}</span>
      {rightIcon ? (
        <span className='ml-2 flex-shrink-0'>{rightIcon}</span>
      ) : null}
    </div>
  </div>
);

export const RFQForm = ({ rfq }: RFQFormProps) => {
  const formatDate = (date: string) => {
    if (!date || date === '0001-01-01T00:00:00Z') return '';
    try {
      return format(new Date(date), 'dd/MM/yyyy');
    } catch {
      return '';
    }
  };

  return (
    <div className='flex flex-col gap-6'>
      <div className='space-y-8 rounded-lg border border-divider-secondary bg-white p-6'>
        <div className='border-grey-200 flex items-center justify-between border-b pb-4'>
          <h2 className='border-b-divider-secondary bg-surface-secondary px-4 py-2 text-lg font-semibold text-grey-800'>
            REQUEST FOR QUOTE
          </h2>
          <button
            className='flex size-8 items-center justify-center rounded bg-green-600 text-white transition-colors hover:bg-green-700'
            aria-label='Add new item'
          >
            <svg
              width='31'
              height='31'
              viewBox='0 0 31 31'
              fill='none'
              xmlns='http://www.w3.org/2000/svg'
            >
              <rect
                width='30.5606'
                height='30.5606'
                rx='5.7301'
                fill='url(#paint0_linear_12703_81404)'
              />
              <g filter='url(#filter0_d_12703_81404)'>
                <path
                  d='M7.06641 11.657C7.06641 10.0413 8.37621 8.73145 9.99194 8.73145H17.4183C19.034 8.73145 20.3438 10.0413 20.3438 11.657C20.3438 13.2727 19.034 14.5825 17.4183 14.5825H9.99194C8.37621 14.5825 7.06641 13.2727 7.06641 11.657Z'
                  fill='url(#paint1_linear_12703_81404)'
                />
                <path
                  d='M10.217 18.9034C10.217 17.2877 11.5268 15.9779 13.1425 15.9779H20.5689C22.1846 15.9779 23.4944 17.2877 23.4944 18.9034C23.4944 20.5191 22.1846 21.8289 20.5689 21.8289H13.1425C11.5268 21.8289 10.217 20.5191 10.217 18.9034Z'
                  fill='url(#paint2_linear_12703_81404)'
                />
              </g>
              <defs>
                <filter
                  id='filter0_d_12703_81404'
                  x='3.79206'
                  y='7.09427'
                  width='22.9764'
                  height='19.6463'
                  filterUnits='userSpaceOnUse'
                  colorInterpolationFilters='sRGB'
                >
                  <feFlood floodOpacity='0' result='BackgroundImageFix' />
                  <feColorMatrix
                    in='SourceAlpha'
                    type='matrix'
                    values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0'
                    result='hardAlpha'
                  />
                  <feOffset dy='1.63717' />
                  <feGaussianBlur stdDeviation='1.63717' />
                  <feComposite in2='hardAlpha' operator='out' />
                  <feColorMatrix
                    type='matrix'
                    values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.25 0'
                  />
                  <feBlend
                    mode='normal'
                    in2='BackgroundImageFix'
                    result='effect1_dropShadow_12703_81404'
                  />
                  <feBlend
                    mode='normal'
                    in='SourceGraphic'
                    in2='effect1_dropShadow_12703_81404'
                    result='shape'
                  />
                </filter>
                <linearGradient
                  id='paint0_linear_12703_81404'
                  x1='8.63614'
                  y1='-0.00373068'
                  x2='8.63614'
                  y2='30.5568'
                  gradientUnits='userSpaceOnUse'
                >
                  <stop stopColor='#30522E' />
                  <stop offset='1' stopColor='#1E331D' />
                </linearGradient>
                <linearGradient
                  id='paint1_linear_12703_81404'
                  x1='7.64567'
                  y1='8.72785'
                  x2='22.3802'
                  y2='21.8252'
                  gradientUnits='userSpaceOnUse'
                >
                  <stop stopColor='#3AFD85' />
                  <stop offset='0.57' stopColor='#03BE4B' />
                  <stop offset='1' stopColor='#03A641' />
                </linearGradient>
                <linearGradient
                  id='paint2_linear_12703_81404'
                  x1='7.64567'
                  y1='8.72785'
                  x2='22.3802'
                  y2='21.8252'
                  gradientUnits='userSpaceOnUse'
                >
                  <stop stopColor='#3AFD85' />
                  <stop offset='0.57' stopColor='#03BE4B' />
                  <stop offset='1' stopColor='#03A641' />
                </linearGradient>
              </defs>
            </svg>
          </button>
        </div>
        <div className='rounded-[6px] border-[0.5px] border-divider-secondary'>
          <div className='grid grid-cols-2 border-b-[0.5px] border-divider-secondary'>
            <div className='space-y-4 border-r-[0.5px] border-divider-secondary p-1 pb-4'>
              <h3 className='text-sm font-medium text-grey-700'>
                Pricing Terms
              </h3>
              <div className='flex flex-col gap-2'>
                <p className='min-h-10 rounded-[6px] bg-surface-secondary p-2 text-grey-500'>
                  {rfq?.pricing_terms?.length > 0
                    ? rfq?.pricing_terms?.join(', ')
                    : 'Pricing Terms Applicable'}
                </p>
                <p className='min-h-10 rounded-[6px] bg-surface-secondary p-2 text-grey-500'>
                  {rfq?.preferred_currency || 'Preferred Currency'}
                </p>
                <p className='min-h-10 rounded-[6px] bg-surface-secondary p-2 text-grey-500'>
                  {rfq?.payment_terms || 'Payment Terms Requested'}
                </p>
              </div>
            </div>
            <div className='space-y-4 rounded-[6px] p-1 pb-4'>
              <h3 className='text-sm font-medium text-grey-700'>
                Quality and Compliance
              </h3>
              <div className='flex flex-col gap-2'>
                <p className='min-h-10 rounded-[6px] bg-surface-secondary p-2 text-grey-500'>
                  {rfq?.documentation_required?.length > 0
                    ? rfq?.documentation_required?.join(', ')
                    : 'Documentation Required'}
                </p>
                <p className='min-h-10 rounded-[6px] bg-surface-secondary p-2 text-grey-500'>
                  {rfq?.quality_standards?.length > 0
                    ? rfq?.quality_standards?.join(', ')
                    : 'Quality Standards'}
                </p>
              </div>
            </div>
          </div>
          <div className='grid grid-cols-2 border-b-[0.5px] border-divider-secondary'>
            <div className='space-y-4 border-r-[0.5px] border-divider-secondary'>
              <h3 className='p-1 text-sm font-medium text-grey-700'>
                Delivery requirements
              </h3>
              <div className='flex flex-col gap-2'>
                <div className='flex flex-col gap-2 border-t-[0.5px] border-divider-secondary p-1'>
                  <p className='text-sm text-grey-800'>Delivery location</p>
                  <p className='min-h-10 rounded-[6px] border-[0.5px] border-divider-secondary p-2 text-grey-500'>
                    {rfq?.shipping_method || 'Shipping Method'}
                  </p>
                </div>
                <div className='grid grid-cols-2 border-[0.5px] border-b-0 border-divider-secondary'>
                  <div className='flex flex-col gap-2 border-b-[0.5px] border-r-[0.5px] border-divider-secondary p-1'>
                    <p className='text-sm text-grey-800'>Port of loading</p>
                    <p className='min-h-10 rounded-[6px] bg-surface-secondary p-2 text-grey-500'>
                      {rfq?.port_of_loading || ''}
                    </p>
                  </div>
                  <div className='flex flex-col gap-2 p-1'>
                    <p className='text-sm text-grey-800'>Port of discharge</p>
                    <p className='min-h-10 rounded-[6px] bg-surface-secondary p-2 text-grey-500'>
                      {rfq?.port_of_discharge || ''}
                    </p>
                  </div>
                  <div className='flex flex-col gap-2 border-r-[0.5px] border-divider-secondary p-1'>
                    <p className='text-sm text-grey-800'>Vessel / Aircraft</p>
                    <p className='min-h-10 rounded-[6px] bg-surface-secondary p-2 text-grey-500'>
                      {rfq?.vessel_aircraft || ''}
                    </p>
                  </div>
                  <div className='flex flex-col gap-2 p-1'>
                    <p className='text-sm text-grey-800'>Voyage no</p>
                    <p className='min-h-10 rounded-[6px] bg-surface-secondary p-2 text-grey-500'>
                      {/* {rfq?.voyage_no || ''} */}
                    </p>
                  </div>
                </div>
              </div>
            </div>
            <div className='space-y-4 border-r-[0.5px] border-divider-secondary'>
              <div className='flex flex-col gap-2'>
                <div className='flex flex-col gap-2 border-t-[0.5px] border-divider-secondary p-1'>
                  <p className='text-sm text-grey-800'>Delivery Timeline</p>
                  <div className='grid grid-cols-2 gap-2'>
                    <FormField
                      label=''
                      value={formatDate(rfq?.delivery_from)}
                      placeholder='From'
                      rightIcon={<Calendar />}
                    />
                    <FormField
                      label=''
                      value={formatDate(rfq?.delivery_to)}
                      placeholder='To'
                      rightIcon={<Calendar />}
                    />
                  </div>
                </div>
                <div className='flex flex-col gap-3'>
                  <div className='flex flex-col gap-2 p-1'>
                    <p className='text-sm text-grey-800'>Shipping method</p>
                    <p className='min-h-10 rounded-[6px] bg-surface-secondary p-2 text-grey-500'>
                      {rfq?.shipping_method || ''}
                    </p>
                  </div>
                  <div className='flex flex-col p-1'>
                    <p className='text-sm text-grey-800'>Order Frequency</p>
                    <p className='min-h-10 rounded-[6px] bg-surface-secondary p-2 text-grey-500'>
                      {rfq?.order_frequency || ''}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className='space-y-4 border-b-[0.5px] border-divider-secondary p-1 pb-4'>
            <h3 className='text-sm font-medium text-grey-700'>
              Commodity Details
            </h3>
            <div className='scrollbar-none overflow-x-auto'>
              <table className='w-full min-w-max border-collapse'>
                <thead>
                  <tr className='bg-surface-secondary'>
                    <th className='border border-divider-secondary p-2 text-left text-xs font-medium text-grey-500'>
                      Product code
                    </th>
                    <th className='border border-divider-secondary p-2 text-left text-xs font-medium text-grey-500'>
                      Description of goods
                    </th>
                    <th className='border border-divider-secondary p-2 text-left text-xs font-medium text-grey-500'>
                      HS code
                    </th>
                    <th className='border border-divider-secondary p-2 text-left text-xs font-medium text-grey-500'>
                      Unit quantity
                    </th>
                    <th className='border border-divider-secondary p-2 text-left text-xs font-medium text-grey-500'>
                      Unit type
                    </th>
                    <th className='border border-divider-secondary p-2 text-left text-xs font-medium text-grey-500'>
                      Quality
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className='border border-divider-secondary p-2 text-sm text-grey-700'>
                      {rfq?.item_name || '-'}
                    </td>
                    <td className='border border-divider-secondary p-2 text-sm text-grey-700'>
                      {rfq?.description || '-'}
                    </td>
                    <td className='border border-divider-secondary p-2 text-sm text-grey-700'>
                      {rfq?.hs_code || '-'}
                    </td>
                    <td className='border border-divider-secondary p-2 text-sm text-grey-700'>
                      {rfq?.quantity ? rfq?.quantity.toLocaleString() : '-'}
                    </td>
                    <td className='border border-divider-secondary p-2 text-sm text-grey-700'>
                      {rfq?.unit || '-'}
                    </td>
                    <td className='border border-divider-secondary p-2 text-sm text-grey-700'>
                      {rfq?.quality_grade || '-'}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className='space-y-4 p-1 pb-4'>
            <h3 className='text-sm font-medium text-grey-700'>Other Details</h3>
            <div className='grid grid-cols-2 gap-2'>
              <p className='min-h-10 rounded-[6px] bg-surface-secondary p-2 text-sm text-grey-500'>
                {rfq?.product_grade || 'Product Grade'}
              </p>
              <p className='min-h-10 rounded-[6px] bg-surface-secondary p-2 text-sm text-grey-500'>
                {rfq?.packaging_requirements || 'Packaging Requirements'}
              </p>
            </div>
            <div className='grid grid-cols-2 gap-2'>
              <p className='min-h-10 rounded-[6px] bg-surface-secondary p-2 text-sm text-grey-500'>
                {rfq?.origin_country || 'Origin Country Preferred'}
              </p>
              <p className='min-h-10 rounded-[6px] bg-surface-secondary p-2 text-sm text-grey-500'>
                {rfq?.shelf_life || 'Shelf Life Required'}
              </p>
              <p className='min-h-10 rounded-[6px] bg-surface-secondary p-2 text-sm text-grey-500'>
                {rfq?.certification_required || 'Certification Required'}
              </p>
              <p className='min-h-10 rounded-[6px] bg-surface-secondary p-2 text-sm text-grey-500'>
                {rfq?.brand || 'Brand If Applicable'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
