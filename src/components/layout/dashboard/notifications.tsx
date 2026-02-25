import { Check } from 'lucide-react';
import { useState } from 'react';

import MessageDetails from '@/components/ui/message-details';
import NotificationMessage, {
  notification_props
} from '@/components/ui/notification-message';

const NotificationModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  position?: { top: number; right: number };
}> = ({ isOpen, onClose, position = { top: 60, right: 16 } }) => {
  const [selectedNotification, setSelectedNotification] =
    useState<notification_props | null>(null);

  const [notifications, setNotifications] = useState<notification_props[]>([
    {
      id: '1',
      time: '2 minutes ago',
      type: 'debit',
      heading: 'Payment sent',
      body: 'You just sent ₦2,265,000 to , the recipient should be notified shortly. Thank you for choosing Brydge',
      amount: '₦2,265,000',
      isRead: false
    },
    {
      id: '2',
      time: '2 minutes ago',
      type: 'invoice',
      heading: 'Invoice sent',
      body: 'The invoice has been sent to Jonathan James, you will be notified when the invoice has been paid, thank you for choosing Brydge',
      recipient: 'Jonathan James',
      isRead: false
    },
    {
      id: '3',
      time: '2 minutes ago',
      type: 'maintenance',
      heading: 'General maintenance',
      body: 'There will be routine maintenance on June 16, 2025, from 11:00 PM to 02:00 AM. Thank you for your understanding',
      isRead: true
    },
    {
      id: '4',
      time: '2 minutes ago',
      type: 'rate',
      heading: 'Rate update!',
      body: 'The exchange rate has been updated.\nUSD = ₦1,526\nRates may fluctuate from time to time.',
      isRead: true
    }
    // {
    //   id: '5',
    //   time: '2 minutes ago',
    //   type: 'task',
    //   heading: 'New task',
    //   body: 'The admin has requested for more information, concerning the transaction you made on the 4 Apr 23 2025, with amount NGN 30,0000',
    //   isRead: true,
    // },
  ]);

  const handleMarkAllAsRead = () => {
    setNotifications((prev) =>
      prev.map((notif) => ({ ...notif, isRead: true }))
    );
  };

  const handleNotificationClick = (notification: notification_props) => {
    setSelectedNotification(notification);
    // Mark as read
    setNotifications((prev) =>
      prev.map((notif) =>
        notif.id === notification.id ? { ...notif, isRead: true } : notif
      )
    );
  };

  if (!isOpen) return null;

  return (
    <>
      <div className='fixed inset-0 z-40' onClick={onClose} />

      <div
        className='fixed z-50 flex max-h-[600px] w-[280px] flex-col overflow-hidden rounded-lg border border-divider-secondary bg-white shadow-xl xsm:w-[350px]'
        style={{
          top: `${position.top}px`,
          right: `${position.right}px`
        }}
      >
        {selectedNotification ? (
          <MessageDetails
            notification={selectedNotification}
            onBack={() => setSelectedNotification(null)}
          />
        ) : (
          <>
            <div className='flex items-center justify-between border-b border-divider-secondary p-4'>
              <h2 className='text-sm font-semibold text-grey-800'>
                Notifications
              </h2>
              <button
                onClick={handleMarkAllAsRead}
                className='flex items-center gap-1 text-xs text-grey-500 transition-colors hover:text-gray-700'
              >
                Mark all as read
                <Check size={16} />
              </button>
            </div>

            <div className='flex-1 overflow-y-auto'>
              {notifications.length === 0 ? (
                <div className='flex h-full flex-col items-center justify-center p-8 text-center'>
                  <div className='mb-2 text-4xl text-grey-400'>🔔</div>
                  <p className='text-sm text-grey-500'>No notifications</p>
                </div>
              ) : (
                notifications.map((notification) => (
                  <NotificationMessage
                    key={notification.id}
                    notification={notification}
                    onClick={() => handleNotificationClick(notification)}
                  />
                ))
              )}
            </div>
          </>
        )}
      </div>
    </>
  );
};

export default NotificationModal;
