import type { Metadata } from 'next';

import { Header, DashboardSidebar } from '@/components/layout/dashboard';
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
      <DashboardSidebar />
      <SidebarInset className=''>
        <ScrollArea className='h-svh overflow-auto'>
          <Header />
          <div className='bg-surface-primary pb-10 md:pb-20'>{children}</div>
        </ScrollArea>
      </SidebarInset>
    </SidebarProvider>
  );
}
