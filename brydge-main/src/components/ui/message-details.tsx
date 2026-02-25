import { ArrowLeft } from 'lucide-react';

import { Button } from './button';
import { notification_props } from './notification-message';

const MessageDetails: React.FC<{
  notification: notification_props;
  onBack: () => void;
}> = ({ notification, onBack }) => {
  const getActionButton = () => {
    switch (notification.type) {
      case 'debit':
      case 'credit':
        return 'View transaction';
      case 'invoice':
        return 'View invoice';
      case 'task':
        return 'View task';
      default:
        return null;
    }
  };

  return (
    <div className='flex h-full flex-col bg-white'>
      <div className='border-b border-divider-secondary px-4 py-2'>
        <button
          onClick={onBack}
          className='rounded-md border-divider-secondary p-1 transition-colors hover:bg-divider-secondary'
        >
          <ArrowLeft size={20} className='text-grey-800' />
        </button>
      </div>

      <div className='flex-1 overflow-y-auto p-4'>
        <div className='mb-4 flex w-full items-center justify-between'>
          <p className='text-xs font-medium text-grey-800'>
            {notification.heading}
          </p>
          <p className='text-xs text-grey-700'>{notification.time}</p>
        </div>

        <div className='w-full'>
          <p className='whitespace-pre-line text-xs text-grey-700'>
            {notification.body}
          </p>
        </div>

        <div className='mt-6 flex justify-end'>
          {getActionButton() && (
            <Button
              variant='outline'
              className='rounded-lg border border-divider-secondary px-4 py-2.5 text-xs font-medium text-grey-700 transition-colors'
            >
              {getActionButton()}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};
export default MessageDetails;
