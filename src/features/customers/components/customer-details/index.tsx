'use client';
import { format } from 'date-fns';
import {
  ArrowLeftIcon,
  CheckIcon,
  Clock4,
  CopyIcon,
  Ellipsis,
  MailIcon,
  Phone
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { JSX, ReactNode } from 'react';
import useSWR from 'swr';

import TagIcon from '@/assets/icons/tag.svg';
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
import { cn } from '@/lib/utils';

import { getCustomerInvoices } from '../../api/customer';
import { Customer } from '../../types';
import { EditCustomer } from '../edit-customer';
import { DeleteCustomerConfirmationModal } from '../modals/delete-customer';

import { AddressDetails } from './address-details';
import CustomerInvoices from './invoices';

type CustomerDetailsProps = { customer: Customer };

const TabsData = (i18n: TFunction<'customers.customer_details'>) => [
  {
    label: i18n('tabs.details'),
    value: 'details'
  },
  {
    label: i18n('tabs.invoices'),
    value: 'invoices'
  }
];

export const CustomerDetails = ({ customer }: CustomerDetailsProps) => {
  const t = useTranslations('customers.customer_details');
  const router = useRouter();
  const isMobile = useIsMobile();

  const { data } = useSWR(
    customer ? `/invoices/customer/${customer.id}` : null,
    () => getCustomerInvoices(customer.id)
  );

  function redirect() {
    router.push('/customers');
  }

  return (
    <div className='flex flex-col gap-4 p-4 md:p-6'>
      <div>
        <div className='flex items-center justify-between'>
          <Button
            variant='link'
            asChild
            className='px-0 text-grey-500 hover:no-underline'
          >
            <Link href={paths.dashboard.customers.root()} replace>
              <ArrowLeftIcon />
              <span>{t('breadcrumb.customers')}</span>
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
                      `${paths.dashboard.invoices.create()}?customer=${customer.id}`
                    )
                  }
                  size={'sm'}
                  variant='ghost'
                  className='w-full justify-start px-4'
                >
                  <p className='text-xs font-medium text-grey-700'>
                    {t('button.create_invoice')}
                  </p>
                </Button>
                <EditCustomer
                  customer={customer}
                  trigger={
                    <Button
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

                <DeleteCustomerConfirmationModal
                  customerId={customer.id}
                  trigger={
                    <Button
                      variant='ghost'
                      title={t('actions.delete_customer')}
                      className='w-full justify-start'
                    >
                      <p className='text-xs font-medium text-error-primary'>
                        {t('actions.delete_customer')}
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
          <div className='mx-auto flex w-full flex-col items-center gap-2'>
            <h1 className='text-2xl font-semibold text-grey-800'>
              {customer.name}
            </h1>
            <p className='text-sm text-grey-600'>{customer.email}</p>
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
            <CustomerInformation t={t} customer={customer} />
          </TabsContent>
          <TabsContent value='invoices'>
            {data && <CustomerInvoices invoices={data?.data ?? []} />}
          </TabsContent>
        </Tabs>
      ) : (
        <div className='grid grid-cols-3 gap-6 md:grid-cols-4'>
          <CustomerInformation t={t} customer={customer} />
          <div className='col-span-2 h-full w-full md:col-span-3'>
            <Tabs defaultValue='invoices'>
              <TabsList className='mb-4 border-b border-divider-primary bg-transparent p-0'>
                <TabsTrigger
                  key={TabsData(t)[1].value}
                  value={TabsData(t)[1].value}
                  className='data-[state=active]:text-grey-900 rounded-none border-b-2 border-transparent bg-transparent px-3 py-2 text-sm text-grey-600 data-[state=active]:border-brand-primary'
                >
                  {TabsData(t)[1].label}
                </TabsTrigger>
              </TabsList>
              <TabsContent value='invoices'>
                {data && <CustomerInvoices invoices={data?.data ?? []} />}
              </TabsContent>
            </Tabs>
          </div>
        </div>
      )}
    </div>
  );
};

interface CustomerInformationProps extends CustomerDetailsProps {
  t: TFunction<'customers.customer_details'>;
}

