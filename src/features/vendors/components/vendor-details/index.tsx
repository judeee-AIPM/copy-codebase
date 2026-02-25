'use client';
import { format } from 'date-fns';
import {
  ArrowLeftIcon,
  CheckIcon,
  // Clock4,
  CopyIcon,
  Ellipsis
  // MailIcon
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
// import { JSX, ReactNode } from 'react';
import useSWR from 'swr';

// import TagIcon from '@/assets/icons/tag.svg';

import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger
} from '@/components/ui/popover';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { paths } from '@/config/paths';
import { useCopyToClipboard } from '@/hooks/use-copy-to-clipboard';
import { useIsMobile } from '@/hooks/use-mobile';
import { useTranslations } from '@/i18n';
import { TFunction } from '@/i18n/types';
import { shortenUUID } from '@/lib/utils';

import { getVendor } from '../../api';
import { EditVendor } from '../edit-vendor';
import { DeleteVendorConfirmationModal } from '../modals/delete-vendor';

import { VendorDetailsSkeleton } from './loader';
import VendorPayments from './payments';

// import { Vendor } from '../../types';

type VendorDetailsProps = { vendorID: string | string[] };

const TabsData = (i18n: TFunction<'vendors.vendor_details'>) => [
  {
    label: 'Summary',
    value: 'details'
  },
  {
    label: i18n('tabs.payments'),
    value: 'payments'
  }
];

