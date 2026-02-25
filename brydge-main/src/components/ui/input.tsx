import { EyeClosedIcon, EyeOffIcon, Trash2 } from 'lucide-react';
import * as React from 'react';
import { Control, Path } from 'react-hook-form';

import FileUploadIcon from '@/assets/icons/file-upload.svg';
import { useTranslations } from '@/i18n';
import { cn } from '@/lib/utils';

import { Button } from './button';
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from './form';

type InputProps = React.ComponentProps<'input'> & {
  startIcon?: React.ReactNode;
  endIcon?: React.ReactNode;
};
const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, startIcon, endIcon, type, ...props }, ref) => {
    return (
      <div className='relative'>
        {startIcon && (
          <div className='absolute bottom-0 left-2 top-1 flex h-8 min-w-8 items-center justify-center rounded-lg bg-[inherit]'>
            {startIcon}
          </div>
        )}
        <input
          type={type}
          className={cn(
            'text-[16px] autofill:border-grey-400 autofill:shadow-[inset_0_0_0px_1000px_#fff] dark:autofill:shadow-[inset_0_0_0px_1000px_#2b2b2b]',
            'autofill:duration-[5000] autofill:transition-[background-color] autofill:delay-0 autofill:ease-in-out',

            'flex min-h-10 w-full rounded-lg border border-border bg-transparent px-3 py-2 font-medium text-foreground shadow-sm',
            'transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground',
            'placeholder:text-grey-400 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring dark:placeholder:text-grey-500',
            'disabled:cursor-not-allowed disabled:opacity-50 md:text-sm',
            className,
            startIcon ? 'pl-11' : '',
            endIcon ? 'pr-8' : ''
          )}
          ref={ref}
          {...props}
        />
        {endIcon && (
          <div className='absolute bottom-0 right-1 top-1 flex h-8 min-w-8 items-center justify-center rounded-lg bg-background'>
            {endIcon}
          </div>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';

const InputPassword = React.forwardRef<HTMLInputElement, InputProps>(
  ({ defaultValue, disabled, type = 'password', ...props }, ref) => {
    const [inputType, setInputType] = React.useState(type);

    return (
      <Input
        ref={ref}
        type={inputType}
        placeholder='••••••••••'
        disabled={disabled}
        defaultValue={defaultValue}
        endIcon={
          <Button
            onClick={() =>
              setInputType(inputType === 'password' ? 'text' : 'password')
            }
            type='button'
            variant='ghost'
            className='h-8 bg-background'
            size='icon'
          >
            {inputType === 'password' ? (
              <EyeClosedIcon className='text-grey-400' />
            ) : (
              <EyeOffIcon className='text-grey-400' />
            )}
          </Button>
        }
        {...props}
      />
    );
  }
);

const VALID_KEYS = [
  'Backspace',
  'ArrowLeft',
  'ArrowUp',
  'ArrowDown',
  'ArrowRight',
  'Enter',
  '+',
  '.',
  'Tab',
  'Control',
  'Meta'
];

const InputNumber = React.forwardRef<HTMLInputElement, InputProps>(
  ({ type = 'number', onChange, ...props }, ref) => {
    const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
      const inputValue = event.currentTarget.value;

      // Handle copy-paste (Ctrl/Cmd + C/V)
      if (
        (event.ctrlKey || event.metaKey) &&
        (event.key === 'c' || event.key === 'v' || event.key === 'x')
      ) {
        return;
      }
      // Handle select all (Ctrl/Cmd + A)
      if ((event.ctrlKey || event.metaKey) && event.key === 'a') {
        return;
      }
      // Prevent typing if there's already a decimal point
      if (event.key === '.' && inputValue.includes('.')) {
        event.preventDefault();
        return;
      }

      if (!/^\d*\.?\d*$/.test(event.key) && !VALID_KEYS.includes(event.key)) {
        event.preventDefault();
      }
    };

    const handleChange = (event) => {
      const ev = event;
      const newValue = event.target.value;
      if (/^\d*\.?\d*$/.test(newValue)) {
        const decimalCount = (newValue.match(/\./g) || []).length;
        if (decimalCount <= 1) {
          ev.target.value = newValue;
          onChange(ev);
        }
      }
    };

    const handlePaste = (event: React.ClipboardEvent<HTMLInputElement>) => {
      event.preventDefault();
      const pasteValue = event.clipboardData.getData('text');
      const numericValue = pasteValue.replace(/\D/g, '');

      const inputElement = event.currentTarget;
      inputElement.value = numericValue;

      const changeEvent = new Event('change', { bubbles: true });
      inputElement.dispatchEvent(changeEvent);

      handleChange(changeEvent);
    };

    return (
      <Input
        ref={ref}
        type={type}
        {...props}
        onKeyDown={handleKeyDown}
        onChange={handleChange}
        onPaste={handlePaste}
      />
    );
  }
);

interface InputFieldProps<T> extends Omit<InputProps, 'value' | 'name'> {
  control: Control<T>;
  label?: string;
  labelClassName?: string;
  name: Path<T>;
  disabled: boolean;
  serverError?: string[];
  defaultValue?: string | number;
  description?: string | React.ReactNode;
  labelEnd?: React.ReactNode;
  startIcon?: React.ReactNode;
  endIcon?: React.ReactNode;
}

const InputField = <T,>(props: InputFieldProps<T>) => {
  const {
    labelClassName,
    label,
    labelEnd,
    name,
    control,
    type,
    description,
    ...restProps
  } = props;

  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem className='w-full'>
          <div className='flex items-center justify-between'>
            <FormLabel className={cn('text-sm capitalize', labelClassName)}>
              {label}
            </FormLabel>
            {labelEnd}
          </div>
          <FormControl>
            {{
              password: (
                /* @ts-expect-error "React hook error"*/
                <InputPassword
                  // ref={ref}
                  {...restProps}
                  {...field}
                />
              ),
              number: (
                /* @ts-expect-error "React hook error"*/
                <InputNumber {...restProps} {...field} />
              )
            }[type] || (
              /* @ts-expect-error "React hook error"*/
              <Input
                // ref={ref}
                type={type}
                {...restProps}
                {...field}
                onChange={(e) =>
                  type === 'number'
                    ? field.onChange({ ...e, value: +e.target.value })
                    : field.onChange(e)
                }
              />
            )}
          </FormControl>
          <FormMessage />
          {description ? (
            <FormDescription>{description}</FormDescription>
          ) : null}
        </FormItem>
      )}
    />
  );
};

