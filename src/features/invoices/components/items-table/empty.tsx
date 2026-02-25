import NoTransactionIcon from '@/assets/icons/overview/no-transactions.svg';
import { QuickActionsButton } from '@/components/quick-actions';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

import LoadingView from '../../../../app/loading';

interface IEmptyTable {
  type: 'unverified' | 'no-transaction';
  isLoading?: boolean;
}

const messages = {
  unverified:
    'Activate transactions on your account when you complete your business documentation and verification.',
  'no-transaction':
    "You havent made any transactions yet. When you fund your account or make pay outs, they'd show here."
};

export const EmptyTable = ({ type, isLoading }: IEmptyTable) => {
  return (
    <div className={cn('sm:card-container col-span-full bg-white')}>
      <div className='mx-auto flex flex-col items-center justify-center gap-1 py-5 text-center md:w-[320px]'>
        {isLoading ? (
          <LoadingView />
        ) : (
          <div className='flex flex-col items-center gap-4'>
            <NoTransactionIcon width={72} height={72} />
            <div>
              <h2 className='text-lg font-semibold'>No transactions yet</h2>
              <div className='opacity-50'>
                <p className='text-sm'>{messages[type]}</p>
              </div>
            </div>
            {type === 'unverified' ? (
              <Button>Get started</Button>
            ) : (
              <QuickActionsButton />
            )}
          </div>
        )}
      </div>
    </div>
  );
};
