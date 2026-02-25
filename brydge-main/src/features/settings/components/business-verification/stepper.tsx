import { CheckIcon } from 'lucide-react';

import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';
import { StepProps } from '@/types';

import {
  BusinessAddressFormValue,
  BusinessDetailsFormValue,
  OwnershipDetailsFormValue
} from '../../schemas';

export type StepType = {
  name: string;
  description?: string;
  component: (props: StepProps<InitialDataType>) => React.JSX.Element;
};

export type InitialDataType = {
  businessType: any;
  businessAddress: BusinessAddressFormValue;
  businessDetails: BusinessDetailsFormValue;
  ownershipDetails: OwnershipDetailsFormValue;
  bankAccount: any;
};

export const InitialData: InitialDataType = {
  businessType: undefined,
  businessAddress: {
    city: '',
    country: '',
    address_line1: '',
    state: '',
    address_line2: '',
    postal_code: ''
  },
  businessDetails: {
    name: '',
    cac_certificate: {
      file: null,
      url: ''
    },
    memorandum_of_understanding: {
      file: null,
      url: ''
    },
    registration_number: '',
    status_report: {
      file: null,
      url: ''
    },
    tax_identification_number: '',
    utility_bill: {
      file: null,
      url: ''
    }
  },
  ownershipDetails: {
    bvn: '',
    first_name: '',
    last_name: '',
    phone_number: '',
    email: '',
    dob: new Date(),
    gender: '',
    country_iso: '',
    id_document: '',
    back_of_id: { file: null, url: '' },
    front_of_id: { file: null, url: '' },
    id_number: ''
  },
  bankAccount: undefined
};

export const ProgressIndicator: React.FC<{
  activeIndex?: number;
  steps: StepType[];
}> = ({ steps, activeIndex }) => {
  return (
    <>
      <div className='block w-full bg-surface-primary pb-8 pt-4 lg:hidden'>
        <Progress
          value={((activeIndex + 1) / steps.length) * 100}
          className='bg-brand-primary'
        />
      </div>

      <div className='hidden w-full rounded-lg border border-divider-primary bg-surface-alternate p-4 lg:block'>
        <ul className='space-y-2'>
          {steps.map((step, index) => {
            const isActive = activeIndex === index;

            const isCompleted = activeIndex > index;
            return (
              <li key={index}>
                <div className='inline-flex h-auto items-start space-x-3'>
                  <div className='flex flex-col items-center gap-2'>
                    {isCompleted ? (
                      <div className='z-10 flex h-5 w-5 items-center justify-center rounded-full bg-green-500'>
                        <CheckIcon className='text-white' size={10} />
                      </div>
                    ) : (
                      <div
                        className={cn(
                          'flex h-5 w-5 items-center justify-center rounded-full border',
                          isActive
                            ? 'border-grey-800 bg-white text-grey-800'
                            : 'border-[#D9D9D9]'
                        )}
                      >
                        <CheckIcon
                          className={cn('', isActive ? '' : 'hidden')}
                          size={10}
                        />
                      </div>
                    )}

                    {index < steps.length - 1 && (
                      <div className='h-full min-h-9 w-px bg-[#D9D9D9]' />
                    )}
                  </div>

                  <div>
                    <p
                      className={cn(
                        'text-sm text-grey-800',
                        isActive ? 'font-semibold' : 'font-medium'
                      )}
                    >
                      {step.name}
                    </p>
                    {step.description && (
                      <p className='text-sm text-gray-600'>
                        {step.description}
                      </p>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
      {/* )} */}
    </>
  );
};
