import type { Metadata } from 'next';

import { ScrollArea } from '@/components/ui/scroll-area';
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar';

export const metadata: Metadata = {};

export default async function DashboardLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <SidebarProvider>
      <SidebarInset className=''>
        <ScrollArea className='h-[calc(100svh-72px)] overflow-auto md:h-svh'>
          <div className='bg-surface-primary'>{children}</div>
        </ScrollArea>
      </SidebarInset>
    </SidebarProvider>
  );
}
