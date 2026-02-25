import { Check } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { useTranslations } from '@/i18n';

type CardProps = {
  partner: {
    name: string;
    financeType: string;
    financeLimit: string;
    logo: any;
    url: string;
    pros: string[];
    cons: string[];
  };
};

export default function PartnersCard({ partner }: CardProps) {
  const t = useTranslations('trade_finance.card');
  const PartnerLogo = partner.logo;
  return (
    <div className='flex flex-col justify-between gap-4 rounded-lg border border-divider-primary bg-white p-4'>
      <div>
        <div className=''>
          <PartnerLogo width={100} height={40} />
        </div>
        <div className='mt-3 space-y-1'>
          <div className='flex items-center justify-between'>
            <h2 className='text-sm text-grey-600'>{t('finance_type')}</h2>
            <p className='text-right text-sm font-medium text-grey-700'>
              {partner.financeType}
            </p>
          </div>
          <div className='flex items-center justify-between'>
            <h2 className='text-sm text-grey-600'>{t('finance_limit')}</h2>
            <p className='text-right text-sm font-medium text-grey-700'>
              {partner.financeLimit}
            </p>
          </div>
        </div>
        <div className='mt-4 space-y-5'>
          <div>
            <h4 className='mb-2 text-sm font-medium text-grey-600'>
              {t('pros')}
            </h4>
            <div className='space-y-2'>
              {partner.pros.map((benefit, i) => (
                <div key={i} className='flex items-center gap-2'>
                  <Check className='h-3 w-3 text-brand-primary' />
                  <p className='text-xs text-grey-500'>{benefit}</p>
                </div>
              ))}
            </div>
          </div>
          <div>
            <h4 className='mb-2 text-sm font-medium text-grey-600'>
              {t('cons')}
            </h4>
            <div className=''>
              {partner.cons.map((benefit, i) => (
                <div key={i} className='flex items-center gap-1'>
                  <p className='text-base text-grey-600'>•</p>
                  <p className='text-xs text-grey-500'>{benefit}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <Button
        onClick={() => {
          window.open(partner.url, '_blank');
        }}
        className='w-full'
      >
        {t('apply_btn')}
      </Button>
    </div>
  );
}
