'use client';

import { PageContainer } from '@/components/layout/dashboard';
import PaymentVerificationPrompt from '@/features/payments/components/verification-prompt';
import { TasksTable } from '@/features/tasks/components';

const TasksPage = () => {
  return (
    <PageContainer>
      <PaymentVerificationPrompt />
      <div className='flex h-fit items-center justify-between'>
        <div className='gap-4'>
          <h1 className='text-2xl font-semibold tracking-[-0.8px] sm:text-[28px]'>
            Tasks
          </h1>
          <p className='font-400 text-xs text-grey-500'>
            View activities you are supposed to carry out
          </p>
        </div>
      </div>
      <div className='mt-6'>
        <TasksTable />
      </div>
    </PageContainer>
  );
};

export default TasksPage;
