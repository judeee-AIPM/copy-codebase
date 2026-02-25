'use client';
import { format } from 'date-fns';
import { Check, Download, X, Upload, Trash2Icon } from 'lucide-react';
import { useState, useRef } from 'react';
import { toast } from 'sonner';
import useSWR from 'swr';

import { StatusIndicator } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useTranslations } from '@/i18n';
import { ModalProps } from '@/types';

import { getTask, submitDocument } from '../api';

export default function TaskDetailsModal({
  isOpen,
  toggleOpen,
  taskId
}: ModalProps & {
  taskId: string | null;
}) {
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const t = useTranslations('payments.details.fields');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const {
    data: taskRes,
    isLoading,
    error,
    mutate
  } = useSWR(
    taskId && isOpen ? `/task-module/${taskId}` : null,
    () => getTask(taskId!),
    {
      revalidateOnFocus: false,
      revalidateOnReconnect: false
    }
  );

  const taskDetails = taskRes?.data;

  const handleFilePick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files && files.length > 0) {
      const newFiles = Array.from(files);

      const maxSize = 5 * 1024 * 1024;
      const invalidFiles = newFiles.filter((file) => file.size > maxSize);

      if (invalidFiles.length > 0) {
        toast.error(`Some files exceed 5MB limit`);
        return;
      }

      setUploadedFiles((prev) => [...prev, ...newFiles]);
      toast.success(`Selected ${newFiles.length} file(s)`);

      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleRemoveFile = (index: number) => {
    setUploadedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const getFileSize = (bytes: number) => {
    return (bytes / (1024 * 1024)).toFixed(2);
  };

  const handleMarkAsComplete = async () => {
    if (uploadedFiles.length === 0) {
      toast.error('Please upload at least one document');
      return;
    }

    if (!taskId) {
      toast.error('Invalid task');
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        task_id: taskId,
        document_urls: uploadedFiles.map((file) => file.name)
      };

      const response = await submitDocument(payload);
      toast.success(response.message || 'Task completed successfully');

      setUploadedFiles([]);
      mutate();
      toggleOpen(false);
    } catch (error: any) {
      toast.error(error.message || 'Failed to submit documents');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isOpen && isLoading) {
    return (
      <>
        <div
          className='fixed inset-0 z-40 bg-black/20 md:hidden'
          onClick={() => toggleOpen(false)}
        />
        <div className='fixed inset-x-0 bottom-0 z-50 flex max-h-[90vh] flex-col rounded-t-2xl bg-surface-primary shadow-[0px_0px_0px_1px_#EBEBEB,0px_2px_8px_rgba(164,172,185,0.24)] md:hidden'>
          <div className='flex h-32 items-center justify-center'>
            <p className='text-sm text-grey-600'>Loading task details...</p>
          </div>
        </div>
        <div className='absolute right-6 top-[70px] z-[10] w-[376px] animate-fade-in-up rounded-2xl rounded-tr-[4px] bg-surface-primary shadow-[0px_0px_0px_1px_#EBEBEB,0px_2px_8px_rgba(164,172,185,0.24)] max-md:hidden'>
          <div className='flex h-32 items-center justify-center'>
            <p className='text-sm text-grey-600'>Loading task details...</p>
          </div>
        </div>
      </>
    );
  }

  // Show error state
  if (isOpen && error) {
    return (
      <>
        <div
          className='fixed inset-0 z-40 bg-black/20 md:hidden'
          onClick={() => toggleOpen(false)}
        />
        <div className='fixed inset-x-0 bottom-0 z-50 flex max-h-[90vh] flex-col rounded-t-2xl bg-surface-primary shadow-[0px_0px_0px_1px_#EBEBEB,0px_2px_8px_rgba(164,172,185,0.24)] md:hidden'>
          <div className='flex h-32 flex-col items-center justify-center gap-2'>
            <p className='text-sm text-error-primary'>
              Failed to load task details
            </p>
            <Button variant='outline' size='sm' onClick={() => mutate()}>
              Retry
            </Button>
          </div>
        </div>
        <div className='absolute right-6 top-[70px] z-[10] w-[376px] animate-fade-in-up rounded-2xl rounded-tr-[4px] bg-surface-primary shadow-[0px_0px_0px_1px_#EBEBEB,0px_2px_8px_rgba(164,172,185,0.24)] max-md:hidden'>
          <div className='flex h-32 flex-col items-center justify-center gap-2'>
            <p className='text-sm text-error-primary'>
              Failed to load task details
            </p>
            <Button variant='outline' size='sm' onClick={() => mutate()}>
              Retry
            </Button>
          </div>
        </div>
      </>
    );
  }

  return isOpen && taskDetails ? (
    <>
      <div
        className='fixed inset-0 z-40 bg-black/20 md:hidden'
        onClick={() => !isSubmitting && toggleOpen(false)}
      />
      <div className='fixed inset-x-0 bottom-0 z-50 flex max-h-[90vh] flex-col rounded-t-2xl bg-surface-primary shadow-[0px_0px_0px_1px_#EBEBEB,0px_2px_8px_rgba(164,172,185,0.24)] md:hidden'>
        <div className='flex shrink-0 items-center justify-between p-4'>
          <button onClick={() => toggleOpen(false)} className='p-1'>
            <X width={20} height={20} />
          </button>
          <p className='text-sm font-medium text-grey-800'>Task details</p>
          <span className='w-5' />
        </div>
        <div className='flex shrink-0 items-center justify-center pb-2'>
          <span className='h-1.5 w-12 rounded-full bg-divider-primary' />
        </div>

        <div className='min-h-0 flex-1 overflow-y-auto px-4 pb-24'>
          <div className='space-y-4'>
            <h3 className='pt-2 text-sm font-[500] text-grey-800'>
              {taskDetails.title}
            </h3>

            <div className='space-y-4 rounded-xl border border-divider-primary bg-white p-3'>
              <p className='text-xs text-grey-600'>{t('description')}</p>
              <p className='text-xs text-grey-800'>
                {taskDetails.requested_document}
              </p>
            </div>

            <div className='space-y-3 rounded-xl border border-divider-primary bg-white p-3'>
              <div className='flex items-center justify-between'>
                <p className='text-xs text-grey-600'>{t('date')}</p>
                <p className='text-xs text-grey-800'>
                  {format(
                    new Date(taskDetails.created_at),
                    'MMM d, yyyy, h:mm a'
                  )}
                </p>
              </div>
              <div className='flex items-center justify-between'>
                <p className='text-xs text-grey-600'>From</p>
                <p className='text-xs text-grey-800'>
                  {taskDetails.created_by_first_name}{' '}
                  {taskDetails.created_by_last_name}
                </p>
              </div>
              <div className='flex items-center justify-between'>
                <p className='text-xs text-grey-600'>{t('status')}</p>
                <StatusIndicator
                  variant={
                    taskDetails.status === 'completed' ? 'success' : 'pending'
                  }
                />
              </div>
            </div>

            <div>
              <p className='py-2 text-xs text-grey-500'>Attachments</p>
              <input
                ref={fileInputRef}
                type='file'
                multiple
                className='hidden'
                onChange={handleFileChange}
                accept='.pdf,.jpg,.jpeg,.png'
              />

              <Button
                variant={'outline'}
                className='w-full flex-col items-center justify-center gap-3 bg-divider-primary p-4'
                onClick={handleFilePick}
                disabled={isSubmitting}
              >
                <Upload className='h-5 w-5 text-brand-dark' />
                <p className='text-sm text-brand-dark'>Upload document</p>
                <p className='text-xs text-brand-dark'>
                  Upload the document requested here
                </p>
              </Button>

              {uploadedFiles.length > 0 && (
                <div className='mt-3 space-y-2'>
                  <p className='text-xs font-medium text-grey-700'>
                    Selected files ({uploadedFiles.length}):
                  </p>
                  {uploadedFiles.map((file, index) => (
                    <div
                      key={index}
                      className='flex items-center justify-between rounded-lg border border-divider-primary bg-white p-3'
                    >
                      <div className='min-w-0 flex-1'>
                        <p className='truncate text-sm font-medium text-grey-800'>
                          {file.name}
                        </p>
                        <p className='text-xs text-grey-600'>
                          {getFileSize(file.size)} MB
                        </p>
                      </div>
                      <Button
                        variant='ghost'
                        size='icon'
                        onClick={() => handleRemoveFile(index)}
                        disabled={isSubmitting}
                        className='ml-2 h-8 w-8 shrink-0'
                      >
                        <Trash2Icon className='h-4 w-4 text-error-primary' />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {taskDetails.owner_type === 'transactions' && (
              <div>
                <Button
                  variant={'outline'}
                  className='flex w-full items-center justify-between gap-3 bg-divider-primary p-4'
                >
                  <p className='text-sm text-brand-dark'>Download document</p>
                  <span>
                    <Download width={16} height={16} />
                  </span>
                </Button>
              </div>
            )}
          </div>
        </div>

        <div className='absolute bottom-0 left-0 right-0 border-t border-divider-primary bg-surface-primary p-4'>
          <Button
            variant={'default'}
            className='h-11 w-full items-center justify-center gap-1'
            onClick={handleMarkAsComplete}
            disabled={isSubmitting || uploadedFiles.length === 0}
            loading={isSubmitting}
          >
            <p className='text-sm text-white'>
              {isSubmitting ? 'Submitting...' : 'Mark as complete'}
            </p>
            {!isSubmitting && <Check color='#FFFFFF' width={16} height={16} />}
          </Button>
        </div>
      </div>

      <div className='absolute right-6 top-[70px] z-[10] w-[376px] animate-fade-in-up rounded-2xl rounded-tr-[4px] bg-surface-primary shadow-[0px_0px_0px_1px_#EBEBEB,0px_2px_8px_rgba(164,172,185,0.24)] max-md:hidden'>
        <>
          <div className='flex w-full items-center justify-between border-b border-b-divider-primary p-4 pl-5'>
            <p className='text-xxs uppercase tracking-[1.4px] text-grey-500'>
              TASK DETAILS
            </p>
            <div className='cursor-pointer'>
              <X onClick={() => toggleOpen(false)} width={16} height={16} />
            </div>
          </div>

          <ScrollArea className='max-h-[calc(100vh-200px)] space-y-4 p-5 pt-0'>
            <h3 className='pt-4 text-sm font-[500] text-grey-800'>
              {taskDetails.title}
            </h3>

            <div className='space-y-4 border-b border-divider-primary py-4'>
              <div className='flex flex-col gap-2 rounded-lg bg-white p-3'>
                <p className='text-xs text-grey-600'>{t('description')}</p>
                <p className='text-xs text-grey-800'>
                  {taskDetails.requested_document}
                </p>
              </div>

              <div className='flex flex-col gap-2 rounded-lg bg-white p-3'>
                <div className='flex items-center justify-between'>
                  <p className='text-xs text-grey-600'>{t('date')}</p>
                  <p className='text-xs text-grey-800'>
                    {format(
                      new Date(taskDetails.created_at),
                      'MMMM do, yyyy, h:mm a'
                    )}
                  </p>
                </div>

                <div className='flex items-center justify-between'>
                  <p className='text-xs text-grey-600'>From</p>
                  <p className='text-xs text-grey-800'>
                    {taskDetails.created_by_first_name}{' '}
                    {taskDetails.created_by_last_name}
                  </p>
                </div>

                <div className='flex items-center justify-between'>
                  <p className='text-xs text-grey-600'>{t('status')}</p>
                  <StatusIndicator
                    variant={
                      taskDetails.status === 'completed' ? 'success' : 'pending'
                    }
                  />
                </div>
              </div>
            </div>

            <div>
              <p className='py-4 text-xs text-grey-500'>Attachments</p>
              <input
                ref={fileInputRef}
                type='file'
                multiple
                className='hidden'
                onChange={handleFileChange}
                accept='.pdf,.jpg,.jpeg,.png'
              />

              <Button
                variant={'outline'}
                className='w-full flex-col items-center justify-center gap-3 bg-divider-primary p-4'
                onClick={handleFilePick}
                disabled={isSubmitting}
              >
                <Upload className='h-5 w-5 text-brand-dark' />
                <p className='text-sm text-brand-dark'>Upload document</p>
                <p className='text-xs text-brand-dark'>
                  Upload the document requested here
                </p>
              </Button>

              {uploadedFiles.length > 0 && (
                <div className='mt-3 space-y-2'>
                  <p className='text-xs font-medium text-grey-700'>
                    Selected files ({uploadedFiles.length}):
                  </p>
                  {uploadedFiles.map((file, index) => (
                    <div
                      key={index}
                      className='flex items-center justify-between rounded-lg border border-divider-primary bg-white p-3'
                    >
                      <div className='min-w-0 flex-1'>
                        <p className='truncate text-sm font-medium text-grey-800'>
                          {file.name}
                        </p>
                        <p className='text-xs text-grey-600'>
                          {getFileSize(file.size)} MB
                        </p>
                      </div>
                      <Button
                        variant='ghost'
                        size='icon'
                        onClick={() => handleRemoveFile(index)}
                        disabled={isSubmitting}
                        className='ml-2 h-8 w-8 shrink-0'
                      >
                        <Trash2Icon className='h-4 w-4 text-error-primary' />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {taskDetails.owner_type === 'receipt' && (
              <div>
                <Button
                  variant={'outline'}
                  className='flex w-full items-center justify-between gap-3 bg-divider-primary p-4'
                >
                  <p className='text-sm text-brand-dark'>Download document</p>
                  <span>
                    <Download width={16} height={16} />
                  </span>
                </Button>
              </div>
            )}

            <div className='mt-6'>
              <Button
                variant={'default'}
                className='flex w-full items-center justify-center gap-1'
                onClick={handleMarkAsComplete}
                disabled={isSubmitting || uploadedFiles.length === 0}
                loading={isSubmitting}
              >
                <p className='text-sm text-white'>
                  {isSubmitting ? 'Submitting...' : 'Mark as complete'}
                </p>
                {!isSubmitting && (
                  <Check color='#FFFFFF' width={16} height={16} />
                )}
              </Button>
            </div>
          </ScrollArea>
        </>
      </div>
    </>
  ) : null;
}
