'use client';

import * as React from 'react';

import {
  Drawer,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger
} from '@/components/ui/drawer';

export function BottomSheet({
  trigger,
  children,
  footer,
  header,
  onClose,
  isOpen,
  toggleClose
}: {
  trigger: React.ReactNode;
  header?: React.ReactNode;
  footer?: React.ReactNode;
  children: React.ReactNode;
  onClose?: VoidFunction;
  toggleClose?: (val: boolean) => void;
  isOpen?: boolean;
}) {
  return (
    <Drawer onClose={onClose} open={isOpen} onOpenChange={toggleClose}>
      <DrawerTrigger asChild>{trigger}</DrawerTrigger>
      <DrawerContent className='bg-surface-primary'>
        <div className='mx-auto w-full'>
          {header && (
            <DrawerHeader>
              <DrawerTitle className='hidden'></DrawerTitle>
              {header}
            </DrawerHeader>
          )}
          <div className='px-4 pb-0'>{children}</div>
          {footer && <DrawerFooter className='p-4'>{footer}</DrawerFooter>}
        </div>
      </DrawerContent>
    </Drawer>
  );
}
