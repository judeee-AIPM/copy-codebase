'use server';
import 'server-only';

import { redirect } from 'next/navigation';

import { paths } from '@/config/paths';
import { getTranslations } from '@/i18n';

import { loginWithEmailAndPassword } from '../api';
import { loginFormSchema, LoginFormValue } from '../schemas';

// import { logger } from '@/lib/utils';

type FormState =
  | {
      success?: boolean;
      message?: string;
      fields?: LoginFormValue;
      data?: Record<string, any>;
    }
  | undefined;

export async function loginAction(
  prevState: FormState,
  payload: FormData
): Promise<FormState> {
  const t = await getTranslations('auth.login.login_form');
  const formData = Object.fromEntries(payload);
  const parsed = loginFormSchema(t).safeParse(formData);

  const returnValue: FormState = {
    success: true
  };

  try {
    if (!parsed.success) {
      returnValue.data = parsed.error.flatten().fieldErrors;
      returnValue.message = 'Invalid credentials';
      throw new Error();
    }

    const res = await loginWithEmailAndPassword(parsed.data);
    returnValue.data = res;
    returnValue.message = 'User logged in Successfully!';
    // logger(returnValue);
    redirect(paths.dashboard.overview.root());
    return returnValue;
  } catch {
    returnValue.success = false;
    returnValue.fields = parsed.data;

    // logger(returnValue);
    return returnValue;
  }
}