const CustomerInformation = ({ customer, t }: CustomerInformationProps) => {
  const { copyFn, status } = useCopyToClipboard();
  const billingAddress = customer?.addresses?.find(
    (address: any) => address.address_type === 'billing'
  );

  const shippingAddress = customer?.addresses?.find(
    (address: any) => address.address_type === 'shipping'
  );

  const customerDetails = [
    {
      Icon: <Clock4 className='size-4 text-grey-600' />,
      title: t('customer_since'),
      value: customer && format(customer?.created_at, 'MMM dd, yyyy')
    },
    {
      Icon: <TagIcon />,
      title: t('customer_id'),
      value: customer?.id,
      other: (
        <Button
          className=''
          variant='ghost'
          size='icon'
          onClick={() => copyFn(customer?.id, t('id_copied'))}
        >
          {status === 'success' ? (
            <CheckIcon />
          ) : (
            <CopyIcon className='size-3 text-brand-primary' />
          )}
        </Button>
      )
    },
    {
      Icon: <MailIcon className='size-4 text-grey-600' />,
      title: t('customer_email'),
      value: customer.email
    },
    {
      Icon: <Phone className='size-4 text-grey-600' />,
      title: t('customer_phone.title'),
      value: customer?.mobile_number ?? t('customer_phone.not_provided'),
      other: customer?.mobile_number && (
        <div className='flex items-center gap-1'>
          <p className='text-xs text-grey-800'>{billingAddress?.country}</p>
          <p>🇳🇬</p>
        </div>
      )
    }
  ];
  return (
    <div>
      <div className='mb-3 mt-1 flex items-center justify-between max-md:hidden'>
        <p className='font-semibold'>{t('customer_details')}</p>
      </div>
      <div className='rounded-lg bg-surface-alternate p-4'>
        <div className='flex flex-col gap-4'>
          {customerDetails.map((customerDetail, i) => (
            <UserDetail key={i} details={customerDetail} />
          ))}
        </div>
      </div>

      <div className='mt-4 flex flex-col gap-3'>
        <p className='font-semibold'>{t('address.title')}</p>
        <div className='rounded-lg bg-surface-alternate p-4'>
          <p className='mb-2 text-xs font-medium text-grey-800'>
            {t('address.billing_address')}
          </p>
          <AddressDetails addressInfo={billingAddress} />
        </div>
        <div className='rounded-lg bg-surface-alternate p-4'>
          <p className='mb-2 text-xs font-medium text-grey-800'>
            {t('address.shipping_details')}
          </p>
          <AddressDetails addressInfo={shippingAddress} />
        </div>
      </div>
    </div>
  );
};

const UserDetail = ({
  details
}: {
  details: {
    Icon: JSX.Element;
    title: string;
    value?: string;
    other?: ReactNode;
  };
}) => {
  const { Icon } = details;
  return (
    <div className='flex items-center gap-3'>
      <div className='rounded-full border border-divider-primary bg-white p-2 duration-500 hover:bg-surface-alternate max-md:hidden'>
        {Icon}
      </div>
      <div>
        <p className='text-sm text-grey-600'>{details.title}</p>
        <div className='relative flex items-center gap-2'>
          <p
            className={cn(
              'text-xs font-semibold',
              details.value?.includes('not provided')
                ? 'text-grey-400'
                : 'text-grey-900'
            )}
          >
            {details.value}
          </p>
          {details.other && details.other}
        </div>
      </div>
    </div>
  );
};

// const DeleteCustomerConfirmationModal = ({
//   isOpen,
//   toggleOpen,
//   t
// }: {
//   customerId: string;
//   t: TFunction<'customers.customer_details'>;
// } & ModalProps) => {
//   const [isLoading, setIsLoading] = useState(false);

//   const router = useRouter();

//   async function deleteCustomer() {
//     try {
//       setIsLoading(true);
//       await sleep(3000);
//     } catch (error) {
//       logger({ error });
//     } finally {
//       toggleOpen(false);
//       toast.success(t('delete_customer_modal.toast.success'));
//       router.push('/customers');
//       setIsLoading(false);
//     }
//   }
//   return (
//     <Modal
//       open={isOpen}
//       toggleModal={toggleOpen}
//       title={t('delete_customer_modal.title')}
//       footer={
//         <div className='flex items-center justify-end gap-3'>
//           <Button variant='outline'>
//             {t('delete_customer_modal.button.cancel')}
//           </Button>
//           <Button
//             onClick={deleteCustomer}
//             loading={isLoading}
//             variant='outline'
//             className='border-0 shadow-none'
//           >
//             <p className='text-error-primary'>
//               {t('delete_customer_modal.button.delete_customer')}
//             </p>
//           </Button>
//         </div>
//       }
//     >
//       <p className='text-sm font-medium text-grey-600'>
//         {t('delete_customer_modal.description')}
//       </p>
//     </Modal>
//   );
// };
