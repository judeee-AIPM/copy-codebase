'use client';

import { Country } from 'country-state-city';
import { useCallback, useState, useTransition, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import useSWR from 'swr';

import { InvoiceIcon } from '@/assets/svgs';
import { Modal } from '@/components/modal';
import { Button } from '@/components/ui/button';
import { Form } from '@/components/ui/form';
import { toast } from '@/components/ui/toast';
import { useMultistepForm } from '@/hooks/use-multistep-form';
import { koboToNaira } from '@/lib/utils';

import {
  getInvoice,
  getExchangeRate,
  createPaymentLink,
  confirmPaymentMade
} from '../../api';

import { CurrencySelector } from './currency-selector';
import { CustomerInfoFields } from './customer-info-details';
import { ExchangeRateDisplay } from './exchange-rate-display';
import { InvoiceAmountDisplay } from './invoice-amount-display';
import InvoiceCard from './invoice-card';
import { PaymentConfirmationBanner } from './payment-confirmation-banner';
import { PaymentDetailsDisplay } from './payment-details-display';
import { PaymentMethodSelector } from './payment-method-selector';
import { PaymentSuccessModal } from './payment-success-modal';
import { ProcessingModalContent } from './proessing-modal-content';

const getCurrencyISO2 = (currency: string): string => {
  const mapping: Record<string, string> = {
    USD: 'US',
    EUR: 'EU',
    GBP: 'GB',
    CAD: 'CA',
    NGN: 'NG',
    GHS: 'GH',
    XOF: 'BJ',
    XAF: 'CM',
    CDF: 'CD',
    KES: 'KE',
    MWK: 'MW',
    RWF: 'RW',
    TZS: 'TZ',
    UGX: 'UG',
    ZMW: 'ZM'
  };
  return mapping[currency] || '';
};

const getCountryByCurrency = (currency: string, allCountries: any[]) => {
  const countriesWithCurrency = allCountries.filter(
    (c) => c.currency === currency
  );

  const priorityCountries: Record<string, string> = {
    USD: 'United States',
    GBP: 'United Kingdom',
    EUR: 'Germany',
    CAD: 'Canada',
    AUD: 'Australia',
    NZD: 'New Zealand',
    NGN: 'Nigeria',
    GHS: 'Ghana',
    KES: 'Kenya',
    UGX: 'Uganda',
    XOF: 'Benin',
    XAF: 'Cameroon',
    CDF: 'Congo (Kinshasa)',
    MWK: 'Malawi',
    RWF: 'Rwanda',
    TZS: 'Tanzania',
    ZMW: 'Zambia'
  };

  if (priorityCountries[currency]) {
    const priorityCountry = countriesWithCurrency.find(
      (c) => c.name === priorityCountries[currency]
    );
    if (priorityCountry) return priorityCountry;
  }
  return countriesWithCurrency[0];
};

const PaymentMethodStep = ({
  form,
  invoiceData,
  exchangeRate,
  paymentLink,
  onFetchRate,
  onCreatePaymentLink,
  onConfirmPayment,
  loading,
  paymentConfirmed,
  selectedMethod,
  onMethodSelect
}: any) => {
  // const allCountries = Country.getAllCountries();
  const allowedCurrencies = [
    // 'NGN',
    'USD',
    // 'EUR',
    'GBP',
    // 'CAD',
    'GHS',
    'XOF',
    'XAF',
    // 'CDF',
    'KES',
    // 'MWK',
    // 'RWF',
    // 'TZS',
    'UGX'
    // 'ZMW'
  ];

  const handleNext = () => {
    if (paymentConfirmed) {
      return;
    }

    if (paymentLink) {
      onConfirmPayment();
      return;
    }

    if (!selectedMethod) {
      toast.error('Please select a payment method');
      return;
    }

    onCreatePaymentLink(selectedMethod);
  };

  const invoiceCurrency = invoiceData?.data?.currency || 'NGN';
  const paymentCurrency = form.watch('payment_currency');

  useEffect(() => {
    if (paymentCurrency && paymentCurrency !== invoiceCurrency) {
      onFetchRate();
    }
  }, [paymentCurrency, invoiceCurrency, onFetchRate]);

  const calculatePaymentAmount = () => {
    const invoiceAmount = koboToNaira(invoiceData?.data?.total_amount || 0);

    if (
      !exchangeRate ||
      !paymentCurrency ||
      paymentCurrency === invoiceCurrency
    ) {
      return invoiceAmount;
    }

    if (!exchangeRate.data?.rate || exchangeRate.data.rate === 0) {
      return 0;
    }

    return exchangeRate.data.display_amount || 0;
  };

  return (
    <div className='flex flex-col gap-4 sm:gap-6'>
      <CustomerInfoFields control={form.control} />

      <InvoiceAmountDisplay
        amount={koboToNaira(invoiceData?.data?.total_amount || 0)}
        currency={invoiceCurrency}
      />

      <CurrencySelector
        control={form.control}
        disabled={loading || !!paymentLink}
        allowedCurrencies={allowedCurrencies}
      />

      <ExchangeRateDisplay
        exchangeRate={exchangeRate}
        invoiceCurrency={invoiceCurrency}
        paymentCurrency={paymentCurrency}
        displayAmount={calculatePaymentAmount()}
      />

      {!paymentLink && (
        <PaymentMethodSelector
          selectedMethod={selectedMethod}
          onSelect={onMethodSelect}
          form={form}
          disabled={loading}
        />
      )}

      <div className='hidden lg:block'>
        <PaymentDetailsDisplay
          paymentLink={paymentLink}
          exchangeRate={exchangeRate}
        />
      </div>

      <PaymentConfirmationBanner show={paymentConfirmed} />

      <div className='flex flex-col-reverse justify-between gap-3 sm:flex-row sm:items-center'>
        <Button
          onClick={handleNext}
          className='w-full text-sm sm:text-base'
          loading={loading}
          disabled={
            paymentConfirmed ||
            (exchangeRate &&
              (!exchangeRate.data?.rate || exchangeRate.data.rate === 0))
          }
        >
          {paymentLink ? 'I`ve approved the payment' : 'Continue'}
        </Button>
      </div>
    </div>
  );
};

const FormSteps = [PaymentMethodStep];

export const CheckOutForm = ({
  invoiceId,
  isInModal = false
}: {
  invoiceId: string;
  isInModal?: boolean;
  onBack?: () => void;
}) => {
  const [loading, startTransition] = useTransition();
  const [exchangeRate, setExchangeRate] = useState<any>(null);
  const [paymentLink, setPaymentLink] = useState<any>(null);
  const [paymentConfirmed, setPaymentConfirmed] = useState(false);
  const [selectedMethod, setSelectedMethod] = useState<'bank' | 'card' | null>(
    null
  );
  const [invoiceModalOpen, setInvoiceModalOpen] = useState(false);
  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [processingOpen, setProcessingOpen] = useState(false);
  const [processingState, setProcessingState] = useState<'loading' | 'success'>(
    'loading'
  );
  // const [processingMode, setProcessingMode] = useState<'account' | 'confirm'>(
  //   'account'
  // );

  const { data: invoiceData, error: invoiceError } = useSWR(
    invoiceId ? `/invoices/${invoiceId}` : null,
    () => getInvoice(invoiceId)
  );

  const { step, isFirstStep, isLastStep, next, back } = useMultistepForm(
    FormSteps,
    0
  );

  const form = useForm({
    defaultValues: {
      first_name: '',
      last_name: '',
      email_address: '',
      payment_currency: '',
      account_name: '',
      account_number: '',
      provider_name: '',
      bank_code: ''
    }
  });

  useEffect(() => {
    if (invoiceData?.data?.customer) {
      const nameParts = invoiceData.data.customer.name.split(' ');
      const firstName = nameParts[0] || '';
      const lastName = nameParts.slice(1).join(' ') || '';

      form.setValue('first_name', firstName);
      form.setValue('last_name', lastName);
      form.setValue('email_address', invoiceData.data.customer.email);
    }
  }, [invoiceData, form]);

  const allCountries = Country.getAllCountries();
  const paymentCurrency = form.watch('payment_currency');
  const invoiceCurrency = invoiceData?.data?.currency || 'NGN';

  const handleMethodSelect = (method: 'bank' | 'card') => {
    setSelectedMethod((prev) => (prev === method ? null : method));
  };

  const fetchExchangeRate = useCallback(async () => {
    if (!paymentCurrency || paymentCurrency === invoiceCurrency || !invoiceData)
      return;

    startTransition(async () => {
      try {
        const paymentISO2 = getCurrencyISO2(paymentCurrency);
        const invoiceISO2 = getCurrencyISO2(invoiceCurrency);

        if (!paymentISO2 || !invoiceISO2) {
          toast.error('Currency not supported for exchange rate');
          return;
        }

        const rateData = await getExchangeRate({
          amount: koboToNaira(invoiceData.data.total_amount),
          from_currency_iso2: paymentISO2,
          to_currency_iso2: invoiceISO2,
          from_currency: paymentCurrency,
          to_currency: invoiceCurrency
        });

        if (!rateData?.data?.rate || rateData.data.rate === 0) {
          toast.error(
            rateData?.data?.message ||
              'Exchange rate not available for this currency pair'
          );
          setExchangeRate({
            data: { rate: 0, message: rateData?.data?.message }
          });
          return;
        }

        setExchangeRate(rateData);
      } catch (error: any) {
        console.error('Exchange rate error:', error);
        toast.error(error.message || 'Failed to fetch exchange rate');
        setExchangeRate(null);
      }
    });
  }, [paymentCurrency, invoiceCurrency, invoiceData]);

  const handleCreatePaymentLink = useCallback(
    async (paymentMethod: 'bank' | 'card') => {
      if (!invoiceData) {
        toast.error('Invoice data not available');
        return;
      }

      if (paymentCurrency !== invoiceCurrency) {
        if (
          !exchangeRate ||
          !exchangeRate.data?.offer_id ||
          !exchangeRate.data?.rate ||
          exchangeRate.data.rate === 0
        ) {
          toast.error('Please select a currency with valid exchange rate');
          return;
        }
      }

      const formData = form.getValues();

      if (paymentMethod === 'bank') {
        if (
          !formData.account_name ||
          !formData.account_number ||
          !formData.provider_name ||
          !formData.bank_code
        ) {
          toast.error('Please fill in all bank details');
          return;
        }
      }

      startTransition(async () => {
        if (
          typeof window !== 'undefined' &&
          window.matchMedia('(max-width: 1023px)').matches
        ) {
          // setProcessingMode('account');
          // setProcessingState('loading');
        }
        try {
          const payload: any = {
            amount: exchangeRate?.data?.display_amount,
            currency_iso2: getCurrencyISO2(paymentCurrency),
            customer_id: invoiceData.data.customer.id,
            type: 'bank_transfer',
            account_name: formData.account_name,
            account_number: formData.account_number,
            provider_name: formData.provider_name,
            bank_code: formData.bank_code,
            currency: paymentCurrency,
            invoice_id: invoiceId,
            rate: exchangeRate?.data?.rate,
            rate_id: exchangeRate?.data?.offer_id
          };

          if (exchangeRate?.data?.offer_id) {
            payload.rate_id = exchangeRate.data.offer_id;
          }

          const linkData = await createPaymentLink(payload);

          setPaymentLink(linkData);
          toast.success(
            'Payment link created successfully. Please make the payment to the account details shown.'
          );
          if (
            typeof window !== 'undefined' &&
            window.matchMedia('(max-width: 1023px)').matches
          ) {
            setProcessingState('success');
            setAccountModalOpen(true);
          }
        } catch (error: any) {
          console.error('Payment link error:', error);
          toast.error(error.message || 'Failed to create payment link');
          if (
            typeof window !== 'undefined' &&
            window.matchMedia('(max-width: 1023px)').matches
          ) {
            setProcessingOpen(false);
          }
        }
      });
    },
    [exchangeRate, invoiceData, form, paymentCurrency, invoiceCurrency]
  );

  const handleConfirmPayment = useCallback(async () => {
    if (!paymentLink || !invoiceData) {
      toast.error('Payment link not available');
      return;
    }
    setProcessingOpen(true);
    setProcessingState('loading');

    startTransition(async () => {
      // setProcessingMode('confirm');
      setProcessingOpen(true);
      setProcessingState('loading');
      try {
        const payload = {
          order_id: paymentLink.data.id,
          token: paymentLink.data.token,
          invoice_id: invoiceData.data.id
        };

        await confirmPaymentMade(payload);

        setPaymentConfirmed(true);
        setProcessingState('success');
        toast.success('Payment confirmation submitted successfully!');
      } catch (error: any) {
        toast.error(error.message || 'Failed to confirm payment');
        setProcessingOpen(false);
      }
    });
  }, [paymentLink, invoiceData]);

  if (invoiceError) {
    return (
      <div className='p-4 text-center text-sm text-error-primary sm:p-8 sm:text-base'>
        Failed to load invoice
      </div>
    );
  }

  const Step = step;

  const invoiceCardData = {
    name: invoiceData?.data?.business_details?.name,
    amount: koboToNaira(invoiceData?.data?.total_amount),
    currency: invoiceData?.data?.currency,
    flag: getCountryByCurrency(invoiceData?.data?.currency, allCountries)?.flag,
    date: new Date(invoiceData?.data?.issued_date).toLocaleDateString(),
    biller: [
      {
        name: invoiceData?.data?.business_details?.name,
        address: '',
        email: invoiceData?.data?.user_details?.email,
        phone: invoiceData?.data?.user_details?.contact
      }
    ],
    billedTo: [
      {
        name: invoiceData?.data?.customer?.name,
        address: '',
        email: invoiceData?.data?.customer?.email,
        phone: invoiceData?.data?.customer?.mobile_number
      }
    ],
    invoiceDetails: [
      {
        number: invoiceData?.data?.id?.split('-')[0],
        rate: exchangeRate?.data?.rate
          ? `1 ${paymentCurrency} = ${exchangeRate.data.rate.toFixed(4)} ${invoiceCurrency}`
          : 'N/A',
        date: new Date(invoiceData?.data?.due_date).toLocaleDateString(),
        terms: 'Due on receipt'
      }
    ],
    invoiceItems: invoiceData?.data?.invoice_items?.map((item) => ({
      code: item.id.split('-')[0],
      project: item.item,
      unit_type: 'units',
      unit_price: koboToNaira(item.unit_price),
      quantity: item.quantity
    })),
    totalAmount: koboToNaira(invoiceData?.data?.total_amount),
    consignmentAmount: koboToNaira(invoiceData?.data?.sub_total)
  };

  return (
    <div className='w-full rounded-lg sm:py-12 md:py-6 lg:flex lg:p-10'>
      <div className='hidden w-full bg-white lg:block lg:w-1/2'>
        <InvoiceCard {...invoiceCardData} />
      </div>

      <div className='flex w-full flex-col items-center p-0 sm:p-6 lg:mx-auto lg:w-1/2 lg:p-10'>
        <div className='mb-4 flex w-full items-center justify-between lg:hidden'>
          <div className='flex flex-col gap-1'>
            <h6 className='text-sm font-[500] text-grey-800'>
              {invoiceCardData?.biller?.[0]?.name}
            </h6>
            <p className='text-xs font-[400] text-grey-400'>
              {invoiceCardData?.biller?.[0]?.email}
            </p>
          </div>
          <Button
            variant='outline'
            className='text-sm sm:text-base'
            onClick={() => setInvoiceModalOpen(true)}
          >
            <span>Invoice</span>
            <InvoiceIcon />
          </Button>
        </div>
        <div className='mx-auto w-full max-w-2xl bg-white p-4 sm:p-6'>
          <Form {...form}>
            <div className='w-full space-y-4 sm:space-y-6'>
              <Step
                form={form}
                invoiceData={invoiceData}
                exchangeRate={exchangeRate}
                paymentLink={paymentLink}
                onNext={next}
                onPrevious={back}
                onFetchRate={fetchExchangeRate}
                onCreatePaymentLink={handleCreatePaymentLink}
                onConfirmPayment={handleConfirmPayment}
                loading={loading}
                paymentConfirmed={paymentConfirmed}
                selectedMethod={selectedMethod}
                onMethodSelect={handleMethodSelect}
                isFirstStep={isFirstStep}
                isLastStep={isLastStep}
                isInModal={isInModal}
              />
            </div>
          </Form>
          {paymentLink && !paymentConfirmed && (
            <div className='mt-4 block lg:hidden'>
              <Button
                className='w-full text-sm sm:text-base'
                onClick={() => setAccountModalOpen(true)}
              >
                View Payment Account
              </Button>
            </div>
          )}
        </div>
      </div>

      <Modal
        open={invoiceModalOpen}
        toggleModal={setInvoiceModalOpen}
        title='Invoice'
      >
        <div className='max-h-[70vh] overflow-y-auto'>
          <InvoiceCard {...invoiceCardData} />
        </div>
      </Modal>

      <Modal
        open={accountModalOpen}
        toggleModal={setAccountModalOpen}
        title='Bank transfer'
      >
        <PaymentDetailsDisplay
          paymentLink={paymentLink}
          exchangeRate={exchangeRate}
          onConfirmPayment={handleConfirmPayment}
          loading={loading}
          showConfirmButton={true}
        />
      </Modal>

      <Modal
        open={processingOpen}
        toggleModal={setProcessingOpen}
        title=''
        autoClose={false}
        className='relative overflow-hidden rounded-[20px] bg-white'
      >
        <div className='pointer-events-none absolute left-0 top-0 h-[40%] w-full bg-gradient-to-bl from-[#E5FFE8] via-transparent to-white' />

        <div className='relative z-10'>
          {processingState === 'loading' ? (
            <ProcessingModalContent processingState={processingState} />
          ) : (
            <PaymentSuccessModal
              exchangeRate={exchangeRate}
              paymentCurrency={form.watch('payment_currency')}
              invoiceData={invoiceData}
              paymentLink={paymentLink}
              onClose={() => setProcessingOpen(false)}
            />
          )}
        </div>
      </Modal>
    </div>
  );
};
