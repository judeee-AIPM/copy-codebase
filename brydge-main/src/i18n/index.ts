import {
  NextIntlClientProvider,
  useFormatter,
  useLocale,
  useMessages,
  useTranslations
} from 'next-intl';
import {
  getFormatter,
  getLocale,
  getMessages,
  getRequestConfig,
  getTranslations
} from 'next-intl/server';

import { getUserLocale } from './service';

export const LOCALE_COOKIE_NAME = 'brydge:locale';

const FILES = [
  'auth',
  'overview',
  'dashboard',
  'common',
  'payments',
  'invoices',
  'wallets',
  'trade-finance',
  'settings',
  'customers',
  'vendors',
  'buy-dealroom'
];

export default getRequestConfig(async () => {
  const locale = await getUserLocale();

  const messages = await loadMessages(FILES, locale);

  return {
    locale,
    messages,
    now: new Date()
  };
});

export const locales = ['en', 'fr'] as const;
export const defaultLocale: TranslationLocale = 'en';
type TranslationLocale = (typeof locales)[number];

async function loadMessages(files: string[], locale: string) {
  const messages = {};

  for (const file of files) {
    const me = (await import(`../../translations/${locale}/${file}.json`))
      .default;
    Object.assign(messages, me);
  }

  return messages;
}

export {
  getFormatter,
  getLocale,
  getMessages,
  getTranslations,
  NextIntlClientProvider,
  useFormatter,
  useLocale,
  useMessages,
  useTranslations
};

export type { TranslationLocale };
