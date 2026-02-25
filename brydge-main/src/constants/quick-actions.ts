import React, { SVGProps } from 'react';

import InvoicesIcon from '@/assets/icons/dashboard/invoices.svg';
import AddCustomerIcon from '@/assets/icons/overview/add-customer.svg';
import FundAccountIcon from '@/assets/icons/overview/fund-account.svg';
import SendMoneyIcon from '@/assets/icons/overview/send-money.svg';
import { paths } from '@/config/paths';
import { TFunction } from '@/i18n/types';

type QuickAction = {
  title: string;
  url: string;
  icon: React.FC<SVGProps<SVGElement>>;
  activeIcon: React.ElementType;
};

export const QuickActionsList = (
  i18n: TFunction<'dashboard.quick_actions'>
): QuickAction[] => [
  {
    title: i18n('send_money'),
    url: paths.dashboard.payments.sendMoney(),
    icon: SendMoneyIcon,
    activeIcon: SendMoneyIcon
  },
  {
    title: i18n('fund_account'),
    url: paths.dashboard.wallets.fund(),
    icon: FundAccountIcon,
    activeIcon: FundAccountIcon
  },
  {
    title: i18n('create_invoice'),
    url: paths.dashboard.invoices.create(),
    icon: InvoicesIcon,
    activeIcon: InvoicesIcon
  },
  {
    title: i18n('add_customer'),
    url: paths.dashboard.customers.add(),
    icon: AddCustomerIcon,
    activeIcon: AddCustomerIcon
  }
];
