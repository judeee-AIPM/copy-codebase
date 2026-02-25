import { DownloadIcon } from 'lucide-react';
import { useEffect, useState } from 'react';

import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/toast';
import { koboToNaira, formatISODate } from '@/lib/utils';

import InvoiceCardDetail, { InvoiceCardType } from './invoice-detail-card';

interface InvoiceItem {
  id: string;
  item: string;
  quantity: number;
  unit_price: number;
}

interface AppliedTax {
  tax_title: string;
  tax_rate: number;
  tax_type: string;
}

export interface InvoiceData {
  id: string;
  business_details: {
    name: string;
  };
  user_details: {
    email: string;
    contact: string;
  };
  customer: {
    name: string;
    email: string;
    mobile_number: string;
  };
  invoice_items: InvoiceItem[];
  applied_taxes: AppliedTax[];
  sub_total: number;
  total_amount: number;
  total_taxes: number;
  due_date: string;
  issued_date: string;
  status: string;
  currency: string;
}

interface InvoicePDFProps {
  invoice: InvoiceData;
  onDownload?: () => void;
  variant?: 'button' | 'icon';
  auto?: boolean;
}

export function mapToInvoiceCardDetail(invoice: InvoiceData): InvoiceCardType {
  const currency = invoice.currency || 'NGN';
  const items = (invoice.invoice_items || []).map((it) => ({
    code: '',
    project: it.item,
    unit_type: '',
    unit_price: koboToNaira(it.unit_price),
    quantity: it.quantity
  }));

  return {
    id: invoice.id?.substring(0, 8).toUpperCase(),
    biller: [
      {
        name: invoice.business_details?.name || '',
        email: invoice.user_details?.email || '',
        phone: invoice.user_details?.contact || ''
      }
    ],
    billedTo: [
      {
        name: invoice.customer?.name || '',
        email: invoice.customer?.email || '',
        phone: invoice.customer?.mobile_number || ''
      }
    ],
    invoiceDetails: [
      {
        number: invoice.id?.substring(0, 8).toUpperCase(),
        rate: '',
        date: formatISODate(invoice.issued_date),
        dueDate: formatISODate(invoice.due_date),
        terms: ''
      }
    ],
    invoiceItems: items,
    currency,
    totalAmount: koboToNaira(invoice.total_amount),
    tax: koboToNaira(invoice.total_taxes),
    discount: 0,
    paymentInfo: {
      accountNumber: '1234567890',
      bankName: 'Globus bank'
    },
    paymentMemo: 'Payment should be made within the next 15 days'
  };
}

export async function generateInvoicePdfBlob(
  invoice: InvoiceData
): Promise<Blob> {
  const html2canvas = (await import('html2canvas')).default;
  const jsPDF = (await import('jspdf')).default;

  const container = document.createElement('div');
  container.style.position = 'absolute';
  container.style.left = '-9999px';
  container.style.top = '0';
  container.style.width = '794px';
  document.body.appendChild(container);

  const { createRoot } = await import('react-dom/client');
  const root = createRoot(container);

  const invoiceProps = mapToInvoiceCardDetail(invoice);

  await new Promise<void>((resolve) => {
    root.render(
      <div
        id='invoice-preview'
        className='bg-white p-0'
        style={{ width: '794px', minWidth: '794px' }}
      >
        <InvoiceCardDetail {...invoiceProps} isPdf />
      </div>
    );
    setTimeout(resolve, 500);
  });

  const element = container.querySelector('#invoice-preview') as HTMLElement;
  if (!element) {
    root.unmount();
    document.body.removeChild(container);
    throw new Error('Invoice preview element not found');
  }

  const canvas = await html2canvas(element, {
    // lower scale to reduce rasterized image size while keeping readability
    scale: 1.5,
    useCORS: true,
    backgroundColor: '#ffffff',
    logging: false,
    windowWidth: 794,
    windowHeight: element.scrollHeight
  });

  // use JPEG with quality to significantly reduce file size
  const imgData = canvas.toDataURL('image/jpeg', 0.75);

  const pdf = new jsPDF({
    orientation: 'p',
    unit: 'mm',
    format: 'a4',
    compress: true
  });
  const pdfWidth = pdf.internal.pageSize.getWidth();
  const imgWidth = pdfWidth;
  const imgHeight = (canvas.height * imgWidth) / canvas.width;

  let heightLeft = imgHeight;
  let position = 0;

  pdf.addImage(
    imgData,
    'JPEG',
    0,
    position,
    imgWidth,
    imgHeight,
    undefined,
    'MEDIUM'
  );
  heightLeft -= pdf.internal.pageSize.getHeight();

  while (heightLeft > 0) {
    position = heightLeft - imgHeight;
    pdf.addPage();
    pdf.addImage(
      imgData,
      'JPEG',
      0,
      position,
      imgWidth,
      imgHeight,
      undefined,
      'MEDIUM'
    );
    heightLeft -= pdf.internal.pageSize.getHeight();
  }

  const blob = pdf.output('blob');

  root.unmount();
  document.body.removeChild(container);

  return blob;
}

export const InvoicePDF: React.FC<InvoicePDFProps> = ({
  invoice,
  onDownload,
  variant = 'icon',
  auto = false
}) => {
  const [isGenerating, setIsGenerating] = useState(false);

  const generate = async () => {
    setIsGenerating(true);
    try {
      const blob = await generateInvoicePdfBlob(invoice);
      const fileName = `invoice_${invoice.id.substring(0, 8)}_${Date.now()}.pdf`;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      a.click();
      URL.revokeObjectURL(url);

      toast.success('Invoice downloaded successfully');

      onDownload?.();
    } catch (err) {
      console.error('Error generating PDF:', err);
      toast.error('Failed to generate PDF. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  useEffect(() => {
    if (auto) {
      generate();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auto]);

  if (variant === 'icon') {
    return (
      <Button
        size='icon'
        variant='outline'
        className='h-10 w-10'
        onClick={generate}
        disabled={isGenerating}
      >
        <DownloadIcon className='h-6 w-6' />
      </Button>
    );
  }

  return (
    <Button
      onClick={generate}
      disabled={isGenerating}
      variant='outline'
      className='flex items-center gap-2'
    >
      <DownloadIcon className='h-4 w-4' />
      {isGenerating ? 'Generating...' : 'Download Invoice'}
    </Button>
  );
};
