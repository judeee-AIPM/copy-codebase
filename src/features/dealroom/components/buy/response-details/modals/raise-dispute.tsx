import { zodResolver } from '@hookform/resolvers/zod';
import { Upload, Trash2Icon } from 'lucide-react';
import { useState, useTransition, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';

import { Modal } from '@/components/modal';
import { Button } from '@/components/ui/button';
import { Form } from '@/components/ui/form';
import { InputField } from '@/components/ui/input';
import { createTaskModule } from '@/features/dealroom/api';
import { CreateTaskModulePayload } from '@/features/dealroom/types';
import { userStore } from '@/store/user.store';

const requestInfoSchema = z.object({
  title: z.string().min(1, 'Title is required')
});

type RequestInfoFormValue = z.infer<typeof requestInfoSchema>;

export const RaiseDisputeModal = ({
  transactionId
}: {
  transactionId: string;
}) => {
  const [loading, startTransition] = useTransition();
  const [open, setOpen] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const { user } = userStore();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const form = useForm<RequestInfoFormValue>({
    resolver: zodResolver(requestInfoSchema),
    mode: 'onTouched',
    defaultValues: { title: '' }
  });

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

  const onSubmit = form.handleSubmit((data) => {
    if (uploadedFiles.length === 0) {
      toast.error('Please upload at least one document');
      return;
    }

    startTransition(async () => {
      try {
        const payload: CreateTaskModulePayload = {
          created_by: user?.id ?? '',
          owner_type: 'rfq' as const,
          owner_id: transactionId,
          title: data.title,
          requested_document: uploadedFiles.map((file) => file.name).join(', '),
          status: 'dispute'
        };
        await createTaskModule(payload);
        toast.success('Dispute raised successfully');
        form.reset();
        setUploadedFiles([]);
        setOpen(false);
      } catch (error: any) {
        toast.error(error?.message || 'Failed to request information');
      }
    });
  });

  const handleModalClose = () => {
    setOpen(false);
    form.reset();
    setUploadedFiles([]);
  };

  return (
    <Modal
      open={open}
      toggleModal={setOpen}
      title='Raise DIspute'
      trigger={<Button variant='outline'>Raise dispute</Button>}
      footer={
        <>
          <Button
            variant='outline'
            disabled={loading}
            onClick={handleModalClose}
          >
            Cancel
          </Button>
          <Button
            type='submit'
            disabled={!form.formState.isValid || uploadedFiles.length === 0}
            loading={loading}
            onClick={onSubmit}
          >
            Submit
          </Button>
        </>
      }
    >
      <Form {...form}>
        <form onSubmit={onSubmit} className='space-y-5'>
          <InputField
            control={form.control}
            name='title'
            label='Dispute note'
            placeholder='What is the problem?'
            disabled={loading}
          />

          <div className='space-y-2'>
            <label className='text-sm font-medium text-grey-700'>
              Add images
            </label>

            <input
              ref={fileInputRef}
              type='file'
              multiple
              className='hidden'
              onChange={handleFileChange}
              accept='.pdf,.jpg,.jpeg,.png'
              disabled={loading}
            />

            <Button
              type='button'
              variant='outline'
              className='w-full flex-col items-center justify-center gap-3 bg-divider-primary p-4'
              onClick={handleFilePick}
              disabled={loading}
            >
              <Upload className='h-5 w-5 text-brand-dark' />
              <p className='text-sm text-brand-dark'>Drag and drop to upload</p>
              <p className='text-xs text-brand-dark'>
                Click here to upload your document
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
                    <div className='flex-1 overflow-hidden'>
                      <p className='truncate text-sm font-medium text-grey-800'>
                        {file.name}
                      </p>
                      <p className='text-xs text-grey-600'>
                        {getFileSize(file.size)} MB
                      </p>
                    </div>
                    <Button
                      type='button'
                      variant='ghost'
                      size='icon'
                      onClick={() => handleRemoveFile(index)}
                      disabled={loading}
                      className='h-8 w-8'
                    >
                      <Trash2Icon className='h-4 w-4 text-error-primary' />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </form>
      </Form>
    </Modal>
  );
};
