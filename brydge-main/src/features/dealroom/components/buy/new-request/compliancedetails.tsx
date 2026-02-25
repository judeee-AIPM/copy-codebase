'use client';

import { ArrowLeft, Info } from 'lucide-react';
import { useFormContext } from 'react-hook-form';

import { Button } from '@/components/ui/button';
import { MultiSelect } from '@/components/ui/multi-select';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger
} from '@/components/ui/tooltip';

const tooltipClass =
  'max-w-[320px] rounded-md border border-divider-secondary bg-white p-3 text-xs leading-snug text-grey-700 shadow-lg';

interface QualityComplianceStepProps {
  onBack: () => void;
  onSubmit: () => void;
  isSubmitting?: boolean;
  previousStepLabel?: string;
}

const DOCUMENTATION_OPTIONS = [
  { label: 'Commercial Invoice', value: 'Commercial Invoice' },
  { label: 'Packing List', value: 'Packing List' },
  { label: 'Certificate of Origin', value: 'Certificate of Origin' },
  { label: 'Health Certificate', value: 'Health Certificate' },
  { label: 'Manufacturing Certificate', value: 'Manufacturing Certificate' },
  { label: 'ISO Certification', value: 'ISO Certification' },
  { label: 'Test Report', value: 'Test Report' }
];

const QUALITY_STANDARDS = [
  { label: 'ISO 9001', value: 'ISO 9001' },
  { label: 'ISO 22000', value: 'ISO 22000' },
  { label: 'ASTM A36', value: 'ASTM A36' },
  { label: 'USFDA', value: 'USFDA' },
  { label: 'HACCP', value: 'HACCP' }
];

export function QualityComplianceStep({
  onBack,
  onSubmit,
  isSubmitting,
  previousStepLabel
}: QualityComplianceStepProps) {
  const { watch, setValue } = useFormContext();

  const selectedDocs = watch('qualityCompliance.documentation_required') || [];
  const selectedStandards = watch('qualityCompliance.quality_standards') || [];

  return (
    <TooltipProvider>
      <div className='space-y-4 sm:space-y-6'>
        <h4 className='text-2xl font-[600] capitalize text-grey-800 sm:text-3xl'>
          Quality and Compliance
        </h4>

        <div>
          <div className='mb-2 flex items-center gap-2'>
            <label className='block text-xs font-semibold text-gray-900 sm:text-sm'>
              Documentation required
            </label>
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type='button'
                  aria-label='Documentation help'
                  className='text-grey-500 hover:text-grey-700'
                >
                  <Info size={12} />
                </button>
              </TooltipTrigger>
              <TooltipContent className={tooltipClass}>
                Please select the specific business and legal documents you
                require from the supplier to verify their eligibility and
                compliance.
              </TooltipContent>
            </Tooltip>
          </div>
          <MultiSelect
            options={DOCUMENTATION_OPTIONS}
            value={selectedDocs}
            onChange={(values) =>
              setValue('qualityCompliance.documentation_required', values)
            }
            placeholder='Select documents required'
            maxCount={2}
            header={() => null}
          />
          {selectedDocs?.length ? (
            <div className='mt-2 flex flex-wrap gap-2'>
              {selectedDocs.map((val: string) => (
                <span
                  key={val}
                  className='inline-flex items-center gap-1 rounded-full border border-gray-300 bg-white px-2 py-1 text-xs text-gray-700'
                >
                  {val}
                  <button
                    type='button'
                    className='ml-1 text-gray-400 hover:text-gray-600'
                    onClick={() =>
                      setValue(
                        'qualityCompliance.documentation_required',
                        selectedDocs.filter((v: string) => v !== val)
                      )
                    }
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          ) : null}
        </div>

        <div>
          <div className='mb-2 flex items-center gap-2'>
            <label className='block text-xs font-semibold text-gray-900 sm:text-sm'>
              Quality standards & certifications
            </label>
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type='button'
                  aria-label='Quality standards help'
                  className='text-grey-500 hover:text-grey-700'
                >
                  <Info size={12} />
                </button>
              </TooltipTrigger>
              <TooltipContent className={tooltipClass}>
                Select the quality benchmarks and product certifications (e.g.,
                SONCAP, NAFDAC, ISO) that the supplier must provide to guarantee
                product standards.
              </TooltipContent>
            </Tooltip>
          </div>
          <MultiSelect
            options={QUALITY_STANDARDS}
            value={selectedStandards}
            onChange={(values) =>
              setValue('qualityCompliance.quality_standards', values)
            }
            placeholder='Select standards'
            maxCount={2}
            header={() => null}
          />
          {selectedStandards?.length ? (
            <div className='mt-2 flex flex-wrap gap-2'>
              {selectedStandards.map((val: string) => (
                <span
                  key={val}
                  className='inline-flex items-center gap-1 rounded-full border border-gray-300 bg-white px-2 py-1 text-xs text-gray-700'
                >
                  {val}
                  <button
                    type='button'
                    className='ml-1 text-gray-400 hover:text-gray-600'
                    onClick={() =>
                      setValue(
                        'qualityCompliance.quality_standards',
                        selectedStandards.filter((v: string) => v !== val)
                      )
                    }
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          ) : null}
        </div>

        <div className='flex flex-col gap-3 pt-4 sm:flex-row sm:pt-6'>
          <Button
            variant='outline'
            className='h-10 flex-1 bg-transparent text-sm sm:h-auto sm:text-base'
            onClick={onBack}
            type='button'
          >
            <span className='flex items-center justify-center gap-2'>
              <ArrowLeft size={12} />
              {previousStepLabel || 'Back'}
            </span>
          </Button>
          <Button
            onClick={onSubmit}
            type='button'
            disabled={isSubmitting}
            className='h-10 flex-1 bg-green-600 text-sm text-white hover:bg-green-700 sm:h-auto sm:text-base'
          >
            {isSubmitting ? 'Submitting...' : 'Submit Request'}
          </Button>
        </div>
      </div>
    </TooltipProvider>
  );
}
