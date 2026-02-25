/* eslint-disable @typescript-eslint/no-unused-vars */
import { zodResolver } from '@hookform/resolvers/zod';
import {
  FieldValues,
  useForm as useRhForm,
  UseFormProps,
  UseFormReturn
} from 'react-hook-form';
import { z } from 'zod';

function useForm<
  T extends FieldValues = FieldValues,
  TContext = any,
  TTransformedValues extends FieldValues | undefined = undefined
>(
  schema?: z.Schema,
  props?: Omit<UseFormProps<T, TContext>, 'resolver'>
): UseFormReturn<T, TContext, TTransformedValues> {
  const form = useRhForm<T, TContext>({
    resolver: zodResolver(schema),
    ...props
  });

  return null;
}
