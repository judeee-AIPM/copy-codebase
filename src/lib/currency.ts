import { Currencies } from '@/types/currency';

export function formatCurrencyWithSymbol(
  amount: number,
  currency: any
): string {
  const safeCurrency: Currencies = (currency as Currencies) ?? Currencies.NGN;
  const formatter = new Intl.NumberFormat(getCurrencyLocale(safeCurrency), {
    style: 'currency',
    currency: safeCurrency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });

  return formatter.format(amount);
}

export function formatCurrencyWithoutSymbol(
  amount: number,
  currency: any
): string {
  const safeCurrency: Currencies = (currency as Currencies) ?? Currencies.NGN;
  const formatter = new Intl.NumberFormat(getCurrencyLocale(safeCurrency), {
    style: 'decimal',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });

  return `${formatter.format(amount)} ${safeCurrency}`;
}

export function getCurrencySymbol(currencyCode?: Currencies) {
  const safeCurrency: Currencies = currencyCode ?? Currencies.NGN;
  const formatter = new Intl.NumberFormat(getCurrencyLocale(safeCurrency), {
    style: 'currency',
    currency: safeCurrency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  });

  const formatted = formatter.format(0);

  const symbol = formatted.replace(/[0-9\s\u00A0]/g, '');

  return symbol;
}

function getCurrencyLocale(currency?: Currencies): string {
  const safeCurrency: Currencies = currency ?? Currencies.NGN;
  switch (safeCurrency) {
    case Currencies.USD:
      return 'en-US';
    case Currencies.KES:
      return 'en-KE';
    case Currencies.UGX:
      return 'en-UG';
    case Currencies.GHS:
      return 'en-GH';
    case Currencies.XAF:
      return 'fr-CM';
    case Currencies.XOF:
      return 'fr-SN';
    case Currencies.ZAR:
      return 'en-ZA';
    case Currencies.GBP:
      return 'en-GB';
    default:
      return 'en-NG'; // Fallback to NG locale
  }
}
