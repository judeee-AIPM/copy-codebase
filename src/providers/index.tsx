import { ThemeProvider } from 'next-themes';
import React from 'react';
import { SWRConfig } from 'swr';

import { Toaster } from '@/components/ui/toast';
import { NextIntlClientProvider, useLocale, useMessages } from '@/i18n';

import { AuthProvider } from './auth-provider';

export const AppProvider = ({ children }: { children: React.ReactNode }) => {
  const messages = useMessages();
  const locale = useLocale();
  return (
    <SWRConfig
      value={{
        revalidateIfStale: true
      }}
    >
      <NextIntlClientProvider locale={locale} messages={messages}>
        <ThemeProvider
          attribute='class'
          defaultTheme='system'
          enableSystem
          disableTransitionOnChange
        >
          <Toaster
            swipeDirections={['right', 'left', 'top']}
            richColors={true}
            pauseWhenPageIsHidden={true}
            toastOptions={{
              classNames: {
                toast: 'bg-opacity-50 gap-2 px-4 py-2.5 min-h-12',
                title: 'text-s font-medium',
                description: ''
              }
            }}
            position='top-center'
          />
          <AuthProvider>{children}</AuthProvider>
        </ThemeProvider>
      </NextIntlClientProvider>
    </SWRConfig>
  );
};
