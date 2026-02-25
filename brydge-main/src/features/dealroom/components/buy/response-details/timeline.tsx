import React from 'react';

import {
  CheckBadge,
  HandshakeIcon,
  LoaderIcon,
  Package,
  TruckIcon
} from '@/assets/svgs';

const DealTimeline = ({ stages, currentStage = 0 }) => {
  const getIcon = (iconName, isCompleted) => {
    const iconProps = {
      size: 20,
      className: isCompleted ? 'text-gray-900' : 'text-[#999999]'
    };
    switch (iconName) {
      case 'shield':
        return <HandshakeIcon {...iconProps} />;
      case 'loader':
        return <LoaderIcon {...iconProps} />;
      case 'truck':
        return <TruckIcon {...iconProps} />;
      case 'package':
        return <Package {...iconProps} />;
      case 'check':
        return <CheckBadge {...iconProps} />;
      default:
        return <CheckBadge {...iconProps} />;
    }
  };

  return (
    <div className='mx-auto w-full max-w-2xl bg-white p-6'>
      <div className='space-y-8'>
        {stages.map((stage, index) => {
          const isCompleted = index <= currentStage;
          const isLast = index === stages.length - 1;

          return (
            <div key={index} className='relative'>
              <div className='flex items-start gap-4'>
                <div className='flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full border border-divider-primary bg-gray-50'>
                  {getIcon(stage.icon, isCompleted)}
                </div>

                <div className='min-w-0 flex-1'>
                  <div className='flex items-start justify-between gap-4'>
                    <div>
                      <h3
                        className={`text-base font-medium ${
                          isCompleted ? 'text-gray-900' : 'text-gray-400'
                        }`}
                      >
                        {stage.title}
                      </h3>
                      <p
                        className={`mt-1 text-sm ${
                          isCompleted ? 'text-gray-600' : 'text-gray-400'
                        }`}
                      >
                        {stage.description}
                      </p>
                    </div>

                    {stage.date && (
                      <span
                        className={`whitespace-nowrap text-sm ${
                          isCompleted ? 'text-gray-600' : 'text-gray-400'
                        }`}
                      >
                        {stage.date}
                      </span>
                    )}
                  </div>
                </div>
              </div>
              {!isLast && (
                <div className='absolute left-5 top-10 h-16 w-0.5 -translate-x-1/2 bg-gray-200' />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
export default DealTimeline;
