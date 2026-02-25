import type { Metadata } from 'next';

export const metadata: Metadata = {};

export default async function DealroomAdminLayout({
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
