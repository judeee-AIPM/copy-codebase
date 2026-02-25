import { formatDate } from 'date-fns';

import { RecentTransactionsDataType } from '@/features/overview/components/recent-transactions/columns';
import { mockI18n } from '@/i18n/types';
// import { logger } from '@/lib/utils';
import { Currencies } from '@/types/currency';

import {
  AdditionalInformationFormValue,
  newVendorFormSchema,
  NewVendorFormValue
} from '../schemas';
import { VendorTypes } from '../types/enums';

export function getTransactionsByMonth(
  transactions: RecentTransactionsDataType[]
) {
  const format = 'll, yyyy';
  const groupedTransactions: { [key: string]: RecentTransactionsDataType[] } =
    {};

  transactions.forEach((transaction) => {
    const transactionDate = formatDate(new Date(transaction.date), format);

    if (!groupedTransactions[transactionDate]) {
      groupedTransactions[transactionDate] = [];
    }
    groupedTransactions[transactionDate].push(transaction);
  });

  const result = [];

  const currentMonth = formatDate(new Date(), format);

  for (const key in groupedTransactions) {
    if (Object.prototype.hasOwnProperty.call(groupedTransactions, key)) {
      const isCurrentMonth = key === currentMonth;

      result.push({
        month: isCurrentMonth ? 'This month' : key,
        transactions: groupedTransactions[key]
      });
    }
  }

  return result;
}

export const isNewVendorSubmitButtonDisabled = (
  formData: Partial<NewVendorFormValue>
): boolean => {
  try {
    // Check if required fields are present based on payment type
    // if (!formData.paymentType) return true;

    if (!formData.vendor?.first_name) return true;
    // Check address requirement for cross-border payments
    // if (formData.paymentType === 'cross-border') {
    //   const address = formData.vendor.address;
    //   if (
    //     !address?.street ||
    //     !address?.houseNumber ||
    //     !address?.city ||
    //     !address?.state
    //   ) {
    //     return true;
    //   }
    // }

    // If all required fields are present, validate against schema
    const result = newVendorFormSchema(mockI18n).safeParse(formData);
    return !result.success;
  } catch {
    // logger({ error });
    return true;
  }
};

export const AMOUNT_TO_REQUEST_FOR_PAYMENT_DOCUMENTS = 5000000;

export function isDocumentationRequired(
  amount: number,
  currency: Currencies
): boolean {
  if (currency === 'NGN') {
    return amount > AMOUNT_TO_REQUEST_FOR_PAYMENT_DOCUMENTS;
  }
  return true;
}

export const validateAdditionalInformation = (
  data: Partial<AdditionalInformationFormValue>,
  amount: number,
  currency: Currencies
): boolean => {
  try {
    if (!data.description || data.description.length <= 2) return false;

    const requireDocs = isDocumentationRequired(amount, currency);
    if (requireDocs) {
      const docs = data.transactionDocuments;
      return Boolean(docs?.file || docs?.url);
    }

    return true;
  } catch {
    // logger({ error });
    return false;
  }
};

export const getVendorName = (
  vendorType: VendorTypes,
  businessName: string,
  firstName: string,
  lastName: string
) => {
  return vendorType === VendorTypes.business
    ? businessName
    : `${firstName} ${lastName}`;
};

export const convertCamelCaseToSnakeCase = (text: string) => {
  return text
    .replace(/([A-Z])/g, '_$1')
    .toLowerCase()
    .replace(/^_/, '');
};
