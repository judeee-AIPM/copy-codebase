import React from 'react';

// import { flushSync } from 'react-dom';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';

export const Modal = ({
  trigger,
  children,
  toggleModal,
  open,
  title,
  footer,
  fullScreen,
  autoClose = true,
  containerClassName,
  className,
  modal = true,
  hideTitle = false,
  hideCloseButton = false,
  variant = 'center'
}: {
  trigger?: React.ReactNode;
  children: React.ReactNode;
  open?: boolean;
  toggleModal?(open: boolean): void;
  containerClassName?: string;
  className?: string;
  fullScreen?: boolean;
  title: React.ReactNode;
  hideTitle?: boolean;
  autoClose?: boolean;
  modal?: boolean;
  hideCloseButton?: boolean;
  footer?: React.ReactNode;
  variant?: 'center' | 'sidebar' | 'almostFull';
}) => {
  const isSidebar = variant === 'sidebar';
  const almostFull = variant === 'almostFull';

  return (
    <Dialog
      modal={modal}
      onOpenChange={(v) => {
        // flushSync(() => {
        toggleModal?.(v);
        // });
      }}
      open={open}
    >
      {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
      <DialogContent
        disableOutsideClick={!autoClose}
        onEscapeKeyDown={
          isSidebar || fullScreen ? (e) => e.preventDefault() : null
        }
        showCloseButton={!hideCloseButton}
        className={cn(
          'flex flex-col overflow-hidden',
          isSidebar
            ? [
                'fixed inset-y-0 left-auto right-0',
                'h-svh w-full max-w-md',
                'translate-x-0 translate-y-0',
                'rounded-none border-l border-divider-secondary',
                'data-[state=closed]:slide-out-to-right',
                'data-[state=open]:slide-in-from-right',
                'sm:max-w-lg'
              ]
            : fullScreen
              ? 'h-svh w-svw rounded-none border border-divider-secondary'
              : almostFull
                ? 'h-[80svh] w-[80svw]'
                : 'max-h-svh max-w-screen-sm sm:max-h-[calc(100svh-2rem)]',
          containerClassName
        )}
      >
        {title && (
          <DialogHeader
            className={cn(
              'border-b border-divider-secondary px-5 py-5 text-left text-grey-800',
              hideTitle ? 'sr-only' : ''
            )}
          >
            <DialogTitle>{title}</DialogTitle>
            <DialogDescription className='sr-only'>{title}</DialogDescription>
          </DialogHeader>
        )}
        <div
          className={cn(
            'min-h-[30vh] flex-1 overflow-auto p-5 sm:min-h-0',
            isSidebar && 'min-h-0',
            className
          )}
        >
          {children}
        </div>
        {footer && (
          <DialogFooter className='border-t border-divider-secondary px-5 py-3 text-left text-grey-800'>
            {footer}
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
};
