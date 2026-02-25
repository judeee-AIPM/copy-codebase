import parsePhoneNumber, {
  isValidPhoneNumber,
  parsePhoneNumberFromString,
  type CountryCode
} from 'libphonenumber-js';
import type React from 'react';
import { useCallback, useEffect, useRef, useState } from 'react';

import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { CountriesPhone } from '@/constants/countries-phone';

interface PhoneInputProps {
  value?: string;
  placeholder?: string;
  disabled?: boolean;
  defaultCountry?: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
}

// const userCountryCode = navigator.language.split('-')[1];

export const PhoneInput: React.FC<PhoneInputProps> = ({
  value = '',
  onChange,
  onBlur,
  placeholder,
  defaultCountry = 'NG',
  disabled
}) => {
  const defaultCountryCode =
    parsePhoneNumberFromString(value)?.country || defaultCountry;

  const inputRef = useRef<HTMLInputElement>(null);

  const [country, setCountry] = useState<string>(defaultCountryCode);

  useEffect(() => {
    const phoneNumber = parsePhoneNumber(value);
    if (phoneNumber?.country) {
      setCountry(phoneNumber.country);
    }
  }, [value]);

  const handleCountryChange = (countryCode: string) => {
    setCountry(countryCode);
    const newCountry = CountriesPhone.find((c) => c.code === countryCode);
    if (newCountry) {
      const newValue = replaceCountryCode(
        value,
        newCountry.dialCode.replace('+', '')
      );

      onChange(newValue);
      if (inputRef.current) {
        inputRef.current.value = newValue;
      }
    }
  };

  const handleNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawValue = e.target.value;
    const sanitizedValue = rawValue;
    onChange(sanitizedValue);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    // Prevent non-numeric input and only allow basic formatting characters (like +, -, (, ), space)
    const validKeys = [
      'Backspace',
      'Tab',
      'Control',
      'ArrowLeft',
      'ArrowRight',
      'Enter',
      '+',
      '-',
      '(',
      ')',
      ' '
    ];
    // Handle copy-paste (Ctrl/Cmd + C/V)
    if (
      (e.ctrlKey || e.metaKey) &&
      (e.key === 'c' || e.key === 'v' || e.key === 'x')
    ) {
      return;
    }
    // Handle select all (Ctrl/Cmd + A)
    if ((e.ctrlKey || e.metaKey) && e.key === 'a') {
      return;
    }

    if (!/[\d]/.test(e.key) && !validKeys.includes(e.key)) {
      e.preventDefault();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const pastedText = e.clipboardData
      .getData('Text')
      .replace(/[^\d\+\-\(\)\s]/g, ''); // Remove invalid characters

    // Automatically prepend the selected country dial code if it's missing
    const newCountry = CountriesPhone.find((c) => c.code === country);
    if (newCountry) {
      let newValue = pastedText;
      if (!newValue.startsWith(newCountry.dialCode)) {
        newValue = newCountry.dialCode + newValue;
      }
      onChange(newValue); // Set the sanitized and formatted value
    }
  };

  const formatPhoneNumber = (number: string, countryCode: string) => {
    try {
      const phoneNumber = parsePhoneNumber(number, countryCode as CountryCode);
      return phoneNumber ? phoneNumber.formatInternational() : number;
    } catch {
      return number;
    }
  };

  const selectedCountry = CountriesPhone.find((c) => c.code === country);

  return (
    <div className='flex gap-2'>
      <Select
        disabled={disabled}
        value={country}
        onValueChange={handleCountryChange}
      >
        <SelectTrigger className='w-20 text-sm font-medium text-grey-700'>
          <SelectValue className='text-xs' placeholder='Select country'>
            {selectedCountry?.code}
          </SelectValue>
        </SelectTrigger>

        <SelectContent>
          {CountriesPhone.map((country) => (
            <SelectItem
              className='cursor-pointer'
              key={country.code}
              value={country.code}
            >
              {country.name} ({country.dialCode})
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <div className='relative w-full'>
        <Input
          ref={inputRef}
          type='tel'
          disabled={disabled}
          placeholder={placeholder}
          value={formatPhoneNumber(value, country)}
          onChange={handleNumberChange}
          onKeyDown={handleKeyDown} // Add the keydown handler to restrict non-numeric input
          onBlur={onBlur}
          className='l-14 w-full bg-white'
          onPaste={handlePaste}
        />
      </div>
    </div>
  );
};

export const usePhoneValidation = () => {
  const [error, setError] = useState<string | null>(null);

  const validatePhoneNumber = useCallback((number: string, country: string) => {
    // if (!number || !country) {
    //   setError('Phone number and country are required');
    //   return false;
    // }

    try {
      const phoneNumber = parsePhoneNumber(number, country as CountryCode);
      if (!isValidPhoneNumber(phoneNumber.number)) {
        setError('Invalid phone number format');
        return false;
      }
      setError(null);
      return true;
    } catch {
      // setError('Invalid phone number');
      return false;
    }
  }, []);

  return { error, validatePhoneNumber };
};

function replaceCountryCode(phoneNumber, newCountryCode) {
  const parsedNumber = parsePhoneNumberFromString(phoneNumber);

  if (!parsedNumber || !parsedNumber.isValid()) {
    return;
  }

  // Get the current country code
  const currentCountryCode = parsedNumber.countryCallingCode;

  if (currentCountryCode !== newCountryCode) {
    const reformattedNumber = parsedNumber
      .formatInternational()
      .replace(`${currentCountryCode}`, `${newCountryCode}`);

    return reformattedNumber;
  } else {
    return phoneNumber;
  }
}
