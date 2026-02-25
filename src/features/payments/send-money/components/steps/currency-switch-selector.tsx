import { ChevronDown } from 'lucide-react';

// import KESIcon from '@/assets/icons/flags/KES.svg';
// import NGNIcon from '@/assets/icons/flags/NGN.svg';
// import USDIcon from '@/assets/icons/flags/USD.svg';
// import XAFIcon from '@/assets/icons/flags/XAF.svg';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import countries from '@/constants/countries';
import { cn } from '@/lib/utils';
// import { Currencies } from '@/types/currency';

// const currencies = [
//   { name: Currencies.NGN, icon: NGNIcon },
//   { name: Currencies.USD, icon: USDIcon },
//   { name: Currencies.XAF, icon: XAFIcon },
//   { name: Currencies.KES, icon: KESIcon }
// ];

export default function CurrencySwitchSelector({
  currentWallet,
  wallets,
  title,
  setAccounts
}: {
  currentWallet: any;
  wallets: any[];
  title: string;
  setAccounts: (accounts: any) => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger>
        <div className='flex items-center gap-[6px]'>
          <p className='text-sm font-medium text-brand-primary'>{title}</p>
          <ChevronDown className='h-4 w-4 text-grey-400' />
        </div>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        className='w-auto rounded-lg border-[0.5px] border-divider-primary/50 shadow-xl'
        align='end'
      >
        {
          <DropdownMenuGroup className='flex flex-col gap-1'>
            {wallets?.map((listItem, index) => {
              // const Icon = (
              //   <listItem.icon
              //     className={cn(
              //       'flex h-5 w-5 items-center justify-center text-inherit'
              //     )}
              //   />
              // );
              const curr = countries?.find((c) => c.code === listItem.currency);

              return (
                <DropdownMenuItem
                  key={index}
                  onClick={() => {
                    setAccounts(listItem);
                  }}
                  className={cn(
                    'flex cursor-pointer items-center gap-3 px-3 py-2',
                    currentWallet?.id === listItem.id
                      ? 'bg-surface-secondary'
                      : ''
                  )}
                >
                  <div className='text-xl'>{curr?.icon}</div>
                  <p className='text-sm text-grey-700'>{listItem.currency}</p>
                </DropdownMenuItem>
              );
            })}
          </DropdownMenuGroup>
        }
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