InputNumber.displayName = 'InputNumber';
InputField.displayName = 'InputField';
InputPassword.displayName = 'InputPassword';

interface FileInputProps {
  name: string;
  accept?: string;
  value?: null | File | string;
  onChange: (value: any) => void;
  error?: string | null | boolean;
  disabled?: boolean;
}

const File = ({ value, name, onChange, error, accept }: FileInputProps) => {
  const [, startTransition] = React.useTransition();
  const [file, setFile] = React.useState<File | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);
  const [uploadProgress, setUploadProgress] = React.useState<number>(0);
  const t = useTranslations('common.file_input');

  // const handlePic = async (e: any) => {
  //   const file = e.target.files[0];
  //   setFile(file);
  //   startTransition(async () => {
  //     try {
  //       onChange('https://picsum.photos/id/237/200/300');
  //       setUploadProgress(100);
  //     } catch (error) {
  //       logger({ error });
  //     }
  //   });
  // };
  const handlePic = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFile(file);
    startTransition(() => {
      try {
        onChange(file); // <-- send File, not string
        setUploadProgress(100);
      } catch {
        // logger({ error });
      }
    });
  };

  return (
    <>
      <div>
        {file ? (
          <div
            className={cn(
              'mt-2 w-full rounded-lg border-2 border-dashed bg-card px-5 py-4',
              error ? 'border-red-500' : 'border-surface-alternate'
            )}
          >
            <div className='flex items-center justify-between'>
              <div>
                <h3 className='text-sm font-medium text-grey-800'>
                  {file.name}
                </h3>
                <p className='text-sm text-grey-600'>
                  {(file.size / 1000000).toFixed(1)} MB
                </p>
              </div>
              <div
                className='cursor-pointer'
                onClick={() => {
                  setFile(null);
                  onChange('');
                }}
              >
                <Trash2 color='#FF1D45' size={20} />
              </div>
            </div>
            <div className='mt-2 flex items-center justify-between gap-2'>
              <div
                style={{
                  width: value ? '100%' : `${uploadProgress}%`
                }}
                className='h-2 rounded-full bg-brand-primary'
              ></div>
              <div>
                <h3 className='text-sm font-medium text-grey-800'>
                  {value ? '100' : uploadProgress}%
                </h3>
              </div>
            </div>
          </div>
        ) : (
          <div
            onClick={() => fileInputRef.current?.click()}
            className={`mt-2 cursor-pointer rounded-lg border-2 border-dashed bg-card px-5 py-4 ${
              error ? 'border-red-500' : 'border-surface-alternate'
            }`}
          >
            <div className='mx-auto flex h-10 w-10 justify-center rounded-2xl bg-surface-alternate'>
              <FileUploadIcon width={40} height={40} />
            </div>

            <input
              type='file'
              ref={fileInputRef}
              className='hidden'
              name={name}
              onChange={handlePic}
              accept={
                accept ? accept : '.pdf, image/jpeg, image/jpg, image/png'
              }
            />
            <div className='my-2 ml-3 text-center'>
              <p className='text-sm font-semibold'>
                <span>
                  {t('click')}{' '}
                  <span className='text-brand-primary'> {t('upload')}</span>{' '}
                  <span className='font-normal text-grey-600'>
                    {t('drag_drop')}
                  </span>
                </span>
              </p>
              <p className='text-sm text-grey-600'>{t('accept')}</p>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

const FileInputField = <T,>(props: InputFieldProps<T>) => {
  const { defaultValue, label, name, control, description, ...restProps } =
    props;

  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem className='w-full'>
          <div className='flex items-center justify-between'>
            <FormLabel className='text-sm'>{label}</FormLabel>
          </div>
          <FormControl>
            <File
              onChange={field.onChange}
              value={defaultValue as string}
              name={name}
              {...restProps}
            />
          </FormControl>
          <FormMessage />
          {description ? (
            <FormDescription>{description}</FormDescription>
          ) : null}
        </FormItem>
      )}
    />
  );
};

FileInputField.displayName = 'FileInputField';

export { FileInputField, Input, InputField };
