import { Button } from '@/components/ui/button';

export const NavigationButton = ({
  onCancel,
  cancelText,
  submitText,
  formId,
  onSubmit,
  loading,
  disabled
}: {
  onCancel?: () => void;
  onSubmit?: () => void;
  cancelText?: string;
  submitText: string;
  formId?: string;
  loading?: boolean;
  disabled?: boolean;
}) => {
  return (
    <div className='flex items-center justify-between gap-2'>
      <Button
        type='button'
        onClick={onCancel}
        variant='outline'
        disabled={loading}
        className='w-full'
      >
        {cancelText}
      </Button>

      <Button
        form={formId}
        disabled={disabled}
        loading={loading}
        type={formId ? 'submit' : 'button'}
        onClick={formId ? undefined : onSubmit}
        className='w-full'
      >
        {submitText}
      </Button>
    </div>
  );
};
