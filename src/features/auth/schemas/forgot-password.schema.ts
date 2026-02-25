import { z } from 'zod';

export const forgotPasswordFormSchema = z.object({
  email: z
    .string({ required_error: 'Email address is a required value' })
    .email({ message: 'Enter a valid email address' })
});

export const newPasswordFormSchema = z.object({
  password: z
    .string({ required_error: 'Password is a required value.' })
    .min(8, { message: 'Password must be at least 8 characters long.' })
    .refine((val) => /\d/.test(val), {
      message: 'Password must contain at least one number.'
    })
    .refine((val) => /[a-z]/.test(val) && /[A-Z]/.test(val), {
      message: 'Password must contain both uppercase and lowercase letters.'
    })
    .refine((val) => /[^a-zA-Z0-9]/.test(val), {
      message: 'Password must contain at least one special character.'
    })
});

export type ForgotPasswordFormValue = z.infer<typeof forgotPasswordFormSchema>;
export type NewPasswordFormValue = z.infer<typeof newPasswordFormSchema>;
