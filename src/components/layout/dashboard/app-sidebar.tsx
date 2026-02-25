'use client';
import { Minus, ChevronRight, Ellipsis, Plus } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';

import DarkLogo from '@/assets/icons/darklogo.png';
import LogoText from '@/assets/icons/logo-text-black-small.svg';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger
} from '@/components/ui/collapsible';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarRail,
  SidebarTrigger
  // useSidebar
} from '@/components/ui/sidebar';
import { paths } from '@/config/paths';
import { NavItems } from '@/constants/nav-items';
import { QuickActionsList } from '@/constants/quick-actions';
import { useTranslations } from '@/i18n';
import { cn } from '@/lib/utils';

import { UserNav } from './user-nav';

export const DashboardSidebar = () => {
  const pathname = usePathname();
  const ts = useTranslations('dashboard.sidebar');
  const tq = useTranslations('dashboard.quick_actions');

  // const { isMobile, setOpenMobile } = useSidebar();
  const [isQuickActionsOpen, setIsQuickActionsOpen] = useState(false);

  return (
    <Sidebar collapsible='icon' className='scrollbar-none text-grey-600'>
      <SidebarHeader className='flex h-auto items-center justify-between pb-4 pt-5'>
        <Link
          href={paths.dashboard.overview.root()}
          className='inline-block w-full px-1'
        >
          <span className='block dark:hidden'>
            <LogoText />
          </span>
          <span className='hidden dark:block'>
            <Image
              src={DarkLogo}
              alt='Dark Logo'
              className='h-[24px] w-fit'
              objectFit='contain'
            />
          </span>
        </Link>

        <SidebarTrigger />
      </SidebarHeader>

      <SidebarContent
        className={cn(
          'scrollbar-none justify-between overflow-y-auto font-medium',
          'p-2'
        )}
      >
        <SidebarGroup className='p-0'>
          <SidebarMenu className=''>
            {NavItems(ts).map((item) => {
              const isRouteActive = pathname === item.url;

              const iconClassName = cn(
                'flex h-5 w-5 items-center justify-center text-inherit dark:text-[#B7B7B7]',
                isRouteActive ? 'text-grey-400 dark:text-[#047857]' : ''
              );

              const Icon = isRouteActive ? (
                <item.activeIcon className={iconClassName} />
              ) : (
                <item.icon className={iconClassName} />
              );

              return item?.items && item?.items?.length > 0 ? (
                <Collapsible
                  key={item.title}
                  asChild
                  defaultOpen={item.isActive}
                  className='group/collapsible'
                >
                  <SidebarMenuItem className='inline-block'>
                    <CollapsibleTrigger asChild className='w-full'>
                      <SidebarMenuButton
                        tooltip={item.title}
                        className=''
                        isActive={isRouteActive}
                      >
                        {Icon}
                        <span className=''>{item.title}</span>

                        <ChevronRight className='ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90' />
                      </SidebarMenuButton>
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                      <SidebarMenuSub>
                        {item.items?.map((subItem) => (
                          <SidebarMenuSubItem key={subItem.title}>
                            <SidebarMenuSubButton
                              asChild
                              isActive={pathname === subItem.url}
                              className='h-auto px-4 py-1.5'
                            >
                              <Link href={subItem.url}>
                                <span>{subItem.title}</span>
                              </Link>
                            </SidebarMenuSubButton>
                          </SidebarMenuSubItem>
                        ))}
                      </SidebarMenuSub>
                    </CollapsibleContent>
                  </SidebarMenuItem>
                </Collapsible>
              ) : (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    tooltip={item.title}
                    isActive={isRouteActive}
                  >
                    <Link href={item.url} className=''>
                      {Icon}
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              );
            })}
          </SidebarMenu>
        </SidebarGroup>

        <Collapsible
          open={isQuickActionsOpen}
          onOpenChange={setIsQuickActionsOpen}
          className='group/quick-actions'
        >
          <SidebarGroup className='border-t border-divider-primary p-0 py-4'>
            <CollapsibleTrigger className='w-full'>
              <SidebarGroupLabel className='flex cursor-pointer items-center justify-between border-divider-secondary bg-surface-alternate pb-1 font-normal text-grey-400 transition-colors hover:text-grey-600'>
                <div className='flex items-center gap-2'>
                  <Ellipsis className='h-4 w-4 transition-transform' />
                  <span>{tq('label')}</span>
                </div>
                {isQuickActionsOpen ? (
                  <Minus className='h-4 w-4 transition-transform' />
                ) : (
                  <Plus className='h-4 w-4 transition-transform' />
                )}
              </SidebarGroupLabel>
            </CollapsibleTrigger>

            <CollapsibleContent>
              <SidebarMenu className=''>
                {QuickActionsList(tq).map((item) => {
                  const Icon = (
                    <item.icon className='flex h-5 w-5 items-center justify-center text-inherit dark:text-[#B7B7B7]' />
                  );

                  return (
                    <SidebarMenuItem key={item.title} className='text-xs'>
                      <SidebarMenuButton
                        asChild
                        tooltip={item.title}
                        className='text-xs text-grey-600'
                        isActive={pathname === item.url}
                      >
                        <Link href={item.url} className=''>
                          {Icon}
                          <span>{item.title}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </CollapsibleContent>
          </SidebarGroup>
        </Collapsible>
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <UserNav />
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
};
