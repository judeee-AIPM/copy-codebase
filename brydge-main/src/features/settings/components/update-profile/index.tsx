'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useTransition } from 'react';
import { useForm } from 'react-hook-form';

import { Button } from '@/components/ui/button';
import {
  Form,
  FormField,
  FormControl,
  FormItem,
  FormLabel,
  FormMessage
} from '@/components/ui/form';
// import { InputField } from '@/components/ui/input';
import { PhoneInput } from '@/components/ui/phone-input';
import { toast } from '@/components/ui/toast';
import { useTranslations } from '@/i18n';
// import { logger } from '@/lib/utils';
import { useUser } from '@/store';

import { changeDetails } from '../../api';
import { UpdateProfileFormValue, updateProfileFormSchema } from '../../schemas';

export const UpdateProfile = ({
  onCancel,
  onSave
}: {
  onCancel?: () => void;
  onSave?: () => void;
}) => {
  const [loading, startTransition] = useTransition();
  const t = useTranslations('settings.personal.profile.update_profile');
  const user = useUser((state) => state.user);

  const form = useForm<UpdateProfileFormValue>({
    resolver: zodResolver(updateProfileFormSchema(t)),
    mode: 'onTouched',
    defaultValues: {
      mobileNumber: user?.phone_number || ''
    }
  });

  async function handleSubmit(data: UpdateProfileFormValue) {
    startTransition(async () => {
      try {
        const payload = {
          user_id: user?.id,
          contact: {
            contact: data.mobileNumber,
            contact_type: 'phone'
          }
        };

        const res = await changeDetails(payload);

        if (res?.message?.toLowerCase().includes('success')) {
          toast.success(res.message || 'Profile updated successfully');
          onSave?.();
        } else {
          toast.error(res.message || 'Failed to update profile');
        }
      } catch (error: any) {
        // logger(error);
        toast.error(error?.message || 'Something went wrong');
      }
    });
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(handleSubmit)}
        className='w-full space-y-8'
      >
        <div className='space-y-6'>
          {/* <div className='flex items-start justify-between gap-4'>
            <InputField<UpdateProfileFormValue>
              control={form.control}
              label={t('form.first_name.label')}
              placeholder={t('form.first_name.placeholder')}
              name='firstName'
              disabled={loading}
            />

            <InputField<UpdateProfileFormValue>
              control={form.control}
              label={t('form.last_name.label')}
              placeholder={t('form.last_name.placeholder')}
              name='lastName'
              disabled={loading}
            />
          </div> */}

          <FormField<UpdateProfileFormValue>
            control={form.control}
            name={'mobileNumber'}
            render={({ field }) => (
              <FormItem>
                <FormLabel className='text-sm font-semibold'>
                  {t('form.mobile_number.label')}
                </FormLabel>
                <FormControl>
                  <PhoneInput
                    value={field.value?.toString()}
                    onBlur={field.onBlur}
                    onChange={field.onChange}
                    placeholder={t('form.mobile_number.label')}
                    disabled={loading}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className='flex items-center justify-end gap-2'>
          <Button
            type='button'
            onClick={onCancel}
            variant='outline'
            disabled={loading}
          >
            {t('form.button.cancel')}
          </Button>

          <Button loading={loading} type='submit' className='min-w-32'>
            {t('form.button.submit')}
          </Button>
        </div>
      </form>
    </Form>
  );
};
