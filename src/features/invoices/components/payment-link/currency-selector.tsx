import { Country } from 'country-state-city';

import {
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage
} from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';

interface CurrencySelectorProps {
  control: any;
  disabled?: boolean;
  allowedCurrencies: string[];
}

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

export const CurrencySelector = ({
  control,
  disabled = false,
  allowedCurrencies
}: CurrencySelectorProps) => {
  const allCountries = Country.getAllCountries();

  return (
    <FormField
      control={control}
      name='payment_currency'
      render={({ field }) => (
        <FormItem>
          <FormLabel className='text-xs text-foreground sm:text-sm'>
            Select Payment Currency
          </FormLabel>
          <Select
            disabled={disabled}
            onValueChange={field.onChange}
            value={field.value}
          >
            <FormControl>
              <SelectTrigger className='bg-card text-xs sm:text-sm'>
                <SelectValue placeholder='Select currency to pay with' />
              </SelectTrigger>
            </FormControl>
            <SelectContent>
              {allowedCurrencies.map((currency) => {
                const country = getCountryByCurrency(currency, allCountries);
                return (
                  <SelectItem
                    key={currency}
                    value={currency}
                    className='text-xs sm:text-sm'
                  >
                    <div className='flex items-center gap-2'>
                      {/* {country && (
                        <span className='text-base sm:text-xl'>
                          {country.flag}
                        </span>
                      )} */}
                      <span>
                        {currency} {country && `- ${country.name}`}
                      </span>
                    </div>
                  </SelectItem>
                );
              })}
            </SelectContent>
          </Select>
          <FormMessage />
        </FormItem>
      )}
    />
  );
};
