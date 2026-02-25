import type { Metadata } from 'next';
import { Inter, Figtree } from 'next/font/google';

import { getLocale } from '@/i18n';
import { AppProvider } from '@/providers';

import '@/assets/styles/globals.css';

const inter = Inter({
  subsets: ['latin'],
  fallback: ['inter', 'system-ui'],
  variable: '--font-inter',
  weight: ['100', '200', '300', '400', '500', '600', '700', '800']
});

const figtree = Figtree({
  subsets: ['latin'],
  variable: '--font-figtree',
  weight: ['300', '400', '500', '600', '700', '800']
});

export const metadata: Metadata = {
  title: 'Brydge | Operating System for Merchants in Global Trade',
  description:
    'Brydge aims to redefine global trade operations by seamlessly integrating SaaS, Banking/Payment Infrastructure, and Capital into a comprehensive platform'
};

export default async function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getLocale();

  return (
    <html
      className={`${inter.variable} ${figtree.variable} antialiased`}
      lang={locale}
      suppressHydrationWarning
    >
      <body className={'m-auto max-w-[1800px] overflow-hidden'}>
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  );
}
