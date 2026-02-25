'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { useRef, useState, useTransition } from 'react';
import { useForm } from 'react-hook-form';

import { Button } from '@/components/ui/button';
import { Form } from '@/components/ui/form';
import { InputField } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { toast } from '@/components/ui/toast';
import { paths } from '@/config/paths';
import { useTranslations } from '@/i18n';
import { useAuth } from '@/providers/auth-provider';
import { useBusiness, useUser } from '@/store';

import { loginWithEmailAndPassword, verifyLogin } from '../../api';
import { loginFormSchema, LoginFormValue } from '../../schemas';

import { VerifyLoginOTP } from './verify-login-otp';

export const LoginForm = () => {
  const [loading, startTransition] = useTransition();
  const [isLoggedin, setIsLoggedin] = useState(false);
  const t = useTranslations('auth.login.login_form');
  const user = useUser((state) => state.user);
  const setUser = useUser((state) => state.setUser);
  const setBusiness = useBusiness((state) => state.setBusiness);

  const { login } = useAuth();
  // const [formState, formAction, _loading] = useActionState(
  //   loginAction,
  //   undefined
  // );

  const defaultValues = {
    email: '',
    password: ''
  };

  const formRef = useRef<HTMLFormElement>(null);

  const form = useForm<LoginFormValue>({
    resolver: zodResolver(loginFormSchema(t)),
    mode: 'onTouched',
    defaultValues: {
      ...defaultValues
      // ...(formState?.fields ?? {})
    }
  });

  function handleLogin(data: LoginFormValue) {
    startTransition(async () => {
      try {
        const res = await loginWithEmailAndPassword(data);
        setUser(res.data);
        setIsLoggedin(true);
      } catch (error) {
        toast.error(error.message);
      }
    });
  }

  async function handleLoginVerify(otp: string) {
    try {
      const res = await verifyLogin({
        user_id: user.id,
        otp: otp
      });
      setUser(res.data.user);
      if (res.data.businesses && res.data.businesses.length > 0) {
        setBusiness(res.data.businesses[0]);
      }

      login({
        data: {
          email: 'test@mail.com',
          name: 'test users'
        },
        token: res.data.access_token,
        refreshToken: res.data.refresh_token
      });
      return res;
    } catch (error: any) {
      return { error };
    }
  }

  if (isLoggedin) {
    return <VerifyLoginOTP onLogin={handleLoginVerify} />;
  }

  return (
    <>
      <Form {...form}>
        <form
          ref={formRef}
          // action={formAction}
          onSubmit={form.handleSubmit(handleLogin)}
          className='w-full space-y-6'
        >
          <h1 className='pb-6 text-2xl font-semibold tracking-tight'>
            {t('title')}
          </h1>

          <div className='space-y-8'>
            <InputField<LoginFormValue>
              control={form.control}
              label={t('form.email.label')}
              name='email'
              placeholder={t('form.email.placeholder')}
              disabled={loading}
            />

            <InputField<LoginFormValue>
              control={form.control}
              label={t('form.password.label')}
              labelEnd={
                <Link
                  className='px-2 text-xs font-medium text-grey-800'
                  href={paths.auth.forgotPassword()}
                >
                  {t('form.password.forgot_password_link')}
                </Link>
              }
              name='password'
              type='password'
              disabled={loading}
            />
          </div>
          <Separator className='bg-opacity-50' />
          <Button
            disabled={!form.formState.isValid}
            loading={loading}
            className='w-full'
            type='submit'
          >
            {t('form.button.submit')}
          </Button>
        </form>
      </Form>
    </>
  );
};
