import { format } from 'date-fns';

import { TFunction } from '@/i18n/types';
import { formatCurrencyWithoutSymbol } from '@/lib/currency';
// import { logger } from '@/lib/utils';
import { Currencies } from '@/types/currency';

import { PaymentMethods, PaymentTypes } from '../types/enums';

import { isDocumentationRequired } from '.';

// Types
type PaymentDetail = {
  title: string;
  value?: string;
};

type MobilePaymentSection = {
  header: string;
  step: number;
  details: PaymentDetail[];
};

type TranslationType = TFunction<'payments.send-money.steps.review.fields'>;

type VendorBankDetails = {
  paymentMethod: string;
  t: TranslationType;
  mobileMoneyCode?: string;
  bankName?: string;
  accountHolderName?: string;
};

const formatAmount = (
  amount: string | number | undefined,
  currency: Currencies
): string => {
  return formatCurrencyWithoutSymbol(Number(amount ?? 0), currency);
};

const roundOffNumber = (number: string) => {
  return parseFloat(number).toFixed(3);
};

const getIndicativeRate = (
  vendorCurrency: string,
  rate: string,
  t: TranslationType
): PaymentDetail => ({
  title: t('indicative_rate'),
  value: `1 ${vendorCurrency} = ${formatCurrencyWithoutSymbol(
    Number(roundOffNumber(rate ?? '0.00')),
    Currencies.NGN
  )}`
});

const getBasicPaymentInfo = (
  paymentType: string,
  sourceAmount: string,
  destinationAmount: string,
  brydgeFee: number,
  t: TranslationType,
  currency
): PaymentDetail[] => [
  {
    title: t('payment_type'),
    value: `${t('transfer')} - ${'Local'}`
  },
  {
    title: t('you_are_sending'),
    value: formatAmount(destinationAmount, currency)
  },
  {
    title: t('transaction_fee'),
    value: formatAmount(brydgeFee, currency)
  }
];

const getVendorBankDetails = ({
  paymentMethod,
  mobileMoneyCode,
  bankName,
  accountHolderName,
  t
}: VendorBankDetails): PaymentDetail[] => {
  if (paymentMethod === PaymentMethods.bank) {
    return [
      { title: t('bank'), value: bankName },
      { title: t('account_name'), value: accountHolderName }
    ];
  }

  if (paymentMethod === PaymentMethods.mobile_money || mobileMoneyCode) {
    return [
      { title: t('mobile_money_code'), value: mobileMoneyCode },
      { title: t('account_name'), value: accountHolderName }
    ];
  }

  return [];
};

const getAttachmentDetail = (
  sourceAmount: number,
  destinationAmount: number,
  currency: Currencies,
  t: TranslationType,
  document: any
): PaymentDetail | undefined => {
  if (
    (isDocumentationRequired(sourceAmount, currency) ||
      isDocumentationRequired(destinationAmount, currency)) &&
    document
  ) {
    return { title: t('attachments'), value: document.file.name };
  } else return undefined;
};
export const paymentMethodsData = [
  { label: 'Bank transfer', value: PaymentMethods.bank },
  { label: 'Mobile money', value: PaymentMethods.mobile_money }
];

