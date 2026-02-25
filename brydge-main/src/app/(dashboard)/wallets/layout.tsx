import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Wallets - Brydge'
};

export default async function WalletLayout({
  children,
  modal
}: {
  children: React.ReactNode;
  modal: React.ReactNode;
}) {
  return (
    <>
      {modal}
      {children}
    </>
  );
}
