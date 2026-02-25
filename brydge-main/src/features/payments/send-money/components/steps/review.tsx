import { FileText, PencilLine, SquareArrowOutUpRightIcon } from 'lucide-react';

import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useIsMobile } from '@/hooks/use-mobile';
import { useTranslations } from '@/i18n';
import { TFunction } from '@/i18n/types';
import {
  formatCurrencyWithoutSymbol,
  formatCurrencyWithSymbol
} from '@/lib/currency';
import { cn, generateStub } from '@/lib/utils';
import { useBusiness } from '@/store';
import { StepProps } from '@/types';
import { Currencies } from '@/types/currency';

import { getPaymentDetails } from '../../../utils/payout-review';
import EnterTransactionPin from '../transaction-pin/enter-transaction-pin';

// import { PaymentTypes } from '../../../types/enums';
// import { CurrencyFlags } from '../../../utils/currency-flags';

export default function Review({
  onPrevious,
  initialData,
  goTo,
  onNext
}: StepProps) {
  const { vendorDetails, paymentMethod, amount, additionalInfo } =
    initialData ?? {};
  const isMobile = useIsMobile();
  const t = useTranslations('payments.send-money.steps.review');
  const tf = useTranslations('payments.send-money.steps.review.fields');
  // const FlagIcon =
  //   CurrencyFlags[paymentMethod?.currency || paymentMethod?.local_currency];
  const business = useBusiness((state) => state.business);

  // const { vendor, paymentType } = vendorDetails;
  // const { sourceAmount, destinationAmount } = amount;
  // const { transactionDocuments } = additionalInfo;
  // const { currency, local_currency } = paymentMethod;

  const { paymentDetails, mobilePaymentDetails } = getPaymentDetails(
    business?.name,
    tf,
    initialData
  );

  // const paymentDetailsArr =
  //   paymentType === PaymentTypes.cross_border
  //     ? crossBorderPaymentDetails
  //     : paymentDetails;

  const vendorName =
    vendorDetails.vendor.business_name ??
    vendorDetails.vendor.first_name + ' ' + vendorDetails.vendor.last_name;

  return (
    <div className='w-full'>
      <h1 className='text-2xl font-semibold capitalize tracking-tighter text-grey-800 max-md:hidden lg:text-[28px]'>
        {t('title')}
      </h1>
      <div className='flex flex-col gap-4 px-4 pb-4 pt-1 md:hidden'>
        <div className='flex items-center gap-3'>
          <Avatar
            alt={vendorName}
            className='h-8 w-8 border-none bg-brand-primary text-[10px] font-semibold text-white'
          />
          <p className='text-sm font-semibold'>{vendorName}</p>
        </div>
        <div className='flex flex-col gap-2 rounded-lg border border-divider-primary bg-surface-navigation p-3'>
          <p className='text-xs font-medium text-grey-500'>{t('will_get')}</p>
          {paymentMethod ? (
            <p className='font-semibold'>
              {formatCurrencyWithoutSymbol(
                Number(amount?.sourceAmount ?? ''),
                ((paymentMethod?.currency ||
                  paymentMethod?.local_currency ||
                  (vendorDetails?.vendor as any)?.custom_bank_details
                    ?.currency) ??
                  Currencies.NGN) as Currencies
              )}
            </p>
          ) : null}
        </div>
      </div>

      {isMobile ? (
        <ScrollArea className='w-full'>
          <div className='space-y-3'>
            {mobilePaymentDetails.map((reviewSection, i) => (
              <div key={generateStub()} className='w-full bg-white'>
                <div className='flex items-center justify-between border-b border-divider-primary p-4'>
                  <p className='text-sm font-semibold'>
                    {reviewSection.header}
                  </p>
                  <div
                    onClick={() => goTo(reviewSection.step)}
                    className='flex cursor-pointer items-center gap-2'
                  >
                    <PencilLine
                      className='text-brand-primary'
                      width={16}
                      height={16}
                    />
                    <p className='text-sm font-medium text-brand-primary'>
                      {t('edit')}
                    </p>
                  </div>
                </div>

                <div className='py-2'>
                  {reviewSection.details.map((item, ii) => (
                    <div
                      key={generateStub()}
                      className={`flex justify-between px-4 py-2 ${!item.title.includes('address') && 'items-center'}`}
                    >
                      <p
                        className={cn(
                          'text-sm',
                          item.title.includes('Total')
                            ? 'font-medium text-grey-800'
                            : 'font-medium text-grey-400'
                        )}
                      >
                        {item.title}
                      </p>
                      {i === 2 && ii === reviewSection.details.length - 1 ? (
                        <div
                          // onClick={() =>
                          //   window?.open(
                          //     additionalInfo.transactionDocuments[0],
                          //     '_blank'
                          //   )
                          // }
                          onClick={() => {
                            const docs = additionalInfo?.transactionDocuments;

                            if (!docs) return;

                            if (Array.isArray(docs) && docs.length > 0) {
                              window.open(docs[0], '_blank');
                              return;
                            }

                            if (docs?.url) {
                              window.open(docs.url, '_blank');
                              return;
                            }

                            if (docs?.file) {
                              const fileUrl = URL.createObjectURL(docs.file);
                              window.open(fileUrl, '_blank');
                              return;
                            }
                          }}
                          className='flex w-fit cursor-pointer items-center justify-end gap-3 rounded-lg border border-divider-secondary px-3 py-2'
                        >
                          <FileText width={16} height={16} />
                          <p className='w-32 truncate text-sm'>{item.value}</p>
                        </div>
                      ) : (
                        <p
                          className={cn(
                            'whitespace-pre-wrap text-sm',
                            item.title.includes('Total')
                              ? 'font-semibold text-grey-800'
                              : 'font-medium text-grey-700'
                          )}
                        >
                          {item.value}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      ) : (
        <div className='mt-8 flex flex-col gap-6 divide-y divide-divider-primary'>
          {/* {paymentMethod?.currency !== Currencies.NGN &&
          paymentMethod?.currency &&
          paymentType === PaymentTypes.cross_border ? (
            <>
              <div className='review-box-shadow rounded-xl border border-divider-primary bg-white py-6'>
                <div className='flex flex-col gap-3 border-b border-divider-primary px-6 pb-2'>
                  <p className='text-grey-800'>
                    {vendorName}
                    <span className='lowercase text-grey-600'>
                      {' '}
                      {t('will_get')}
                    </span>
                  </p>
                  <div className='flex items-center gap-2'>
                    <span className='text-[28px] font-semibold tracking-tighter text-grey-800'>
                      {sourceAmount}
                    </span>
                    {currency || local_currency ? (
                      <div className='w-fit'>
                        <FlagIcon width={28} height={20} />
                      </div>
                    ) : null}
                    <p className='text-sm font-medium'>{currency || local_currency}</p>
                  </div>
                </div>
                <div className='flex flex-col gap-4 px-6 pt-6'>
                  {amountSummary.map((item) => (
                    <div key={generateStub(9)} className='flex justify-between'>
                      <div>
                        <p className='text-sm text-grey-700'>{item.title}</p>
                        {item.title?.includes('rate') ||
                        item.title?.includes('indicatif') ? (
                          <p className='text-[10px] text-grey-500'>
                            {t('settlement_difference')}
                          </p>
                        ) : null}
                      </div>
                      <p className='text-sm text-grey-700'>{item.value}</p>
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : ( */}
          <div className='flex flex-col gap-4'>
            <p className='text-grey-800'>
              {vendorDetails.vendor.first_name +
                ' ' +
                vendorDetails.vendor.last_name}{' '}
              <span className='lowercase text-grey-600'>{t('will_get')}</span>
            </p>
            {paymentMethod && (
              <span className='text-[28px] font-semibold tracking-tighter text-grey-800'>
                {formatCurrencyWithSymbol(
                  amount?.sourceAmount,
                  ((paymentMethod?.currency ||
                    paymentMethod?.local_currency ||
                    (vendorDetails?.vendor as any)?.custom_bank_details
                      ?.currency) ??
                    Currencies.NGN) as Currencies
                )}
              </span>
            )}
          </div>
          {/* )} */}
          {paymentDetails.map((reviewSection, i) => (
            <div key={generateStub(5)} className='flex flex-col gap-3 pt-6'>
              {reviewSection.map((item, ii) => (
                <div
                  key={generateStub(6)}
                  className={cn(
                    'flex',
                    i === 0 && ii === 1 ? '' : 'items-center'
                  )}
                >
                  <p className='w-[180px] text-xs text-grey-700'>
                    {item.title}
                  </p>
                  {i === paymentDetails.length - 1 &&
                  ii === reviewSection.length - 1 ? (
                    <div
                      // onClick={() =>
                      //   window?.open(
                      //     additionalInfo?.transactionDocuments[0],
                      //     '_blank'
                      //   )
                      // }
                      onClick={() => {
                        const docs = additionalInfo?.transactionDocuments;

                        if (!docs) return;

                        if (Array.isArray(docs) && docs.length > 0) {
                          window.open(docs[0], '_blank');
                          return;
                        }

                        if (docs?.url) {
                          window.open(docs.url, '_blank');
                          return;
                        }

                        if (docs?.file) {
                          const fileUrl = URL.createObjectURL(docs.file);
                          window.open(fileUrl, '_blank');
                          return;
                        }
                      }}
                      className='flex w-fit cursor-pointer items-center justify-between gap-3 rounded-lg border border-divider-secondary px-3 py-2'
                    >
                      <div className='flex items-center gap-2'>
                        <FileText width={16} height={16} />
                        <p className='w-40 truncate text-sm'>{item.value}</p>
                      </div>
                      <SquareArrowOutUpRightIcon width={16} height={16} />
                    </div>
                  ) : (
                    <p className='whitespace-pre-wrap text-sm font-medium text-grey-700'>
                      {item.value}
                    </p>
                  )}
                </div>
              ))}
            </div>
          ))}
        </div>
      )}
      <div className='flex flex-col max-md:flex-col-reverse max-md:px-4'>
        <div className='py-5'>
          <TermsAndPrivacyPolicy t={t} />
        </div>

        <div className='mt-4 flex w-full items-center justify-between gap-3 max-sm:flex-col-reverse'>
          <Button
            type='button'
            className='w-full'
            onClick={onPrevious}
            variant={'outline'}
          >
            {t('button.back')}
          </Button>
          {/* <Button
            className='w-full'
            loading={false}
            onClick={() => onNext({})}
            type='button'
          >
            {t('button.send_payment')}
          </Button> */}
          <EnterTransactionPin
            onSuccess={(data) => onNext(data)}
            initialData={initialData}
          />
          {/* )} */}
        </div>
      </div>
    </div>
  );
}

function TermsAndPrivacyPolicy({
  small,
  t
}: {
  small?: boolean;
  t: TFunction<'payments.send-money.steps.review'>;
}) {
  return (
    <p
      className={cn('font-medium text-grey-600', small ? 'text-xs' : 'text-sm')}
    >
      {t('terms.click')}{' '}
      <a
        href='https:www.brydgehq.co/aml-policy.pdf'
        className='text-brand-primary'
      >
        {t('terms.terms')}
      </a>{' '}
      {t('terms.and')}{' '}
      <a
        href='https:www.brydgehq.co/aml-policy.pdf'
        className='text-brand-primary'
      >
        {t('terms.privacy')}
      </a>
    </p>
  );
}
