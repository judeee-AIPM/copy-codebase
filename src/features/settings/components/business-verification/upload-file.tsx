'use client';

import { FilePlus2Icon, Trash2Icon } from 'lucide-react';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { Control, Noop, Path } from 'react-hook-form';

import FileIcon from '@/assets/icons/file.svg';
import { Button } from '@/components/ui/button';
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from '@/components/ui/form';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { toast } from '@/components/ui/toast';
import { useFormatter } from '@/i18n';
import { cn } from '@/lib/utils';

type AcceptedFileType = 'PNG' | 'JPG' | 'JPEG' | 'PDF';
const UploadFile = ({
  onChange,
  id,
  fileTypes,
  onBlur,
  value,
  maxSize
}: {
  value?: { file?: File; url?: string };
  fileTypes: AcceptedFileType[];
  id: string;
  maxSize: number;
  onBlur: Noop;
  onChange: (data: { file?: File; url?: string }) => void;
}) => {
  const formatter = useFormatter();

  const [file, setFile] = useState(value?.file);
  const [preview, setPreview] = useState({
    type: value?.file?.type || ' ',
    value: value?.url || ''
  });

  const inputRef = useRef<HTMLInputElement>(null);

  function getFileSize(v) {
    return Number((v.size / (1024 * 1024)).toFixed(2));
  }

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files.length > 0) {
      const _file = event.target.files[0];

      if (fileTypes.some((word) => _file.type.toUpperCase().includes(word))) {
        if (getFileSize(_file) <= maxSize) {
          const generatedUrl = URL.createObjectURL(_file);
          setFile(_file);
          setPreview({
            type: _file?.type,
            value: generatedUrl
          });
          onChange({ file: _file, url: generatedUrl });
        } else {
          toast.error(`File size must not be more than ${maxSize}mb`);
          if (inputRef.current) {
            inputRef.current.value = '';
          }
        }
      } else {
        toast.error('File type not supported');
        if (inputRef.current) {
          inputRef.current.value = '';
        }
      }
    }
    onBlur();
  };

  const handleFileClick = () => {
    setTimeout(() => {
      if (
        inputRef.current &&
        (!inputRef.current.files || inputRef.current.files.length === 0)
      ) {
        onBlur();
      }
    }, 200);
  };

  function handleRemove() {
    setFile(null);
    setPreview({
      type: '',
      value: ''
    });
    onChange({ file: null, url: '' });
    if (inputRef.current) {
      inputRef.current.value = '';
    }
    onBlur();
  }

  // const handleUpload = () => {
  //   if (!file) return alert('Please select a file first');
  //   const formData = new FormData();
  //   formData.append('file', file);
  // };

  return (
    <div>
      {!file ? (
        <Label
          htmlFor={id}
          className='flex w-full cursor-pointer flex-col items-center gap-1 rounded-lg border border-dashed border-divider-primary bg-white px-4 py-6 text-center text-sm font-normal text-grey-600'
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
            {formatter.list(fileTypes, { type: 'disjunction' })} (max. {maxSize}
            mb)
          </span>

          <input
            ref={inputRef}
            id={id}
            type='file'
            onBlur={onBlur}
            accept={fileTypes.map((c) => `.${c.toLowerCase()}`).toString()}
            className='hidden'
            onClick={handleFileClick}
            onChange={handleFileChange}
          />
        </Label>
      ) : (
        <div className='w-full space-y-3 rounded-lg border bg-white p-4 text-sm text-grey-600'>
          <div className='flex items-center justify-between gap-3'>
            <div className='flex items-center gap-3'>
              {preview.type.startsWith('image/') && (
                <div className='relative h-12 w-16 overflow-hidden rounded-lg border bg-grey-100 shadow'>
                  <Image
                    fill
                    className='object-cover'
                    src={preview.value}
                    alt={file.name}
                  />
                </div>
              )}

              {preview.type.startsWith('application/pdf') && (
                <div className='flex h-12 w-16 items-center justify-center rounded-lg border bg-grey-100 shadow'>
                  <FileIcon className='h-6 w-6 text-grey-600' />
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

interface FileUploadFieldProps<T> {
  control: Control<T>;
  label: string;
  labelClassName?: string;
  name: Path<T>;
  disabled?: boolean;
  fileTypes?: AcceptedFileType[];
  maxSize?: number;
  description?: string | React.ReactNode;
}

export const FileUploadField = <T,>({
  control,
  name,
  fileTypes = ['JPG', 'JPEG', 'PNG', 'PDF'],
  label,
  maxSize = 5,
  labelClassName
}: FileUploadFieldProps<T>) => {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field, fieldState }) => {
        const errorMessage = (fieldState.error as any)?.file?.message;

        return (
          <FormItem>
            <FormLabel className={cn('inline-block pb-1', labelClassName)}>
              {label}
            </FormLabel>

            <FormControl>
              <UploadFile
                maxSize={maxSize}
                fileTypes={fileTypes}
                id={name}
                value={field.value}
                onBlur={field.onBlur}
                onChange={field.onChange}
              />
            </FormControl>
            <FormMessage message={errorMessage} />
          </FormItem>
        );
      }}
    />
  );
};
