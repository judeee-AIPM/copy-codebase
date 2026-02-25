'use server';

import { cookies } from 'next/headers';

import { defaultLocale, TranslationLocale } from './index';

const COOKIE_NAME = 'brydge:locale';

export async function getUserLocale() {
  const locale = (await cookies()).get(COOKIE_NAME)?.value || defaultLocale;

  return locale;
}

export async function setUserLocale(locale: TranslationLocale) {
  (await cookies()).set(COOKIE_NAME, locale);
}
