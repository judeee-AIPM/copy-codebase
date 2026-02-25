import React, { SVGProps } from 'react';

import AccountsActiveIcon from '@/assets/icons/dashboard/accounts-active.svg';
import AccountsIcon from '@/assets/icons/dashboard/accounts.svg';
import CustomersActiveIcon from '@/assets/icons/dashboard/customers-active.svg';
import CustomersIcon from '@/assets/icons/dashboard/customers.svg';
import DealroomIcon from '@/assets/icons/dashboard/dealroom.svg';
import InvoicesActiveIcon from '@/assets/icons/dashboard/invoices-active.svg';
import InvoicesIcon from '@/assets/icons/dashboard/invoices.svg';
import OverviewIcon from '@/assets/icons/dashboard/overview.svg';
import PaymentsActiveIcon from '@/assets/icons/dashboard/payment-active.svg';
import PaymentsIcon from '@/assets/icons/dashboard/payments.svg';
import TasksActiveIcon from '@/assets/icons/dashboard/tasks-active.svg';
import TasksIcon from '@/assets/icons/dashboard/tasks.svg';
import TradeFinanceActiveIcon from '@/assets/icons/dashboard/trade-finance-active.svg';
import TradeFinanceIcon from '@/assets/icons/dashboard/trade-finance.svg';
import VendorsActiveIcon from '@/assets/icons/dashboard/vendors-active.svg';
import VendorsIcon from '@/assets/icons/dashboard/vendors.svg';
import { TFunction } from '@/i18n/types';

type NavItem =
  | {
      title: string;
      url: string;
      icon: React.FC<SVGProps<SVGElement>>;
      activeIcon: React.ElementType;
      isActive: boolean;
      shortcut: string[];
      items: never[];
    }
  | {
      title: string;
      url: string;
      icon: React.ElementType;
      activeIcon: React.ElementType;
      isActive: boolean;
      items: {
        title: string;
        url: string;
        icon?: React.ElementType;
        activeIcon?: React.ElementType;
        shortcut: string[];
      }[];
      shortcut?: undefined;
    };

export const NavItems = (i18n: TFunction<'dashboard.sidebar'>): NavItem[] => [
  {
    title: i18n('overview'),
    url: '/',
    icon: OverviewIcon,
    activeIcon: OverviewIcon,
    isActive: false,
    shortcut: ['d', 'd'],
    items: []
  },
  {
    title: i18n('payment'),
    url: '/payments',
    icon: PaymentsIcon,
    activeIcon: PaymentsActiveIcon,
    shortcut: ['p', 'p'],
    isActive: false,
    items: []
  },

  {
    title: 'Tasks',
    // i18n('tasks'),
    url: '/tasks',
    icon: TasksIcon,
    activeIcon: TasksActiveIcon,
    shortcut: ['t', 't'],
    isActive: false,
    items: []
  },

  {
    title: i18n('wallets'),
    url: '/wallets',
    icon: AccountsIcon,
    activeIcon: AccountsActiveIcon,
    isActive: false,
    items: [
      // {
      // 	title: 'Profile',
      // 	url: '/accounts',
      // 	icon: undefined,
      // 	activeIcon: undefined,
      // 	shortcut: ['m', 'm'],
      // },
      // {
      // 	title: 'Login',
      // 	shortcut: ['l', 'l'],
      // 	url: '/accounts/profile',
      // 	icon: undefined,
      // 	activeIcon: undefined,
      // },
    ]
  },
  {
    title: i18n('invoices'),
    url: '/invoices',
    icon: InvoicesIcon,
    activeIcon: InvoicesActiveIcon,
    shortcut: ['p', 'p'],
    isActive: false,
    items: []
  },
  {
    title: i18n('customers'),
    url: '/customers',
    icon: CustomersIcon,
    activeIcon: CustomersActiveIcon,
    shortcut: ['p', 'p'],
    isActive: false,
    items: []
  },
  {
    title: i18n('vendors'),
    url: '/vendors',
    icon: VendorsIcon,
    activeIcon: VendorsActiveIcon,
    shortcut: ['p', 'p'],
    isActive: false,
    items: []
  },
  {
    title: i18n('dealroom.title'),
    url: '/buy',
    icon: DealroomIcon,
    activeIcon: DealroomIcon,
    isActive: false,
    items: []
  },
  {
    title: i18n('trade_finance'),
    url: '/trade-finance',
    icon: TradeFinanceIcon,
    activeIcon: TradeFinanceActiveIcon,
    shortcut: ['p', 'p'],
    isActive: false,
    items: []
  }
];
