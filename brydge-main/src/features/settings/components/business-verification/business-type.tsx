// 'use client';

// import { zodResolver } from '@hookform/resolvers/zod';
// import { useRef, useTransition } from 'react';
// import { useForm } from 'react-hook-form';

// import BuildingIcon from '@/assets/icons/building.svg';
// import UserIcon from '@/assets/icons/user.svg';
// import { Button } from '@/components/ui/button';
// import {
//   Form,
//   FormControl,
//   FormField,
//   FormItem,
//   FormLabel,
//   FormMessage
// } from '@/components/ui/form';
// import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
// import { SelectOption } from '@/components/ui/select';
// import { toast } from '@/components/ui/toast';
// import { useTranslations } from '@/i18n';
// import { TFunction } from '@/i18n/types';
// import { cn, logger } from '@/lib/utils';
// import { StepProps } from '@/types';

// import { businessTypeFormSchema, BusinessTypeFormValue } from '../../schemas';

// const BUSINESS_TYPES = (i18n: TFunction<'auth.signup.steps.business_type'>) => [
//   {
//     value: 'llc',
//     title: i18n('form.type.options.llc.title'),
//     description: i18n('form.type.options.llc.description'),
//     icon: BuildingIcon
//   },
//   {
//     value: 'sole',
//     title: i18n('form.type.options.sole.title'),
//     description: i18n('form.type.options.sole.description'),
//     icon: UserIcon
//   }
// ];

// export const BusinessTypeForm = ({
//   onNext,
//   initialData,
//   isFirstStep,
//   onPrevious
// }: StepProps) => {
//   const [loading, startTransition] = useTransition();
//   const t = useTranslations('auth.signup.steps.business_type');

//   const defaultValues: Partial<BusinessTypeFormValue> = {
//     ...(initialData?.businessType ?? {})
//   };

//   const formRef = useRef<HTMLFormElement>(null);

//   const form = useForm<BusinessTypeFormValue>({
//     resolver: zodResolver(businessTypeFormSchema(t)),
//     mode: 'onBlur',
//     defaultValues: {
//       ...defaultValues
//     }
//   });

//   async function handleNext(data: BusinessTypeFormValue) {
//     logger({ data });
//     startTransition(async () => {
//       try {
//         onNext({ businessType: data });
//         toast.success('res.message');
//       } catch (error) {
//         toast.error(error.message);
//       }
//     });
//   }

//   async function handlePrevious() {
//     startTransition(async () => {
//       try {
//         onPrevious();
//         toast.success('res.message');
//       } catch (error) {
//         toast.error(error.message);
//       }
//     });
//   }

//   return (
//     <>
//       <Form {...form}>
//         <form
//           ref={formRef}
//           onSubmit={form.handleSubmit(handleNext)}
//           className='w-full space-y-8'
//         >
//           <h1 className='pb-2 text-2xl font-semibold tracking-tight'>
//             {t('title')}
//           </h1>

//           <div className='space-y-8'>
//             <FormField
//               control={form.control}
//               name='industry'
//               render={({ field }) => (
//                 <FormItem>
//                   <FormLabel>{t('form.industry.label')}</FormLabel>
//                   <SelectOption
//                     {...field}
//                     options={[{ label: 'Agric', value: 'agric' }]}
//                   />
//                   <FormMessage />
//                 </FormItem>
//               )}
//             />

//             <FormField
//               control={form.control}
//               name='businessType'
//               render={({ field }) => (
//                 <FormItem className='space-y-2'>
//                   <FormLabel>{t('form.type.label')}</FormLabel>
//                   <FormControl>
//                     <RadioGroup
//                       onValueChange={field.onChange}
//                       value={field.value}
//                       className='flex flex-col gap-3'
//                     >
//                       {BUSINESS_TYPES(t).map((bus) => {
//                         const Icon = bus.icon;
//                         return (
//                           <FormItem
//                             key={bus.value}
//                             className='flex items-center space-x-3 space-y-0'
//                           >
//                             <FormLabel
//                               className={cn(
//                                 'flex w-full items-center gap-4 rounded-lg border bg-white p-4',
//                                 field.value === bus.value
//                                   ? 'border-brand-primary shadow-lg shadow-[#9CDFAD]/25'
//                                   : 'border-divider-primary'
//                               )}
//                             >
//                               <div className='inline-flex flex-1 items-center gap-4'>
//                                 <div className='flex h-10 w-10 items-center justify-center rounded-full bg-[#F0FFF1]'>
//                                   <Icon className='text-brand-primary' />
//                                 </div>
//                                 <div>
//                                   <h4 className='pb-1 text-sm font-semibold text-grey-800'>
//                                     {bus.title}
//                                   </h4>
//                                   <p className='text-sm font-normal text-grey-600'>
//                                     {bus.description}
//                                   </p>
//                                 </div>
//                               </div>
//                               <FormControl>
//                                 <RadioGroupItem
//                                   value={bus.value}
//                                   className='border-brand-primary'
//                                 />
//                               </FormControl>
//                             </FormLabel>
//                           </FormItem>
//                         );
//                       })}
//                     </RadioGroup>
//                   </FormControl>
//                   <FormMessage />
//                 </FormItem>
//               )}
//             />
//           </div>

//           <div className='flex justify-between gap-4 pb-3'>
//             {!isFirstStep && (
//               <Button
//                 onClick={handlePrevious}
//                 variant='ghost'
//                 disabled={loading}
//                 className='w-full'
//                 type='button'
//               >
//                 {t('form.button.submit')}
//               </Button>
//             )}
//             <Button
//               disabled={!form.formState.isValid}
//               loading={loading}
//               className='w-full'
//               type='submit'
//             >
//               {t('form.button.submit')}
//             </Button>
//           </div>
//         </form>
//       </Form>
//     </>
//   );
// };
