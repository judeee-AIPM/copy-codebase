'use client';

import { Eye, EyeClosed } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import useSWR from 'swr';

import CustomerIcon from '@/assets/icons/overview/customer.svg';
import InvoiceIcon from '@/assets/icons/overview/invoice.svg';
import MoreIcon from '@/assets/icons/overview/more.svg';
import Send from '@/assets/icons/overview/send.svg';
import WalletIcon from '@/assets/icons/overview/wallet.svg';
import { Modal } from '@/components/modal';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { paths } from '@/config/paths';
import { useTranslations } from '@/i18n';
import { formatCurrencyWithSymbol, getCurrencySymbol } from '@/lib/currency';
import { koboToNaira } from '@/lib/utils';
import { useBusiness } from '@/store';
import { Currencies } from '@/types/currency';

import { getBusinessWallets, getRates } from '../../api';

import AccountDetailsModal from './account-details-modal';
import CurrencySwitchSelector from './currency-switch-selector';
import { RelativeTime } from './wallet-balance-card-time';

export function WalletBalanceCard() {
  const [isLoading] = useState(false);
  const t = useTranslations('overview.balance');
  const tr = useTranslations('overview.rate_today');
  const [isBalanceVisible, setIsBalanceVisible] = useState(false);
  const [isAccountDetailsOpen, setIsAccountDetailsOpen] = useState(false);
  const [isMoreActionsOpen, setIsMoreActionsOpen] = useState(false);
  const [balanceCurrency, setBalanceCurrency] = useState(Currencies.NGN);
  const [balance, setBalance] = useState(0);
  const [accounts, setAccounts] = useState([]);
  const business = useBusiness((state) => state.business);

  const { data } = useSWR(
    business?.id ? `/wallets/business/${business.id}` : null,
    () => getBusinessWallets(business.id)
  );

  useEffect(() => {
    if (data?.data && data.data.length) {
      const wallets = data.data;
      const preferredWallet =
        wallets.find((w) => w.currency === Currencies.NGN) ?? wallets[0];

      setAccounts(preferredWallet?.virtual_account ?? []);
      setBalance(preferredWallet?.balance ?? 0);
      setBalanceCurrency(preferredWallet?.currency ?? Currencies.NGN);
    }
  }, [data]);

  const lastUpdatedDate = useMemo(
    () => (data?.data?.[0] ? new Date(data.data?.[0].updated_at) : new Date()),
    [data]
  );

  const { data: rates } = useSWR(`/rates/`, getRates);

  const destinationRate = rates?.data?.find(
    (rate) =>
      rate.origin_currency === 'USD' && rate.destination_currency === 'NGN'
  )?.rate;

  return (
    <div className='flex flex-1 flex-col justify-center gap-3 rounded-[12px] border-[0.5px] border-divider-secondary bg-white p-4 pb-2 max-md:col-span-full max-sm:-mt-3 max-sm:border-none max-sm:bg-surface-alternate max-sm:pb-4'>
      {isLoading ? (
        <Skeleton />
      ) : (
        <>
          <div className='max-sm:hidden'>
            <div className='flex items-baseline justify-between gap-3'>
              <p className='text-grey-700 max-md:text-sm'>{t('title')}</p>
              <CurrencySwitchSelector
                title={t('switch_wallet')}
                setBalanceCurrency={setBalanceCurrency}
                currentBalanceCurrency={balanceCurrency}
                wallets={data?.data ?? []}
                setBalance={setBalance}
                setAccounts={setAccounts}
                accounts={accounts}
              />
            </div>

            <div className='flex flex-wrap justify-between gap-3'>
              <div className='flex w-full flex-col'>
                <div className='flex items-center gap-3'>
                  {data?.data && (
                    <h2 className='text-2xl font-semibold leading-[32px] text-grey-800 md:text-[28px] md:leading-[36px]'>
                      {isBalanceVisible
                        ? formatCurrencyWithSymbol(
                            koboToNaira(balance ?? data?.data[0]?.balance),
                            balanceCurrency ?? data?.data[0]?.currency
                          )
                        : `${getCurrencySymbol(balanceCurrency ?? data?.data[0]?.currency)}*********`}
                    </h2>
                  )}
                  <button
                    onClick={() => setIsBalanceVisible(!isBalanceVisible)}
                    className='focus:outline-none'
                  >
                    {isBalanceVisible ? (
                      <EyeClosed className='h-8 w-4 text-grey-400' />
                    ) : (
                      <Eye className='h-4 w-4 text-grey-400' />
                    )}
                  </button>
                </div>
                <div className='items-center md:flex md:justify-between'>
                  <p className='text-sm text-grey-400 max-md:hidden lg:flex'>
                    {t('updated')} {<RelativeTime date={lastUpdatedDate} />}
                  </p>

                  <Link href={'/wallets'}>
                    <Button
                      variant={'ghost'}
                      size='sm'
                      className='p-0'
                      // onClick={() =>
                      //   setIsAccountDetailsOpen(!isAccountDetailsOpen)
                      // }
                    >
                      <p className='text-sm font-medium text-brand-primary'>
                        {t('view')}
                      </p>
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </div>
          <div className='hidden max-sm:block'>
            <div className='flex items-baseline justify-between gap-3'>
              <p className='text-sm text-grey-700'>Total balance</p>
              <Button
                variant={'ghost'}
                size='sm'
                className='p-0'
                onClick={() => setIsAccountDetailsOpen(!isAccountDetailsOpen)}
              >
                <p className='text-sm font-medium text-brand-primary'>View</p>
              </Button>
            </div>

            <div className='mt-2 flex items-center gap-2'>
              {data?.data && (
                <h2 className='text-2xl font-semibold leading-[32px] text-grey-800'>
                  {isBalanceVisible
                    ? formatCurrencyWithSymbol(
                        koboToNaira(balance ?? data?.data[0]?.balance),
                        balanceCurrency ?? data?.data[0]?.currency
                      )
                    : `${getCurrencySymbol(balanceCurrency ?? data?.data[0]?.currency)}*****`}
                </h2>
              )}
              <button
                onClick={() => setIsBalanceVisible(!isBalanceVisible)}
                className='focus:outline-none'
              >
                {isBalanceVisible ? (
                  <EyeClosed className='h-4 w-4 text-grey-400' />
                ) : (
                  <Eye className='h-4 w-4 text-grey-400' />
                )}
              </button>
              <CurrencySwitchSelector
                title=''
                setBalanceCurrency={setBalanceCurrency}
                currentBalanceCurrency={balanceCurrency}
                wallets={data?.data ?? []}
                setBalance={setBalance}
                setAccounts={setAccounts}
                accounts={accounts}
              />
            </div>

            <div className='mt-4 flex items-center gap-2'>
              <Link href='/payments/send-money' className='flex-1'>
                <Button className='hover:bg-brand-primary/90 w-full gap-2 bg-brand-primary text-white'>
                  <Send className='h-4 w-4' />
                  Send
                </Button>
              </Link>
              <Button
                variant='outline'
                onClick={() => setIsAccountDetailsOpen(!isAccountDetailsOpen)}
                className='flex-1 gap-2 border-divider-secondary'
              >
                <WalletIcon />
                Fund
              </Button>
              <Button
                variant='outline'
                size='icon'
                className='rounded-full border-divider-secondary'
                onClick={() => setIsMoreActionsOpen(true)}
              >
                <MoreIcon />
              </Button>
            </div>
            <div className='mt-4 flex items-center justify-between text-sm'>
              <p className='text-grey-700'>Today&lsquo;s rates</p>
              <p className='text-grey-700'>
                $1.00 = ₦{destinationRate ?? 'N/A'}
              </p>
            </div>
            <Modal
              open={isMoreActionsOpen}
              toggleModal={setIsMoreActionsOpen}
              title='More'
              // hideTitle
              autoClose
              className=''
            >
              <div className='grid grid-cols-2 gap-3'>
                <Link href={paths.dashboard.customers.add()} className='w-full'>
                  <Button
                    variant='outline'
                    className='flex w-full flex-col items-start gap-2 rounded-lg border border-divider-secondary p-4'
                  >
                    <span className='text-sm font-medium text-grey-800'>
                      Create customer
                    </span>
                    <span className='text-grey-700'>
                      <CustomerIcon />
                    </span>
                  </Button>
                </Link>
                <Link
                  href={paths.dashboard.invoices.create()}
                  className='w-full'
                >
                  <Button
                    variant='outline'
                    className='flex w-full flex-col items-start gap-2 rounded-lg border border-divider-secondary p-4'
                  >
                    <span className='text-sm font-medium text-grey-800'>
                      Create invoice
                    </span>
                    <span className='text-grey-700'>
                      <InvoiceIcon />
                    </span>
                  </Button>
                </Link>
              </div>
            </Modal>
          </div>

          <div className='mt-3 flex w-full justify-between border-t border-divider-primary pt-3 max-sm:hidden md:hidden'>
            <p className='text-sm text-grey-700'>{tr('title')}</p>
            <p className='text-sm text-grey-700'>
              $1.00 = ₦{destinationRate ?? 'N/A'}
            </p>
          </div>
        </>
      )}
      <AccountDetailsModal
        isOpen={isAccountDetailsOpen}
        toggleOpen={(value) => setIsAccountDetailsOpen(value)}
        accounts={
          accounts?.length > 0 ? accounts : data?.data?.[0]?.virtual_account
        }
      />
    </div>
  );
}
