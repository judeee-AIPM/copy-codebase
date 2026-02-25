'use client';

import { format } from 'date-fns';
import { ChevronRight, Download } from 'lucide-react';
import { useCallback, useMemo, useState } from 'react';
import useSWR from 'swr';

import { DataTable } from '@/components/data-table';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { TasksTableType } from '@/features/dealroom/types';
import { useTranslations } from '@/i18n';
import { useBusiness } from '@/store';

import { getFullTasks } from '../api';

import { TasksTableColumnsDef } from './columns';
import TasksEmpty from './empty';
import TaskDetailsModal from './modal';

export const TasksTable = () => {
  const t = useTranslations('buy_dealroom.requests_table');
  const business = useBusiness((s) => s.business);

  const { data: tasksRes } = useSWR(
    business?.id ? `/tasks/business/${business.id}` : null,
    () => getFullTasks(business.id)
  );

  const tasks: TasksTableType[] = tasksRes?.data ?? [];

  const [activeTab, setActiveTab] = useState<'completed' | 'incomplete'>(
    'incomplete'
  );
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);

  const handleView = useCallback((task: TasksTableType) => {
    setSelectedTaskId(task.id);
    setIsModalOpen(true);
  }, []);

  const columns = useMemo(
    () => TasksTableColumnsDef(t, handleView),
    [t, handleView]
  );

  const filteredData = tasks.filter((item) =>
    activeTab === 'completed'
      ? item.status === 'completed'
      : item.status !== 'completed'
  );

  const total = filteredData.length;
  const totalPages = Math.ceil(total / pageSize);
  const start = (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, total);

  const paginatedData = filteredData.slice(start - 1, end);

  return (
    <div className='space-y-4'>
      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)}>
        <TabsList>
          <TabsTrigger value='incomplete'>Incomplete</TabsTrigger>
          <TabsTrigger value='completed'>Complete</TabsTrigger>
        </TabsList>
      </Tabs>

      <div className='rounded-xl border-[0.5px] border-divider-secondary bg-white p-2 shadow-sm max-md:hidden'>
        <DataTable<TasksTableType, unknown>
          emptyComponent={<TasksEmpty />}
          hasError={false}
          isLoading={false}
          data={paginatedData}
          columns={columns}
        />
      </div>

      <div className='space-y-2 md:hidden'>
        {paginatedData.length === 0 ? (
          <TasksEmpty />
        ) : (
          paginatedData.map((item) => (
            <div
              key={item.id}
              className='rounded-xl border border-divider-secondary bg-white p-3 shadow-sm'
            >
              <div className='flex items-start gap-2'>
                <Download className='text-grey-700' size={12} />
                <div className='min-w-0'>
                  <p className='text-sm text-grey-800'>
                    {item.created_by ? (
                      <>
                        {item.created_by_first_name} requested you to upload a{' '}
                        <span className='font-medium'>
                          {item.requested_document}
                        </span>
                      </>
                    ) : (
                      item.title
                    )}
                  </p>
                </div>
              </div>

              <div className='mt-3 flex items-center justify-between'>
                <div>
                  <p className='text-xxs uppercase tracking-wide text-grey-500'>
                    Date Received
                  </p>
                  <p className='text-xs text-grey-700'>
                    {format(new Date(item.created_at), 'MMM d, h:mm a')}
                  </p>
                </div>
                <Button
                  variant='outline'
                  size='sm'
                  onClick={() => handleView(item)}
                  className='flex shrink-0 items-center gap-2 text-brand-primary'
                >
                  View
                  <ChevronRight size={12} />
                </Button>
              </div>
            </div>
          ))
        )}
      </div>

      <div className='flex items-center justify-between text-sm text-muted-foreground max-md:hidden'>
        <p>
          Viewing {total === 0 ? 0 : start}-{end} of {total} results
        </p>
        <div className='flex gap-2'>
          <Button
            variant='outline'
            size='sm'
            disabled={page === 1}
            onClick={() => setPage((p) => p - 1)}
          >
            Back
          </Button>
          <Button
            variant='outline'
            size='sm'
            disabled={page === totalPages || totalPages === 0}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </Button>
        </div>
      </div>

      <TaskDetailsModal
        isOpen={isModalOpen}
        toggleOpen={setIsModalOpen}
        taskId={selectedTaskId}
      />
    </div>
  );
};
