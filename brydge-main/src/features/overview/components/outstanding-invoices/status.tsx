import { cn } from '@/lib/utils';

// Define a mapping from value to background color
const backgroundColorMap: Record<string, string> = {
  'More than 30 days overdue': 'bg-warning-600',
  '14 to 30 days overdue': 'bg-warning-300',
  '7 to 14 days overdue': 'bg-warning-200',
  'Not yet past due': 'bg-blue-400',
  'Less than 7 days overdue': 'bg-blue-200'
};

const getBackgroundColor = (value: string): string => {
  return backgroundColorMap[value] || '';
};

export const InvoiceStatus = ({ info }: { info: string | number }) => {
  const bgColor = info ? getBackgroundColor(String(info)) : 'bg-white';

  return <div className={cn('h-4 w-4 rounded-sm', bgColor)} />;
};
