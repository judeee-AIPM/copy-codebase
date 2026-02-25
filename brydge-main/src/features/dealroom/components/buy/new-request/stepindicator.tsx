'use client';

import { ChevronRight, ChevronLeft } from 'lucide-react';

interface StepIndicatorProps {
  steps: string[];
  currentStep: number;
  outlinedCompleted?: boolean;
}

export function StepIndicator({
  steps,
  currentStep,
  outlinedCompleted = false
}: StepIndicatorProps) {
  let startIndex: number;
  let endIndex: number;

  if (currentStep === 0) {
    startIndex = 0;
    endIndex = Math.min(2, steps.length);
  } else {
    startIndex = currentStep - 1;
    endIndex = currentStep + 1;
  }

  const visibleSteps = steps.slice(startIndex, endIndex);
  const hasMoreStepsAhead = endIndex < steps.length;
  const hasPreviousSteps = startIndex > 0;

  return (
    <div className='flex w-full items-center gap-2 pb-2 sm:mb-8 sm:gap-6'>
      {hasPreviousSteps && (
        <ChevronLeft className='h-3 w-3 text-grey-400 sm:h-4 sm:w-4' />
      )}

      {visibleSteps.map((step, visibleIndex) => {
        const actualIndex = startIndex + visibleIndex;
        const isCompleted = actualIndex < currentStep;
        const isActive = actualIndex === currentStep;

        return (
          <div key={step} className='flex items-center gap-2 sm:gap-6'>
            <button
              className={`flex items-center gap-1.5 whitespace-nowrap rounded-full px-2 py-1 text-xs font-medium transition-all sm:gap-2 sm:px-3 sm:py-1.5 sm:text-sm ${
                isCompleted
                  ? outlinedCompleted
                    ? 'border border-brand-outline bg-white text-grey-700'
                    : 'border border-brand-outline bg-brand-bg text-brand-primary'
                  : isActive
                    ? 'border border-brand-outline bg-white text-grey-700 dark:bg-slate-950'
                    : 'bg-white text-grey-400 dark:bg-slate-950'
              } `}
            >
              <span>{step}</span>
            </button>

            {visibleIndex < visibleSteps.length - 1 && (
              <ChevronRight className='h-3 w-3 text-brand-primary sm:h-4 sm:w-4' />
            )}
          </div>
        );
      })}

      {hasMoreStepsAhead && (
        <ChevronRight className='h-3 w-3 text-grey-400 sm:h-4 sm:w-4 lg:ml-10' />
      )}
    </div>
  );
}
