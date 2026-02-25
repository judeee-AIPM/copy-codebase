// 'use client';

// import { PlusIcon } from 'lucide-react';
// import React, { useState } from 'react';

// // import { Modal } from '@/components/modal';
// import { Button } from '@/components/ui/button';
// import {
//   DropdownMenu,
//   DropdownMenuContent,
//   DropdownMenuGroup,
//   DropdownMenuItem,
//   DropdownMenuTrigger
// } from '@/components/ui/dropdown-menu';
// import {
//   Popover,
//   PopoverContent,
//   PopoverTrigger
// } from '@/components/ui/popover';
// import { useIsMobile } from '@/hooks/use-mobile';
// import { useFormatter, useTranslations } from '@/i18n';
// import { koboToNaira } from '@/lib/utils';
// // import { StatusProps } from '@/types';

// // import { FundAccountDataType } from '../../types';
// import { BankTransfer } from '../bank-transfer';
// // import { MobileMoneyForm } from '../mobile-money-form';

// // type ItemProps = {
// //   currency: {
// //     code: string;
// //     name: string;
// //     icon: React.FC<React.SVGProps<SVGElement>>;
// //   };
// //   account: {
// //     balance: number;
// //     name: string;
// //     bank: string;
// //     number: string;
// //   };
// // };

// export const WalletCard = ({ account, currency }) => {
//   const format = useFormatter();
//   return (
//     <div className='flex min-h-44 flex-col justify-between gap-4 rounded-lg bg-surface-alternate p-4'>
//       <div className='flex items-center justify-between gap-2'>
//         <div className='flex items-center gap-2'>
//           <div className='flex h-8 w-8 items-center justify-center rounded-full'>
//             <currency.icon className='h-8 w-8 rounded-full' />
//           </div>
//           <p className='text-sm font-medium text-grey-500'>{currency.code}</p>
//         </div>
//         <p className='text-lg font-semibold'>
//           {format.number(koboToNaira(account.balance), {
//             minimumFractionDigits: 2
//           })}
//         </p>
//       </div>

//       <div className='flex items-center justify-between gap-2'>
//         <p className='font-medium text-grey-800'>{currency.name}</p>
//         <div className='flex flex-wrap items-center justify-end gap-1'>
//           <FundAccount
//             data={{
//               currency,
//               account
//             }}
//           />

//           {/* <Button variant='outline' className='min-h-0 py-1.5'>
//             Convert
//             <ArrowLeftRightIcon />
//           </Button> */}
//           {/* <Button variant='ghost' size='icon' className='min-h-0 py-1.5'>
//             <MoreHorizontalIcon />
//           </Button> */}
//         </div>
//       </div>
//     </div>
//   );
// };

// export const FundAccount = ({ data }) => {
//   const t = useTranslations('wallets.wallet_card.fund_account');
//   const [show, setShow] = useState(false);

//   return (
//     <DropdownMenu open={show} onOpenChange={setShow} modal={false}>
//       <DropdownMenuTrigger
//         asChild
//         className='focus:border-none focus:outline-none'
//       >
//         <Button
//           variant='outline'
//           className='min-h-0 py-1.5 focus-visible:ring-transparent'
//         >
//           <PlusIcon /> {t('title')}
//         </Button>
//       </DropdownMenuTrigger>
//       <DropdownMenuContent
//         className='w-auto min-w-40 rounded-lg p-1'
//         align='end'
//       >
//         <DropdownMenuGroup className='flex flex-col gap-1 text-grey-600'>
//           {data?.account.virtual_account.map((v) => (
//             <DropdownMenuItem asChild key={v.id}>
//               <BankTransferModal
//                 label={`${v.bank_name} - ${v.account_number}`}
//                 data={{ currency: data.currency, account: v }}
//               />
//             </DropdownMenuItem>
//           ))}

//           {/* <DropdownMenuItem asChild onClick={() => setShow(false)}>
//             <MobileMoneyModal
//               onClose={() => setShow(false)}
//               label={t('mobile_money')}
//               data={data}
//             />
//           </DropdownMenuItem> */}
//         </DropdownMenuGroup>
//       </DropdownMenuContent>
//     </DropdownMenu>
//   );
// };

// export const BankTransferModal = ({ data, label }) => {
//   const isMobile = useIsMobile();
//   const [show, setShow] = useState(false);

