import { Skeleton } from '@/components/ui/skeleton';

export const VendorDetailsSkeleton = () => {
  return (
    <div className='min-h-screen'>
      <div className='p-6 md:mt-8'>
        <div className='grid grid-cols-1 gap-6 lg:grid-cols-3'>
          {/* Left Column - Vendor Details */}
          <div className='space-y-8'>
            <div className='flex items-center gap-4'>
              <Skeleton className='size-10' />
              <Skeleton className='h-10 w-48' />
            </div>
            {/* Vendor Details Card */}
            <div className='rounded-lg p-4'>
              <Skeleton className='mb-6 h-6 w-32' />

              {/* Vendor Since */}
              {new Array(4).fill('').map((_, i) => (
                <div key={i} className='mb-6 flex items-start gap-3'>
                  <Skeleton className='mt-1 h-5 w-5 rounded-full' />
                  <div className='flex-1 space-y-2'>
                    <Skeleton className='h-3 w-24' />
                    <Skeleton className='h-3 w-32' />
                  </div>
                </div>
              ))}
            </div>

            {/* Bank Account Card */}
            <div className='px-4'>
              <Skeleton className='mb-6 h-6 w-32' />

              <div className='space-y-4'>
                {new Array(4).fill('').map((_, i) => (
                  <div
                    key={i}
                    className='flex items-center justify-between gap-4'
                  >
                    <div className='w-1/2'>
                      <Skeleton className='mb-2 h-4 w-24' />
                      <Skeleton className='h-3 w-full' />
                    </div>
                    <div>
                      <Skeleton className='h-3 w-16' />
                    </div>
                  </div>
                ))}

                <div>
                  <Skeleton className='mb-2 h-4 w-28' />
                  <Skeleton className='h-4 w-40' />
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Payments History */}
          <div className='px-6 lg:col-span-2'>
            <div className='mb-4 flex items-center justify-end gap-3 border-b pb-3'>
              <Skeleton className='h-10 w-32' />
              <Skeleton className='size-10' />
            </div>

            <div className='flex h-full flex-col items-center justify-center space-y-4 rounded-lg border py-12'>
              <Skeleton className='h-5 w-32' />
              <Skeleton className='h-9 w-56' />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
