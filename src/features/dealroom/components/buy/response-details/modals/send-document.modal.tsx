'use client';
import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { mutate } from 'swr';

import { Modal } from '@/components/modal';
import { Button } from '@/components/ui/button';
import { Form } from '@/components/ui/form';
import { InputField } from '@/components/ui/input';
import { createRfqDocument } from '@/features/dealroom/api';
import {
  sendDocumentFormSchema,
  SendDocumentFormValue
} from '@/features/dealroom/schemas';
import { FileUploadField } from '@/features/settings/components/business-verification/upload-file';
import { useTranslations } from '@/i18n';
import { userStore } from '@/store/user.store';

type SendDocumentModalProps = {
  responseId: string;
};

export const SendDocumentModal = ({ responseId }: SendDocumentModalProps) => {
  const [open, setOpen] = useState(false);
  const user = userStore((state) => state.user);

  const t = useTranslations(
    'buy_dealroom.response_details.documents.send_document_modal'
  );

  const form = useForm<SendDocumentFormValue>({
    resolver: zodResolver(sendDocumentFormSchema(t)),
    mode: 'onTouched',
    defaultValues: { name: '' }
  });

  async function onSubmit(data: SendDocumentFormValue) {
    if (!user?.id) {
      toast.error('User not found. Please log in again.');
      return;
    }

    try {
      // Get the document URL from either uploaded file or URL input
      const documentUrl = data.document.url || data.document.file?.name || '';

      if (!documentUrl) {
        toast.error('Please provide a document');
        return;
      }

      // Create the document
      await createRfqDocument({
        created_by: user.id,
        document_url: documentUrl,
        rfq_id: responseId,
        document_name: data.name
      });

      // Refetch documents list
      await mutate(`/request-for-quotes/document/${responseId}`);

      toast.success(t('toast'));
      form.reset();
      setOpen(false);
    } catch (error) {
      console.error('Error creating document:', error);
      toast.error('Failed to send document. Please try again.');
    }
  }

  return (
    <Modal
      open={open}
      toggleModal={setOpen}
      title={t('title')}
      trigger={
        <Button className='max-sm:w-full' variant='outline'>
          <p>{t('title')}</p>
        </Button>
      }
    >
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <div className='space-y-4'>
            <InputField<SendDocumentFormValue>
              control={form.control}
              label={t('form.name.label')}
              name='name'
              placeholder={t('form.name.placeholder')}
              disabled={form.formState.isSubmitting}
            />
            <FileUploadField<SendDocumentFormValue>
              name='document'
              control={form.control}
              label={t('form.document_file.label')}
              disabled={form.formState.isSubmitting}
            />

            <div className='flex items-center justify-end gap-3'>
              <Button
                type='button'
                onClick={() => setOpen(false)}
                variant='outline'
                disabled={form.formState.isSubmitting}
              >
                {t('button.cancel')}
              </Button>
              <Button
                type='submit'
                loading={form.formState.isSubmitting}
                disabled={!form.formState.isValid}
                className='border-0 shadow-none'
              >
                <p>{t('button.submit')}</p>
              </Button>
            </div>
          </div>
        </form>
      </Form>
    </Modal>
  );
};