//   return (
//     <Popover open={show} onOpenChange={setShow}>
//       <PopoverTrigger asChild>
//         <Button
//           variant='ghost'
//           className='min-h-0 justify-start py-2 text-xs focus-visible:ring-transparent'
//         >
//           {label}
//         </Button>
//       </PopoverTrigger>
//       <PopoverContent
//         side={isMobile ? 'bottom' : 'right'}
//         className='w-full max-w-xs rounded-lg border-[0.5px] bg-surface-primary p-0 shadow-2xl'
//         align='center'
//       >
//         <BankTransfer data={data} onCancel={() => setShow(false)} />
//       </PopoverContent>
//     </Popover>
//   );
// };

// // const MobileMoneyModal = ({
// //   data,
// //   label
// // }: {
// //   data: FundAccountDataType;
// //   label: string;
// //   onClose: () => void;
// // }) => {
// //   const [show, setShow] = useState(false);
// //   const t = useTranslations('wallets.mobile_money');

// //   const [status, setStatus] = useState<StatusProps>('idle');

// //   function handleCancel(v: boolean) {
// //     if (v) {
// //       // onClose();
// //     }
// //     setShow(v);
// //     setStatus('idle');
// //   }

// //   return (
// //     <Modal
// //       open={show}
// //       toggleModal={handleCancel}
// //       // autoClose={false}
// //       hideTitle={status !== 'idle'}
// //       containerClassName={status !== 'idle' ? 'max-w-lg' : ''}
// //       modal
// //       trigger={
// //         <Button
// //           variant='ghost'
// //           className='min-h-0 justify-start py-2 text-xs focus-visible:ring-transparent'
// //         >
// //           {label}
// //         </Button>
// //       }
// //       title={t('title')}
// //     >
// //       <MobileMoneyForm
// //         status={status}
// //         data={data}
// //         setStatus={setStatus}
// //         onCancel={() => handleCancel(false)}
// //       />
// //     </Modal>
// //   );
// // };

// export { WalletCardSkeleton } from './loading';

'use client';

import { ChevronRight, MoveRight, PlusIcon } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

// import { Modal } from '@/components/modal';

import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import {
  Popover,
  PopoverContent,
  PopoverTrigger
} from '@/components/ui/popover';
import { useIsMobile } from '@/hooks/use-mobile';
import { useFormatter, useTranslations } from '@/i18n';
import { koboToNaira } from '@/lib/utils';

import { BankTransfer } from '../bank-transfer';

// import { BankTransfer } from '../bank-transfer';

// import { StatusProps } from '@/types';

// import { FundAccountDataType } from '../../types';
// import { MobileMoneyForm } from '../mobile-money-form';

// type ItemProps = {
//   currency: {
//     code: string;
//     name: string;
//     icon: React.FC<React.SVGProps<SVGElement>>;
//   };
//   account: {
//     balance: number;
//     name: string;
//     bank: string;
//     number: string;
//   };
// };

export const WalletCard = ({ account, currency }) => {
  const format = useFormatter();
  const t = useTranslations('wallets.wallet_card');

  return (
    <div className='flex min-h-44 min-w-0 flex-col justify-between gap-4 overflow-hidden rounded-xl bg-surface-alternate p-4'>
      <div className='flex items-center justify-between gap-2'>
        <div className='flex gap-4 max-md:flex-col md:items-center'>
          <div className='flex items-center gap-2'>
            <div className='flex h-8 w-8 items-center justify-center rounded-full'>
              <currency.icon className='h-8 w-8 rounded-full' />
            </div>
            <p className='text-sm font-medium text-grey-500'>{currency.code}</p>
          </div>
          <p className='text-lg font-semibold'>
            {format.number(koboToNaira(account.balance), {
              minimumFractionDigits: 2
            })}
          </p>
          <p className='text-xs text-grey-600 md:hidden'>{currency.name}</p>
        </div>
        <Link
          href={{
            pathname: '/wallets/wallet-currency',
            query: { currency: currency.code }
          }}
          className='truncate text-base text-brand-primary max-md:hidden'
        >
          {t('transaction')}
        </Link>
      </div>
      <div className='flex items-center justify-between gap-2'>
        <p className='font-medium text-grey-800 max-xsm:hidden'>
          {currency.name}
        </p>
        <div className='flex flex-1 grid-cols-2 items-center justify-end gap-1 max-md:grid'>
          <FundAccount
            data={{
              currency,
              account
            }}
          />
          <Button className='min-h-0 bg-white py-1.5' variant='outline'>
            <Link
              href={{
                pathname: '/payments/send-money',
                query: { wallet: currency.code }
              }}
              className='flex items-center gap-1 text-sm text-[#2B2B2B] shadow-sm hover:text-brand-primary focus:border-none focus:outline-none focus-visible:ring-transparent'
            >
              <span className='text-nowrap text-grey-700'>{t('payout')}</span>
              <MoveRight className='text-grey-700' size={10} />
            </Link>
          </Button>

          {/* <Button variant='ghost' size='icon' className='min-h-0 py-1.5'>
            <MoreHorizontalIcon />
          </Button> */}
        </div>
      </div>
      <Button variant='outline' className='md:hidden'>
        <Link
          href={{
            pathname: '/wallets/wallet-currency',
            query: { currency: currency.code }
          }}
          className='flex items-center justify-end gap-2 text-xs text-brand-primary max-md:w-full max-md:text-grey-800 md:hidden'
        >
          {t('transaction')}
          <ChevronRight size={12} />
        </Link>
      </Button>
    </div>
  );
};

