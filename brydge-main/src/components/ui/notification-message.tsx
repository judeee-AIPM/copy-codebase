import { Invoice, MoneySent, Maintenance, Rate_Icon } from '@/assets/svgs';

export interface notification_props {
  id: string;
  time: string;
  type: 'maintenance' | 'debit' | 'credit' | 'rate' | 'invoice' | 'task';
  heading: string;
  body: string;
  amount?: string;
  recipient?: string;
  details?: string;
  isRead?: boolean;
}

interface NotificationMessageProps {
  notification: notification_props;
  onClick?: () => void;
}

const NotificationMessage = ({
  notification,
  onClick
}: NotificationMessageProps) => {
  const { time, type, heading, body } = notification;
  const renderIcon = () => {
    switch (type) {
      case 'maintenance':
        return <Maintenance />;
      case 'invoice':
        return <Invoice />;
      case 'debit':
      case 'credit':
        return <MoneySent />;
      case 'rate':
        return <Rate_Icon />;
      default:
        return null;
    }
  };

  return (
    <div
      className={`flex w-full cursor-pointer items-start gap-3 border-b border-divider-secondary p-4 transition-colors`}
      onClick={onClick}
    >
      {renderIcon()}

      <div className='flex flex-1 flex-col gap-2'>
        <div className='flex w-full items-center justify-between'>
          <span className='text-sm font-medium text-grey-800'>{heading}</span>
          <span className='text-xs text-grey-700'>{time}</span>
        </div>
        <p className='text-xs text-grey-700'>{body}</p>
      </div>
    </div>
  );
};

export default NotificationMessage;
