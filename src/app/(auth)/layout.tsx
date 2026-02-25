import type { Metadata } from 'next';

import { LocaleSwitcher } from '@/components/locale-switcher';

export const metadata: Metadata = {
  title: 'BrydgeHQ Authentication',
  description: 'Sign in to your Brydge account'
};

export default async function AuthLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <div className='relative min-h-svh bg-surface-primary'>
      <div className='absolute bottom-4 right-4'>
        <LocaleSwitcher />
      </div>
      {children}
    </div>
  );
}
