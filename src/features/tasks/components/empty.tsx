import EmptyTask from '@/assets/icons/dashboard/empty-task.svg';

// import TaskDetailsModal from './modal';

export default function TasksEmpty() {
  return (
    <div className='bg-grey-300 flex h-[500px] w-full flex-col items-center justify-center gap-6'>
      {/* <TaskDetailsModal/> */}
      <EmptyTask className='' />
      <h3 className='text-xl font-[600] text-grey-800'>Your Tasks</h3>
      <p className='text-sm font-[400] text-grey-600'>
        You do not have any new tasks, when you have tasks they will appear here
      </p>
    </div>
  );
}
