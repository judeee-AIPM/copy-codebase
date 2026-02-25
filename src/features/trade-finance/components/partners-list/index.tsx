import { useTranslations } from '@/i18n';

import { tradeFinancePartners, useGetAllPartners } from '../../api/partners';
import PartnersCard from '../partners-card';
import { PartnersCardSkeleton } from '../partners-card/loading';

export default function TradeFinancePartnersList() {
  const t = useTranslations('trade_finance.partners');
  const { isLoading } = useGetAllPartners(t);

  if (isLoading) {
    return (
      <div className='mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3'>
        {[...Array(6).keys()].map((i) => (
          <PartnersCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  return (
    <div className='mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3'>
      {tradeFinancePartners(t).map((partner, index) => {
        return <PartnersCard partner={partner} key={index} />;
      })}
    </div>
  );
}
