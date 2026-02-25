import useSWR from 'swr';

import LogoText from '@/assets/icons/logo-text-black-small.svg';
import { TFunction } from '@/i18n/types';
import { sleep } from '@/lib/utils';

import BreezeLogo from '../assets/breeze.svg';
import FlunaLogo from '../assets/fluna.svg';

import { TradeFinanceKeys } from './keys';

export const tradeFinancePartners = (
  i18n: TFunction<'trade_finance.partners'>
) => [
  {
    name: 'Brydge',
    financeType: i18n('brydge.finance_type'),
    financeLimit: '₦100,000,000',
    logo: LogoText,
    url: 'https://forms.gle/o5L5TbsvLhTnj4mT9',
    pros: [
      i18n('brydge.pros.processing_time'),
      i18n('brydge.pros.processing_time'),
      i18n('brydge.pros.tenure')
    ],
    cons: [
      i18n('brydge.cons.business_type'),
      i18n('brydge.cons.transaction_type'),
      i18n('brydge.cons.rates')
    ]
  },
  {
    name: 'Fluna',
    financeType: i18n('fluna.finance_type'),
    financeLimit: '$200,000',
    logo: FlunaLogo,
    url: 'https://airtable.com/appZdcaVIf0jrKPv2/shrFtgedsPMtU2nPx',
    pros: [
      i18n('fluna.pros.business_type'),
      i18n('fluna.pros.funding_amount'),
      i18n('fluna.pros.tenure')
    ],
    cons: [i18n('fluna.cons.business_type')]
  },
  {
    name: 'Breeze',
    financeType: i18n('breeze.finance_type'),
    financeLimit: '$5,000,000',
    logo: BreezeLogo,
    url: 'https://airtable.com/appn5KyZE430n0juc/shr5PDAczYv1GIbI7',
    pros: [
      i18n('breeze.pros.access_provision'),
      i18n('breeze.pros.business_type'),
      i18n('breeze.pros.funding_amount'),
      i18n('breeze.pros.tenure')
    ],
    cons: [
      i18n('breeze.cons.service_charge'),
      i18n('breeze.cons.equity_contribution')
    ]
  }
];

async function getAllPartners(i18n: TFunction<'trade_finance.partners'>) {
  try {
    await sleep(3000);
    const partnersData = tradeFinancePartners(i18n);

    return partnersData;
  } catch {}
}

export const useGetAllPartners = (
  i18n: TFunction<'trade_finance.partners'>
) => {
  const res = useSWR(
    TradeFinanceKeys.getAllPartners(),
    async () => await getAllPartners(i18n)
  );
  return { ...res };
};
