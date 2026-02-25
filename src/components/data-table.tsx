'use client';

import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  TableOptions,
  useReactTable
} from '@tanstack/react-table';
import { LucideFileWarning, LucideLibrary } from 'lucide-react';
import React, { ReactNode } from 'react';

import { cn } from '@/lib/utils';

import { Button } from './ui/button';
import { ScrollArea, ScrollBar } from './ui/scroll-area';
import { Skeleton } from './ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from './ui/table';

interface DataTableProps<TData, TValue>
  extends Omit<TableOptions<TData>, 'getCoreRowModel'> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  isLoading?: boolean;
  isFetching?: boolean;
  onRowClick?: (value: TData) => void;
  onRefresh?: () => void;
  onAddNew?: () => void;
  emptyComponent?: ReactNode;
  errorComponent?: ReactNode;
  hasError?: boolean;
  headerClassName?: string;
}

export function DataTable<TData, TValue>({
  columns,
  onAddNew,
  onRefresh,
  data,
  emptyComponent,
  isLoading,
  isFetching,
  errorComponent,
  hasError,
  onRowClick,
  headerClassName,
  ...restProps
}: DataTableProps<TData, TValue>) {
  const tableData = React.useMemo(
    () => (isLoading ? Array(10).fill({}) : data),
    [isLoading, data]
  );

  const tableColumns = React.useMemo(
    () =>
      isLoading
        ? columns.map((column) => ({
            ...column,
            cell: () => <Skeleton className='my-1 h-4 rounded-md' />
          }))
        : columns,
    [isLoading, columns]
  );

  const table = useReactTable({
    data: tableData,
    columns: tableColumns,
    getCoreRowModel: getCoreRowModel(),
    ...restProps
  });

  const handleBodyClick = React.useCallback(
    (e: React.MouseEvent<HTMLTableSectionElement>) => {
      if (!onRowClick || isLoading) return;
      const target = e.target as HTMLElement | null;
      if (!target) return;
      const tr = target.closest(
        'tr[data-row-index]'
      ) as HTMLTableRowElement | null;
      if (!tr) return;
      const indexAttr = tr.getAttribute('data-row-index');
      if (indexAttr == null) return;
      const idx = Number(indexAttr);
      if (Number.isNaN(idx)) return;
      const row = table.getRowModel().rows[idx];
      if (row) onRowClick(row.original as TData);
    },
    [onRowClick, isLoading, table]
  );

  return (
    <div className='flex'>
      <ScrollArea type='auto' className='w-1 flex-1'>
        <Table>
          <TableHeader className={headerClassName}>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id} className='hover:bg-transparent'>
                {headerGroup.headers.map((header) => {
                  return (
                    <TableHead
                      key={header.id}
                      className='text-xs font-medium text-grey-500'
                    >
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                    </TableHead>
                  );
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody onClick={handleBodyClick}>
            {hasError ? (
              <TableRow>
                <TableCell colSpan={columns.length} className='text-center'>
                  {errorComponent || (
                    <ErrorComponent
                      onRefresh={onRefresh}
                      loading={isFetching || isLoading}
                    />
                  )}
                </TableCell>
              </TableRow>
            ) : (
              <>
                {table.getRowModel().rows?.length > 0 ? (
                  <>
                    {table.getRowModel().rows?.map((row) => (
                      <TableRow
                        className={cn(
                          onRowClick
                            ? 'cursor-pointer'
                            : 'hover:bg-transparent',
                          isLoading ? 'hover:bg-transparent' : ''
                        )}
                        key={row.id}
                        data-row-index={row.index}
                        data-state={row.getIsSelected() && 'selected'}
                      >
                        {row.getVisibleCells().map((cell) => (
                          <TableCell
                            key={cell.id}
                            className='text-sm text-grey-600'
                          >
                            {flexRender(
                              cell.column.columnDef.cell,
                              cell.getContext()
                            )}
                          </TableCell>
                        ))}
                      </TableRow>
                    ))}
                  </>
                ) : (
                  <TableRow>
                    <TableCell colSpan={columns.length} className='text-center'>
                      {emptyComponent || (
                        <EmptyComponent
                          onRefresh={onRefresh}
                          loading={isFetching || isLoading}
                          onAddNew={onAddNew}
                        />
                      )}
                    </TableCell>
                  </TableRow>
                )}
              </>
            )}
          </TableBody>
        </Table>
        <ScrollBar orientation='horizontal' />
      </ScrollArea>
    </div>
  );
}

const ErrorComponent = ({ onRefresh, loading }) => {
  return (
    <div className='flex flex-col items-center justify-center gap-4 py-10'>
      <LucideFileWarning size={64} className='text-red-700' />
      <div className='mt-6'>
        <p className='text-error-1 mx-auto max-w-sm font-medium'>
          It looks like there was an error while loading data. Please try again.
        </p>
      </div>
      <div className='flex gap-2 py-2'>
        {onRefresh && (
          <Button onClick={onRefresh} loading={loading}>
            Refresh
          </Button>
        )}
      </div>
    </div>
  );
};

const EmptyComponent = ({ onRefresh, loading, onAddNew }) => {
  return (
    <div className='flex flex-col items-center justify-center gap-4 py-10'>
      <LucideLibrary size={64} />
      <div className='mt-6'>
        <p className='mx-auto max-w-sm font-medium'>
          It looks like there are currently no records to display
        </p>
      </div>
      <div className='flex gap-2 py-2'>
        {onRefresh && (
          <Button loading={loading} onClick={onRefresh}>
            Refresh
          </Button>
        )}
        {onAddNew && <Button onClick={onAddNew}>Add New</Button>}
      </div>
    </div>
  );
};
