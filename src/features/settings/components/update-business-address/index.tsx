'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { FilePlus2Icon, Trash2Icon } from 'lucide-react';
import Image from 'next/image';
import { useCallback, useEffect, useState, useTransition } from 'react';
import { useForm } from 'react-hook-form';

import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from '@/components/ui/form';
import { Input, InputField } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { SelectOption } from '@/components/ui/select';
import { toast } from '@/components/ui/toast';
import { CountriesPhone } from '@/constants/countries-phone';
import { useFormatter, useTranslations } from '@/i18n';

import {
  UpdateBusinessAddressFormValue,
  updateBusinessAddressFormSchema
} from '../../schemas';

// import { logger } from '@/lib/utils';

export const UpdateBusinessAddressForm = ({
  onCancel,
  onSave
}: {
  onCancel?: () => void;
  onSave?: () => void;
}) => {
  const [loading, startTransition] = useTransition();
  const t = useTranslations(
    'settings.business.details.update_business_address'
  );

  const form = useForm<UpdateBusinessAddressFormValue>({
    resolver: zodResolver(updateBusinessAddressFormSchema(t)),
    mode: 'onTouched',
    defaultValues: {}
  });

  async function handleSubmit() {
    startTransition(async () => {
      try {
        // logger({ data });
        // toast.success('res.message');
        onSave();
      } catch (error) {
        toast.error(error.message);
      }
    });
  }

  return (
    <>
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(handleSubmit)}
          className='w-full space-y-8'
        >
          <div className='space-y-6'>
            <FormField
              control={form.control}
              name={'country'}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className='text-sm font-semibold'>
                    {t('form.country.label')}
                  </FormLabel>

                  <FormControl>
                    <SelectOption
                      placeholder={t('form.country.placeholder')}
                      options={CountriesPhone.map((cur) => ({
                        label: cur.name,
                        value: cur.name
                      }))}
                      onChange={field.onChange}
                      value={field.value}
                      modal={false}
                      canSearch
                      // renderValue={() => (
                      //   <p className='text-sm font-medium text-grey-700'>
                      //     Omega Computers | <span>+23470923232323</span>
                      //   </p>
                      // )}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <InputField<UpdateBusinessAddressFormValue>
              control={form.control}
              label={t('form.street.label')}
              placeholder={t('form.street.placeholder')}
              name='street'
              disabled={loading}
            />

            <div className='flex gap-4'>
              <InputField<UpdateBusinessAddressFormValue>
                control={form.control}
                label={t('form.house.label')}
                placeholder={t('form.house.placeholder')}
                name='houseNumber'
                disabled={loading}
              />

              <InputField<UpdateBusinessAddressFormValue>
                control={form.control}
                label={t('form.city.label')}
                placeholder={t('form.city.placeholder')}
                name='city'
                disabled={loading}
              />
            </div>

            <div className='flex gap-4'>
              <InputField<UpdateBusinessAddressFormValue>
                control={form.control}
                label={t('form.state.label')}
                placeholder={t('form.state.placeholder')}
                name='state'
                disabled={loading}
              />

              <InputField<UpdateBusinessAddressFormValue>
                control={form.control}
                label={t('form.zip.label')}
                placeholder={t('form.zip.placeholder')}
                name='zipCode'
                disabled={loading}
              />
            </div>

            <FormField
              control={form.control}
              name={'utilityBill'}
              render={({ field }) => (
                <FormItem>
                  <FormLabel className='text-sm font-semibold'>
                    {t('form.utility.label')}
                  </FormLabel>

                  <FormControl>
                    <UploadFile onChange={field.onChange} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <div className='flex items-center justify-end gap-2 border-t border-divider-primary pt-4'>
            <Button
              type='button'
              onClick={onCancel}
              variant='outline'
              disabled={loading}
            >
              {t('form.button.cancel')}
            </Button>

            <Button
              disabled={!form.formState.isValid}
              loading={loading}
              type='submit'
              className='min-w-32'
            >
              {t('form.button.submit')}
            </Button>
          </div>
        </form>
      </Form>
    </>
  );
};

const AcceptedFileTypes = ['PNG', 'JPG', 'JPEG', 'PDF'];
const UploadFile = ({
  onChange,
  value
}: {
  value?: File;
  onChange: (file: File) => void;
}) => {
  const formatter = useFormatter();
  const [preview, setPreview] = useState('');

  function getFileSize(v) {
    return Number((v.size / (1024 * 1024)).toFixed(2));
  }

  const [file, setFile] = useState(value);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files.length > 0) {
      const _file = event.target.files[0];

      if (
        AcceptedFileTypes.some((word) =>
          _file.type.toUpperCase().includes(word)
        )
      ) {
        if (getFileSize(_file) <= 5) {
          onChange(_file);
          setFile(_file);
        } else {
          toast.error('File size must not be more than 5mb');
        }
      } else {
        toast.error('File type not supported');
      }
    }
  };

  function handleRemove() {
    setFile(null);
  }

  const generatePreview = useCallback(() => {
    if (!file) return;

    const urlImage = URL.createObjectURL?.(file);
    setPreview(urlImage);
    return () => URL.revokeObjectURL(urlImage); // Cleanup URL when component unmounts
  }, [file]);

  useEffect(() => {
    generatePreview();
  }, [generatePreview]);

  // const handleUpload = () => {
  //   if (!file) return alert('Please select a file first');
  //   const formData = new FormData();
  //   formData.append('file', file);
  // };

  return (
    <div>
      {!file ? (
        <Label
          htmlFor='file-upload'
          className='flex w-full cursor-pointer flex-col items-center gap-1 rounded-lg border border-dashed border-divider-primary p-4 text-center text-sm font-normal text-grey-600'
        >
          <div className='mb-2 rounded-2xl bg-surface-alternate p-2.5'>
            <FilePlus2Icon className='h-5 w-5' />
          </div>

          <span className='text-sm font-medium text-grey-600'>
            <span className='font-semibold text-grey-800'>Click to </span>
            <span className='font-semibold text-brand-primary'>upload</span> or
            drag and drop
          </span>
          <span className='text-xs font-normal text-grey-600'>
            {formatter.list(AcceptedFileTypes, { type: 'disjunction' })} (max.
            5mb)
          </span>

          <Input
            id='file-upload'
            type='file'
            accept={AcceptedFileTypes.map(
              (c) => `.${c.toLowerCase()}`
            ).toString()}
            className='hidden'
            onChange={handleFileChange}
          />
        </Label>
      ) : (
        <div className='w-full space-y-3 rounded-lg border p-4 text-sm text-grey-600'>
          <div className='flex items-center justify-between gap-3'>
            <div className='flex items-center gap-3'>
              {preview && (
                <div className='relative h-12 w-16 rounded-lg border shadow'>
                  <Image
                    layout='fill'
                    objectFit='cover'
                    className='rounded-lg'
                    src={preview}
                    alt={file.name}
                  />
                </div>
              )}
              <div className='space-y-1'>
                <p className='text-sm font-medium text-grey-800'>{file.name}</p>
                <p className='text-xs text-grey-600'>{getFileSize(file)}mb</p>
              </div>
            </div>
            <Button onClick={handleRemove} size='icon' variant='ghost'>
              <Trash2Icon className='h-4 w-4 text-error-primary' />
            </Button>
          </div>
          <ProgressComponent />
        </div>
      )}
    </div>
  );
};

function ProgressComponent() {
  const [progress, setProgress] = useState(13);

  useEffect(() => {
    const timer = setTimeout(() => setProgress(100), 500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className='flex items-center gap-3'>
      <Progress value={progress} className='bg-brand-primary' />
      <p className='text-sm font-medium text-grey-800'>{progress}%</p>
    </div>
  );
}