export function getPaymentDetails(
  businessName: string,
  t: TranslationType,
  payoutFormData?: any
) {
  const { vendorDetails, paymentMethod, amount, additionalInfo } =
    payoutFormData ?? {};
  const paymentType = paymentMethod?.paymentType;
  const { vendor } = vendorDetails;
  const { sourceAmount, destinationAmount, quote, wallet, totalAmount } =
    amount;
  const { description, transactionDocuments } = additionalInfo;
  const {
    account_name: accountHolderName,
    network,
    bank_name: rawBankName,
    mobile_number,
    account_number: accountNumber,
    mobileMoneyCode,
    currency: rawCurrency
  } = paymentMethod || {};

  const bankName = rawBankName || undefined;
  const currency =
    rawCurrency || (paymentMethod as any)?.local_currency || undefined;

  const vendorName = vendor?.first_name + ' ' + vendor?.last_name;

  const paymentChannel = paymentMethodsData.find(
    (item) =>
      item.label.toLowerCase() === paymentMethod?.paymentMethod?.toLowerCase()
  );

  const descriptionAndAttachments = [
    { title: t('description'), value: description },
    getAttachmentDetail(
      sourceAmount,
      destinationAmount,
      (currency as Currencies) ?? Currencies.NGN,
      t,
      transactionDocuments
    )
  ].filter((i) => i !== undefined);

  // Basic payment details
  const fee = totalAmount - destinationAmount;
  const paymentDetails = [
    getBasicPaymentInfo(
      paymentType,
      sourceAmount,
      destinationAmount,
      fee,
      t,
      wallet.currency
    ),
    [
      { title: t('name'), value: accountHolderName },
      { title: t('bank'), value: bankName || network },
      { title: t('account_number'), value: accountNumber || mobile_number }
    ],
    [
      { title: t('from'), value: businessName },
      {
        title: t('account_debited'),
        value: `Brydge ${Currencies[wallet?.currency]} wallet`
      },
      {
        title: t('initiated_on'),
        value: format(new Date(), 'MMMM do, yyyy')
      }
    ],
    descriptionAndAttachments
  ];

  // Cross-border specific details
  const { address } = vendor;
  const vendorAddress = address
    ? `${address.houseNumber ?? ''}${address.street ? `${address.street}\n` : ''}${address.state ? `${address.state},` : ''}${address.zipCode ? `${address.zipCode}\n` : ''}${address.country ?? ''}`
    : t('not_provided');
  const crossBorderPaymentDetails = [
    [
      { title: t('vendor'), value: vendorName },
      { title: t('vendor_address'), value: vendorAddress }
    ],
    [
      ...getVendorBankDetails({
        paymentMethod: paymentChannel?.value,
        bankName: bankName,
        accountHolderName,
        mobileMoneyCode,
        t
      }),
      { title: t('account_number'), value: accountNumber }
    ],
    [
      { title: t('from'), value: businessName },
      {
        title: t('initiated_on'),
        value: format(new Date(), 'MMMM do, yyyy')
      }
    ],
    descriptionAndAttachments
  ];

  // Amount summary
  const amountSummary = [
    {
      title: t('you_are_sending'),
      value: formatAmount(
        // paymentType === PaymentTypes.cross_border
        // ? sourceAmount
        destinationAmount,
        // paymentType === PaymentTypes.cross_border
        (currency?.toUpperCase() as Currencies) || Currencies.NGN
        // : Currencies.NGN
      )
    },
    ...(paymentType === PaymentTypes.cross_border && currency
      ? [getIndicativeRate(currency, quote?.quote?.rate ?? '', t)]
      : []),
    {
      title: t('total_deducted'),
      value: formatAmount(
        totalAmount,
        Currencies[wallet?.currency || wallet?.local_currency || Currencies.NGN]
      )
    }
  ].filter(Boolean);

  // logger({ totalAmount });
  // Mobile payment details
  const mobilePaymentDetails: MobilePaymentSection[] = [
    {
      header: t('payment_summary'),
      step: 0,
      details: [
        {
          title: t('payment_type'),
          value: `${t('transfer')}`
        },
        {
          title: t('you_are_sending'),
          value: formatAmount(
            destinationAmount,
            wallet?.currency?.toUpperCase() ||
              wallet?.local_currency?.toUpperCase() ||
              Currencies.NGN
          )
        },
        ...(paymentType === PaymentTypes.cross_border && currency
          ? [getIndicativeRate(currency, quote?.quote?.rate ?? '', t)]
          : []),
        {
          title: t('total_deducted'),
          value: formatAmount(
            totalAmount,
            Currencies[
              wallet?.currency || wallet?.local_currency || Currencies.NGN
            ]
          )
        }
      ]
    },
    {
      header: t('vendor_details'),
      step: 1,
      details: [
        { title: t('name'), value: vendorName },
        ...(paymentType === PaymentTypes.cross_border
          ? [
              ...getVendorBankDetails({
                paymentMethod: paymentChannel.value,
                bankName: bankName,
                accountHolderName,
                mobileMoneyCode,
                t
              }),
              { title: t('account_number'), value: accountNumber }
            ]
          : [
              { title: t('bank'), value: bankName },
              { title: t('account_name'), value: accountHolderName },
              { title: t('account_number'), value: accountNumber }
            ])
      ]
    },
    {
      header: t('other'),
      step: 3,
      details: [
        {
          title: t('payment_method'),
          value:
            paymentChannel?.label ??
            (mobileMoneyCode ? t('mobile_money') : t('bank_transfer'))
        },
        ...(currency === Currencies.NGN
          ? [
              { title: t('sending_from'), value: businessName },
              {
                title: t('account_debited'),
                value: `Brydge ${wallet.currency} wallet`
              }
            ]
          : []),
        {
          title: t('initiated_on'),
          value: format(new Date(), 'MMMM do, yyyy')
        },
        { title: t('description'), value: description },
        getAttachmentDetail(
          sourceAmount,
          destinationAmount,
          currency,
          t,
          transactionDocuments
        )
      ].filter((i) => i !== undefined)
    }
  ];

  return {
    paymentDetails,
    mobilePaymentDetails,
    amountSummary,
    crossBorderPaymentDetails
  };
}
