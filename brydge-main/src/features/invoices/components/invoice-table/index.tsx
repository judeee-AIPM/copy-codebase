'use client';

import { ChevronLeft, ChevronRight, Download } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useCallback, useMemo, useState } from 'react';
import useSWR from 'swr';

import { DataTable } from '@/components/data-table';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { toast } from '@/components/ui/toast';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger
} from '@/components/ui/tooltip';
import {
  useFormatter
  // useTranslations
} from '@/i18n';
import { formatISODate, koboToNaira } from '@/lib/utils';
import { useBusiness } from '@/store';
import { Currencies } from '@/types/currency';

import { getInvoice } from '../../api';
import { getInvoices, sendInvoice } from '../../api/invoice';
import { generateInvoicePdfBlob } from '../view-invoice/invoice-pdf';

import { useInvoiceColumns } from './columns';
import EmptyTable from './empty';
import { ErrorTable } from './error';

export default function InvoiceTable({ status }: { status: string }) {
  const format = useFormatter();
  const [page] = useState(1);
  const business = useBusiness((state) => state.business);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [sending, setSending] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const { data, error, isLoading } = useSWR(
    business?.id ? `/invoices/business/${business.id}` : null,
    () => getInvoices(business.id)
  );
  const router = useRouter();

  const handleRowClick = useCallback(
    (c) => router.push(`/invoices/${c.id}`),
    [router]
  );

  const invoices = data?.data || [];
  const baseColumns = useInvoiceColumns();

  const actions = {
    onEdit: (id: string) => router.push(`/invoices/${id}?edit=1&from=list`),
    onSendMany: async (ids: string[]) => {
      if (!ids?.length) return;
      try {
        setSending(true);
        const results = await Promise.allSettled(
          ids.map((i) => sendInvoice(i))
        );
        const successes = results.filter(
          (r) => r.status === 'fulfilled'
        ).length;
        const failures = results.length - successes;
        if (successes)
          toast.success(`Sent ${successes} invoice(s) successfully`);
        if (failures) toast.error(`Failed to send ${failures} invoice(s)`);
      } finally {
        setSending(false);
      }
    },
    onDownloadMany: async (ids: string[]) => {
      if (!ids?.length) return;

      setDownloading(true);

      try {
        if (ids.length === 1) {
          const id = ids[0];
          const res = await getInvoice(id);
          const pdfBlob = await generateInvoicePdfBlob(res.data);
          const fileName = `invoice_${id.substring(0, 8)}_${Date.now()}.pdf`;
          const url = URL.createObjectURL(pdfBlob);
          const a = document.createElement('a');
          a.href = url;
          a.download = fileName;
          a.click();
          URL.revokeObjectURL(url);
          toast.success('Invoice downloaded');
          setDownloading(false);
          return;
        }

        toast.success(`Preparing ${ids.length} invoices...`);

        let JSZip: any;
        try {
          JSZip = (await import('jszip')).default;
        } catch {
          toast.error(
            'Multiple download requires jszip. Please add it to dependencies.'
          );
          setDownloading(false);
          return;
        }

        const zip = new JSZip();
        for (let i = 0; i < ids.length; i++) {
          const id = ids[i];
          try {
            const res = await getInvoice(id);
            const pdfBlob = await generateInvoicePdfBlob(res.data);
            const fileName = `invoice_${id.substring(0, 8)}.pdf`;
            zip.file(fileName, pdfBlob);
          } catch {
            toast.error(`Failed to prepare invoice ${i + 1}`);
          }
        }

        const zipBlob: Blob = await zip.generateAsync({ type: 'blob' });
        const zipUrl = URL.createObjectURL(zipBlob);
        const a = document.createElement('a');
        a.href = zipUrl;
        a.download = `invoices_${ids.length}_${Date.now()}.zip`;
        a.click();
        URL.revokeObjectURL(zipUrl);
        toast.success('Zip downloaded');
      } catch (error) {
        console.error('Download error:', error);
        toast.error('Failed to download invoices');
      } finally {
        setDownloading(false);
      }
    }
  };

  const columns = useMemo(() => {
    return [
      {
        id: 'select',
        header: () => (
          <Checkbox
            className='hidden lg:block'
            checked={
              selectedIds.length > 0 && selectedIds.length === invoices.length
            }
            onCheckedChange={(checked) => {
              if (checked) {
                setSelectedIds(invoices.map((i: any) => i.id));
              } else {
                setSelectedIds([]);
              }
            }}
            onClick={(e) => e.stopPropagation()}
            onPointerDown={(e) => e.stopPropagation()}
          />
        ),
        cell: ({ row }) => (
          <Checkbox
            className='hidden lg:block'
            checked={selectedIds.includes(row.original.id)}
            onCheckedChange={(checked) => {
              setSelectedIds((prev) => {
                const id = row.original.id as string;
                if (checked) {
                  if (prev.includes(id)) return prev;
                  return [...prev, id];
                }
                return prev.filter((v) => v !== id);
              });
            }}
            onClick={(e) => e.stopPropagation()}
            onPointerDown={(e) => e.stopPropagation()}
          />
        )
      },
      ...baseColumns
    ] as any;
  }, [baseColumns, selectedIds, invoices]);

  const filteredInvoices = useMemo(() => {
    return invoices.filter((inv: any) => {
      if (status === 'all') return true;
      if (status === 'overdue') {
        return (
          String(inv?.status || '') !== 'paid' &&
          inv?.due_date &&
          new Date(inv.due_date) < new Date()
        );
      }
      if (status === 'unpaid') {
        const due = inv?.due_date ? new Date(inv.due_date) : null;
        const now = new Date();
        // not paid and due date is today or in future
        return (
          String(inv?.status || '') !== 'paid' &&
          due &&
          due >= new Date(now.getFullYear(), now.getMonth(), now.getDate())
        );
      }
      return String(inv?.status || '') === status;
    });
  }, [invoices, status]);

  return (
    <div className='space-y-4'>
      <div className='hidden items-center justify-between px-1 lg:flex'>
        <div className='flex items-center gap-2'>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <div>
                  <Button
                    variant='outline'
                    disabled={selectedIds.length !== 1}
                    className='text-grey-700'
                    onClick={() =>
                      selectedIds.length === 1 && actions.onEdit(selectedIds[0])
                    }
                  >
                    Edit
                  </Button>
                </div>
              </TooltipTrigger>
              {selectedIds.length > 1 && (
                <TooltipContent>
                  You can only edit one invoice at a time
                </TooltipContent>
              )}
            </Tooltip>
          </TooltipProvider>
          <Button
            variant='outline'
            disabled={!selectedIds.length || sending}
            loading={sending}
            className='text-brand-primary'
            onClick={() =>
              selectedIds.length && actions.onSendMany(selectedIds)
            }
          >
            Send
          </Button>
          <Button
            variant='outline'
            disabled={!selectedIds.length || downloading}
            loading={downloading}
            onClick={() =>
              selectedIds.length && actions.onDownloadMany(selectedIds)
            }
          >
            <Download className='text-grey-700' size={12} />
          </Button>
        </div>
      </div>

      <div className='hidden rounded-xl border-[0.5px] border-divider-secondary bg-white p-4 shadow-sm lg:block'>
        <DataTable
          emptyComponent={<EmptyTable />}
          errorComponent={<ErrorTable />}
          hasError={!!error}
          isLoading={isLoading}
          data={filteredInvoices}
          columns={columns}
          onRowClick={handleRowClick}
        />
      </div>

      <div className='space-y-3 lg:hidden'>
        {filteredInvoices.map((inv) => (
          <div
            key={inv.id}
            className='rounded-xl border border-divider-secondary bg-white p-4 shadow-sm'
            onClick={() => handleRowClick(inv)}
          >
            <div className='mb-2 flex items-center justify-between'>
              <div className='flex items-center gap-2'>
                <span className='text-xs font-semibold text-brand-primary'>
                  {inv.id.substring(0, 7).toUpperCase()}
                </span>
                {(() => {
                  const isOverdue =
                    inv.status !== 'paid' &&
                    new Date(inv.due_date) < new Date();
                  const label = isOverdue
                    ? 'OVERDUE'
                    : String(inv.status || '').toUpperCase();
                  const cls = isOverdue
                    ? 'bg-error-surface text-error-primary'
                    : inv.status === 'paid'
                      ? 'bg-brand-bg text-brand-primary'
                      : inv.status === 'draft'
                        ? 'bg-grey-100 text-grey-700'
                        : 'bg-grey-100 text-grey-700';
                  return (
                    <span
                      className={`rounded px-2 py-0.5 text-[10px] font-semibold uppercase ${cls}`}
                    >
                      {label}
                    </span>
                  );
                })()}
              </div>
            </div>

            <p className='text-sm font-medium text-grey-800'>
              {inv.customer.name}
            </p>

            <p className='text-grey-900 mt-1 text-lg font-semibold'>
              {format.number(koboToNaira(inv.total_amount), {
                currency: (inv.currency as Currencies) || Currencies.NGN,
                currencyDisplay: 'narrowSymbol',
                style: 'currency'
              })}
            </p>

            <div className='mt-3 grid grid-cols-2 gap-2'>
              <div>
                <p className='text-[10px] uppercase text-grey-500'>
                  Date Received
                </p>
                <p className='text-xs text-grey-700'>
                  {formatISODate(inv.issued_date)}
                </p>
              </div>
              <div className='text-right'>
                <p className='text-[10px] uppercase text-grey-500'>Date Due</p>
                <p className='text-xs text-grey-700'>
                  {formatISODate(inv.due_date)}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className='flex items-center justify-between gap-2 px-4'>
        <div>
          <p className='text-xs text-grey-500'>
            Showing {filteredInvoices.length} of {invoices.length} invoices
          </p>
        </div>

        <div className='flex items-center gap-2'>
          <p className='text-xs text-grey-400'>
            Updated {format.relativeTime(new Date())}
          </p>

          <Button size='icon' variant='outline' disabled={page === 1}>
            <ChevronLeft />
          </Button>

          <Button size='icon' variant='outline' disabled>
            <ChevronRight />
          </Button>
        </div>
      </div>
    </div>
  );
}
