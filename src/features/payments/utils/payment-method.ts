import { PaymentMethodFormValue } from '../schemas';
import { PaymentMethods } from '../types/enums';

export const getCurrencyValidations = (currency: string): string[] | null => {
  const validations: Record<string, string[]> = {
    NGN: ['bankName', 'accountNumber'],
    USD: [
      'accountNumber',
      'bankName',
      'swiftCode',
      'sortCode',
      'routingNumber'
    ],
    AED: ['bankName', 'accountNumber', 'swiftCode', 'bicCode', 'bankAddress'],
    EUR: ['bankName', 'accountNumber', 'swiftCode', 'bicCode'],
    GBP: ['bankName', 'accountNumber', 'sortCode'],
    CAD: ['bankName', 'accountNumber', 'swiftCode', 'bicCode'],
    RMB: ['bankName', 'accountNumber', 'swiftCode', 'bicCode', 'bankAddress'],
    GHS: ['bankName', 'accountNumber', 'mobileMoneyCode', 'bankAddress'],
    XAF: [
      'bankName',
      'accountNumber',
      'swiftCode',
      'bicCode',
      'mobileMoneyCode'
    ],
    KES: ['bankName', 'mobileMoneyCode'],
    UGX: ['bankName', 'mobileMoneyCode'],
    XOF: ['bankName', 'accountNumber', 'swiftCode', 'bicCode'],
    INR: ['bankName', 'accountNumber', 'ifscCode']
  };

  const upperCurrency = currency?.toUpperCase();
  return validations[upperCurrency] || [];
};

export function maskAccountNumber(
  input: string,
  numToMask: number = 4,
  character?: string
): string {
  if (typeof input !== 'string' || numToMask <= 0 || numToMask > input.length) {
    throw new Error('Invalid input or numToMask');
  }
  const maskCharacter = character ?? '•';
  return `${maskCharacter.repeat(numToMask)}${input.slice(-4)}`;
}

export const MobileMoneyOperators = [
  {
    label: 'Orange Money',
    value: 'orange_money'
  },
  {
    label: 'MoMo (MTN)',
    value: 'momo'
  },
  {
    label: 'Airtel Money',
    value: 'airtel_money'
  },
  {
    label: 'M-Pesa',
    value: 'mpesa'
  }
];

export const Banks = [
  {
    label: 'First Bank of Nigeria',
    value: 'first_bank'
  },
  {
    label: 'Access Bank',
    value: 'access_bank'
  },
  {
    label: 'Fidelity Bank',
    value: 'fidelity_bank'
  },
  {
    label: 'Sterling Bank',
    value: 'sterling_bank'
  }
];

export const getPaymentMethodInitialValues = (
  vendor?: any
): PaymentMethodFormValue => ({
  bankName: vendor?.bankName ?? '',
  accountNumber: vendor?.accountNumber ?? '',
  currency: vendor?.currency ?? '',
  bankCode: vendor?.bankCode ?? '',
  accountType: vendor?.accountType ?? '',
  accountHolderName: vendor?.accountHolderName ?? '',
  paymentMethod: vendor?.paymentMethod ?? PaymentMethods.bank,
  sortCode: vendor?.sortCode ?? '',
  swiftCode: vendor?.swiftCode ?? '',
  bicCode: vendor?.bicCode ?? '',
  bankAddress: vendor?.bankAddress ?? '',
  ifscCode: vendor?.ifscCode ?? '',
  routingNumber: vendor?.routingNumber ?? '',
  mobileMoneyCode: vendor?.mobileMoneyCode ?? ''
});