export const VendorDetails = ({ vendorID }: VendorDetailsProps) => {
  const t = useTranslations('vendors.vendor_details');

  const router = useRouter();
  const isMobile = useIsMobile();

  const { data: vendor, isLoading } = useSWR(
    vendorID ? `/vendors/${vendorID}` : null,
    () => getVendor(vendorID)
  );

  function redirect() {
    router.push('/vendors');
  }

  return isLoading ? (
    <VendorDetailsSkeleton />
  ) : (
    <div className='flex flex-col gap-4 p-4 md:p-6'>
      <div>
        <div className='flex items-center justify-between'>
          <Button
            variant='link'
            asChild
            className='px-0 text-grey-500 hover:no-underline'
          >
            <Link href={paths.dashboard.vendors.root()} replace>
              <ArrowLeftIcon />
              <span>{t('breadcrumb.vendors')}</span>
            </Link>
          </Button>
          <div className='relative flex gap-2'>
            <Popover>
              <PopoverTrigger>
                <div className=''>
                  <Ellipsis size={12} />
                </div>
              </PopoverTrigger>
              <PopoverContent className='w-[160px] rounded-lg border border-divider-primary p-0'>
                <div className='p-3 pb-1'>
                  <p className='text-[10px] font-medium uppercase text-grey-500'>
                    {t('actions.account')}
                  </p>
                </div>
                <Button
                  onClick={() =>
                    router.push(
                      `${paths.dashboard.payments.sendMoney()}?vendor=${vendor?.data?.id}`
                    )
                  }
                  size={'sm'}
                  variant='ghost'
                  className='w-full justify-start px-4'
                >
                  <p className='text-xs font-medium text-grey-700'>
                    {t('button.create_payment')}
                  </p>
                </Button>
                <EditVendor
                  vendor={vendor?.data}
                  trigger={
                    <Button
                      disabled={!vendor}
                      variant='ghost'
                      title={t('actions.edit_information')}
                      className='w-full justify-start'
                    >
                      <p className='text-xs font-medium text-grey-700'>
                        {t('actions.edit_information')}
                      </p>
                    </Button>
                  }
                />

                <DeleteVendorConfirmationModal
                  vendorId={vendor?.data?.id}
                  trigger={
                    <Button
                      disabled={!vendor}
                      variant='ghost'
                      title={t('actions.delete_vendor')}
                      className='w-full justify-start'
                    >
                      <p className='text-xs font-medium text-error-primary'>
                        {t('actions.delete_vendor')}
                      </p>
                    </Button>
                  }
                  onSuccess={redirect}
                />
              </PopoverContent>
            </Popover>
          </div>
        </div>
        <div className='mt-1 flex items-center justify-between'>
          <div className='flex w-full flex-col items-center gap-2'>
            <h1 className='text-2xl font-semibold text-grey-800'>
              {vendor?.data?.first_name} {vendor?.data?.last_name}
            </h1>
            <p className='text-sm text-grey-700'>{vendor?.data?.email}</p>
          </div>
        </div>
      </div>
      {isMobile ? (
        <Tabs defaultValue='details'>
          <TabsList className='mb-4 border-b border-divider-primary bg-transparent p-0'>
            {TabsData(t).map((tab) => (
              <TabsTrigger
                key={tab.value}
                value={tab.value}
                className='data-[state=active]:text-grey-900 rounded-none border-b-2 border-transparent bg-transparent px-3 py-2 text-sm text-grey-600 data-[state=active]:border-brand-primary'
              >
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>
          <TabsContent value='details'>
            <VendorInformation t={t} vendor={vendor?.data} />
          </TabsContent>
          <TabsContent value='payments'>
            <VendorPayments payments={vendor?.data?.transactions ?? []} />
          </TabsContent>
        </Tabs>
      ) : (
        <div className='grid grid-cols-3 gap-6 md:grid-cols-4'>
          <VendorInformation t={t} vendor={vendor?.data} />
          <div className='col-span-2 h-full w-full md:col-span-3'>
            <Tabs defaultValue='payments'>
              <TabsList className='mb-4'>
                <TabsTrigger
                  key={TabsData(t)[1].value}
                  value={TabsData(t)[1].value}
                >
                  {TabsData(t)[1].label}
                </TabsTrigger>
              </TabsList>
              <TabsContent value='payments'>
                <VendorPayments payments={vendor?.data?.transactions} />
              </TabsContent>
            </Tabs>
          </div>
        </div>
      )}
    </div>
  );
};

// interface VendorInformationProps extends VendorDetailsProps {
//   t: TFunction<'vendors.vendor_details'>;
// }

const VendorInformation = ({ vendor, t }) => {
  const { copyFn, status } = useCopyToClipboard();

  // const vendorBankInfo = [
  //   ...(vendor?.bank_details?.bank_branch
  //     ? [
  //         {
  //           title: t('bank_details.bank_branch'),
  //           value: vendor?.bank_details?.bank_branch
  //         }
  //       ]
  //     : []),
  //   ...(vendor?.bank_details?.iban
  //     ? [
  //         {
  //           title: t('bank_details.iban'),
  //           value: vendor?.bank_details?.iban
  //         }
  //       ]
  //     : []),
  //   {
  //     title: t('bank_details.currency'),
  //     value: vendor?.bank_details?.currency
  //   },
  //   ...(vendor?.bank_details?.bank_address
  //     ? [
  //         {
  //           title: t('bank_details.bank_address'),
  //           value: vendor?.bank_details?.bank_address
  //         }
  //       ]
  //     : []),
  //   {
  //     title: t('bank_details.bank_name'),
  //     value: vendor?.bank_details?.bank_name
  //   },
  //   {
  //     title: t('bank_details.account_number'),
  //     value: vendor?.bank_details?.account_number
  //   },
  //   {
  //     title: t('bank_details.account_name'),
  //     value: vendor?.bank_details?.account_name?.toUpperCase()
  //   }
  // ].filter((v) => !!v);

  const vendorMobileMoneyInfo = [
    {
      title: t('mobile_money_details.mobile_number'),
      value: vendor?.mobile_money_details?.mobile_number
    },
    {
      title: t('mobile_money_details.local_currency'),
      value: vendor?.mobile_money_details?.local_currency
    },
    {
      title: t('mobile_money_details.network'),
      value: vendor?.mobile_money_details?.network
    },
    {
      title: t('mobile_money_details.account_name'),
      value: vendor?.mobile_money_details?.account_name?.toUpperCase()
    }
  ];

  const shippingAddressValue =
    (vendor as any)?.address || vendor?.bank_details?.bank_address;
  const shippingAddressLines =
    typeof shippingAddressValue === 'string'
      ? [shippingAddressValue]
      : shippingAddressValue
        ? [
            shippingAddressValue.street,
            shippingAddressValue.city,
            shippingAddressValue.state,
            shippingAddressValue.country,
            shippingAddressValue.zip_code
          ].filter(Boolean)
        : [];

  // const customerDetails = [
  //   {
  //     Icon: <Clock4 className='size-4 text-grey-600' />,
  //     title: t('vendor_since'),
  //     value: vendor && format(vendor?.created_at, 'MMM do, yyyy')
  //   },
  //   {
  //     Icon: <TagIcon />,
  //     title: t('vendor_id'),
  //     value: shortenUUID(vendor?.id ?? ''),
  //     other: (
  //       <Button
  //         className=''
  //         variant='ghost'
  //         size='icon'
  //         onClick={() => copyFn(vendor?.id, t('id_copied'))}
  //       >
  //         {status === 'success' ? (
  //           <CheckIcon />
  //         ) : (
  //           <CopyIcon className='size-3 text-brand-primary' />
  //         )}
  //       </Button>
  //     )
  //   },
  //   {
  //     Icon: <MailIcon className='size-4 text-grey-600' />,
  //     title: t('vendor_email'),
  //     value: vendor?.email
  //   }
  // ];

  return (
    <div className='mt-1 space-y-4'>
      <div className='mb-1 max-md:hidden'>
        <p className='font-semibold'>{t('vendor_details')}</p>
      </div>

      {/* Vendor Details card */}
      <div className='rounded-lg bg-surface-alternate p-4'>
        <div className='flex flex-col gap-3'>
          {vendor?.vendor_type && (
            <div className='flex items-center justify-between'>
              <p className='text-xs text-grey-600'>Vendor type</p>
              <p className='text-xs font-medium capitalize text-grey-800'>
                {vendor.vendor_type}
              </p>
            </div>
          )}
          <div className='flex items-center justify-between'>
            <p className='text-xs text-grey-600'>{t('vendor_since')}</p>
            <p className='text-xs font-medium text-grey-800'>
              {vendor && format(vendor?.created_at, 'MMM d, yyyy')}
            </p>
          </div>
          <div className='flex items-center justify-between'>
            <p className='text-xs text-grey-600'>{t('vendor_id')}</p>
            <p className='text-xs font-medium text-grey-800'>
              {shortenUUID(vendor?.id ?? '')}
            </p>
          </div>
          <div className='flex items-center justify-between'>
            <p className='text-xs text-grey-600'>{t('vendor_email')}</p>
            <p className='text-xs font-medium text-grey-800'>{vendor?.email}</p>
          </div>
          {vendor?.phone_number ? (
            <div className='flex items-center justify-between'>
              <p className='text-xs text-grey-600'>Mobile number</p>
              <p className='text-xs font-medium text-grey-800'>
                {vendor.phone_number}
              </p>
            </div>
          ) : null}
        </div>
      </div>

      {/* Bank account card */}
      {vendor?.bank_details ? (
        <div className='space-y-3'>
          <p className='font-semibold'>{t('bank_details.bank_account')}</p>
          <div className='rounded-lg bg-surface-alternate p-4'>
            <div className='flex flex-col gap-3'>
              <div className='flex items-center justify-between'>
                <p className='text-xs text-grey-600'>Payment type</p>
                <p className='text-xs font-medium text-grey-800'>
                  {vendor?.paymentMethod === 'mobile_money'
                    ? 'Mobile money'
                    : 'Bank transfer'}
                </p>
              </div>
              <div className='flex items-center justify-between'>
                <p className='text-xs text-grey-600'>Account name</p>
                <p className='text-xs font-medium text-grey-800'>
                  {vendor?.bank_details?.account_name}
                </p>
              </div>
              <div className='flex items-center justify-between'>
                <p className='text-xs text-grey-600'>Bank</p>
                <p className='text-xs font-medium text-grey-800'>
                  {vendor?.bank_details?.bank_name}
                </p>
              </div>
              <div className='flex items-center justify-between'>
                <p className='text-xs text-grey-600'>Account number</p>
                <div className='flex items-center gap-2'>
                  <p className='text-xs font-medium text-grey-800'>
                    {vendor?.bank_details?.account_number}
                  </p>
                  <Button
                    className='h-6 w-6'
                    variant='ghost'
                    size='icon'
                    onClick={() =>
                      copyFn(
                        vendor?.bank_details?.account_number,
                        t('id_copied')
                      )
                    }
                  >
                    {status === 'success' ? (
                      <CheckIcon className='h-3 w-3' />
                    ) : (
                      <CopyIcon className='h-3 w-3 text-brand-primary' />
                    )}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {/* Shipping address card (optional) */}
      {shippingAddressLines.length > 0 ? (
        <div className='space-y-3'>
          <p className='font-semibold'>Shipping address</p>
          <div className='rounded-lg bg-surface-alternate p-4'>
            <div className='space-y-1 text-xs text-grey-800'>
              {shippingAddressLines.map((line, idx) => (
                <p key={idx}>{line}</p>
              ))}
              {vendor?.phone_number && <p>{vendor.phone_number}</p>}
            </div>
          </div>
        </div>
      ) : null}

      {/* Mobile money card */}
      {vendor?.mobile_money_details ? (
        <div className='space-y-3'>
          <p className='font-semibold'>
            {t('mobile_money_details.mobile_money')}
          </p>
          <div className='rounded-lg bg-surface-alternate p-4'>
            <div className='flex flex-col gap-3'>
              {vendorMobileMoneyInfo.map((info, i) => (
                <div key={i} className='flex items-center justify-between'>
                  <p className='text-xs text-grey-600'>{info.title}</p>
                  <p className='text-xs font-medium text-grey-800'>
                    {info.value}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};

// const UserDetail = ({
//   details
// }: {
//   details: {
//     Icon: JSX.Element;
//     title: string;
//     value?: string;
//     other?: ReactNode;
//   };
// }) => {
//   const { Icon } = details;
//   return (
//     <div className='flex items-center gap-3'>
//       <div className='rounded-full border border-divider-primary bg-white p-2 duration-500 hover:bg-surface-alternate max-md:hidden'>
//         {Icon}
//       </div>
//       <div>
//         <p className='text-sm'>{details.title}</p>
//         <div className='relative flex items-center gap-2'>
//           <p
//             className={cn(
//               'text-xs font-semibold',
//               details.value?.includes('not provided')
//                 ? 'text-grey-400'
//                 : 'text-grey-800'
//             )}
//           >
//             {details.value}
//           </p>
//           {details.other && details.other}
//         </div>
//       </div>
//     </div>
//   );
// };