export const FundAccount = ({ data }) => {
  const t = useTranslations('wallets.wallet_card.fund_account');
  const [show, setShow] = useState(false);

  return (
    <DropdownMenu open={show} onOpenChange={setShow} modal={false}>
      <DropdownMenuTrigger
        asChild
        className='focus:border-none focus:outline-none'
      >
        <Button
          variant='outline'
          className='min-h-0 bg-white py-1.5 focus-visible:ring-transparent'
        >
          <PlusIcon /> {t('title')}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        className='w-auto min-w-40 rounded-lg p-1'
        align='end'
      >
        <DropdownMenuGroup className='flex flex-col gap-1 text-grey-600'>
          {data?.account?.virtual_account.map((v) => (
            <DropdownMenuItem asChild key={v.id}>
              <BankTransferModal
                label={`${v.bank_name} - ${v.account_number}`}
                data={{ currency: data.currency, account: v }}
              />
            </DropdownMenuItem>
          ))}

          {/* <DropdownMenuItem asChild onClick={() => setShow(false)}>
            <MobileMoneyModal
              onClose={() => setShow(false)}
              label={t('mobile_money')}
              data={data}
            />
          </DropdownMenuItem> */}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export const BankTransferModal = ({ data, label }) => {
  const isMobile = useIsMobile();
  const [show, setShow] = useState(false);

  return (
    <Popover open={show} onOpenChange={setShow}>
      <PopoverTrigger asChild>
        <Button
          variant='ghost'
          className='min-h-0 justify-start py-2 text-xs focus-visible:ring-transparent'
        >
          {label}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        side={isMobile ? 'bottom' : 'right'}
        className='w-full max-w-xs rounded-lg border-[0.5px] bg-surface-primary p-0 shadow-2xl'
        align='center'
      >
        <BankTransfer data={data} onCancel={() => setShow(false)} />
      </PopoverContent>
    </Popover>
  );
};

// const MobileMoneyModal = ({
//   data,
//   label
// }: {
//   data: FundAccountDataType;
//   label: string;
//   onClose: () => void;
// }) => {
//   const [show, setShow] = useState(false);
//   const t = useTranslations('wallets.mobile_money');

//   const [status, setStatus] = useState<StatusProps>('idle');

//   function handleCancel(v: boolean) {
//     if (v) {
//       // onClose();
//     }
//     setShow(v);
//     setStatus('idle');
//   }

//   return (
//     <Modal
//       open={show}
//       toggleModal={handleCancel}
//       // autoClose={false}
//       hideTitle={status !== 'idle'}
//       containerClassName={status !== 'idle' ? 'max-w-lg' : ''}
//       modal
//       trigger={
//         <Button
//           variant='ghost'
//           className='min-h-0 justify-start py-2 text-xs focus-visible:ring-transparent'
//         >
//           {label}
//         </Button>
//       }
//       title={t('title')}
//     >
//       <MobileMoneyForm
//         status={status}
//         data={data}
//         setStatus={setStatus}
//         onCancel={() => handleCancel(false)}
//       />
//     </Modal>
//   );
// };

export { WalletCardSkeleton } from './loading';
