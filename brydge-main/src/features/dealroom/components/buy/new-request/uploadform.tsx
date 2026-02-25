'use client';

import { useState, useRef } from 'react';
import { toast } from 'sonner';
import { createWorker } from 'tesseract.js';

import { UploadIcon } from '@/assets/svgs';
import { Button } from '@/components/ui/button';
import { extractCommodityFields } from '@/lib/ocr-match';
import { businessStore } from '@/store/business.store';
import { userStore } from '@/store/user.store';

import { LoadingModal } from './loadingmodal';
import RequestQuotePDF from './rfq-pdf-form';

const parseDate = (dateStr: string | null): string | null => {
  if (!dateStr) return null;

  try {
    const formats = [
      /(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})/,
      /(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})/
    ];

    for (const format of formats) {
      const match = dateStr.match(format);
      if (match) {
        const date = new Date(dateStr);
        if (!isNaN(date.getTime())) {
          return date.toISOString();
        }
      }
    }

    const date = new Date(dateStr);
    if (!isNaN(date.getTime())) {
      return date.toISOString();
    }
  } catch (error) {
    console.error('Error parsing date:', error);
  }

  return null;
};

const mapOCRToFormData = (ocrData: any) => {
  const parseNumber = (value: string | null): number => {
    if (!value) return 0;
    const num = parseFloat(value.replace(/[^0-9.]/g, ''));
    return isNaN(num) ? 0 : num;
  };

  const parseArray = (value: string | null): string[] => {
    if (!value) return [];
    return value
      .split(',')
      .map((v) => v.trim())
      .filter(Boolean);
  };

  const parseDeliveryTimeline = (timeline: string | null) => {
    if (!timeline) return { from: null, to: null };

    const parts = timeline.split(/\s*(?:to|-)\s*/i);
    if (parts.length === 2) {
      return {
        from: parseDate(parts[0]),
        to: parseDate(parts[1])
      };
    }

    return { from: null, to: null };
  };

  const deliveryDates = parseDeliveryTimeline(ocrData['delivery timeline']);
  // console.log('ocrData', ocrData);
  return {
    commodityDetails: {
      item_name: ocrData['item'] || '',
      description: ocrData['description'] || '',
      hs_code: ocrData['hs code'] || '',
      quantity: parseNumber(ocrData['quantity']),
      unit: ocrData['unit'] || '',
      quality_grade: ocrData['quality grade'] || '',
      product_grade: ocrData['product grade'] || '',
      origin_country: ocrData['origin country'] || '',
      brand: ocrData['brand'] || '',
      packaging_requirements: ocrData['packaging requirements'] || '',
      shelf_life: ocrData['shelf life required'] || '',
      certification_required: ocrData['certification required'] || ''
    },
    pricingTerms: {
      pricing_terms: parseArray(ocrData['pricing terms']),
      preferred_currency: ocrData['preferred currency'] || '',
      payment_terms: ocrData['payment terms'] || '',
      initial_payment_percent: parseNumber(ocrData['initial payment']) || 50,
      final_payment_percent: parseNumber(ocrData['final payment']) || 50
    },
    deliveryRequirements: {
      delivery_location: ocrData['delivery location'] || '',
      port_of_loading: ocrData['port of loading'] || '',
      port_of_discharge: ocrData['port of discharge'] || '',
      delivery_from: deliveryDates.from,
      delivery_to: deliveryDates.to,
      shipping_method: ocrData['shipping method preferred'] || '',
      vessel_aircraft: ocrData['vessel / aircraft'] || '',
      order_frequency: ocrData['order frequency'] || ''
    },
    qualityCompliance: {
      documentation_required: parseArray(ocrData['documentation required']),
      quality_standards: parseArray(ocrData['quality standards'])
    }
  };
};

export const RequestQuoteUploadForm = () => {
  const { user } = userStore();
  const { business } = businessStore();
  const inputRef = useRef<HTMLInputElement | null>(null);

  const [showLoading, setShowLoading] = useState(false);
  const [modalState, setModalState] = useState<'loading' | 'done'>('loading');
  const [extractedData, setExtractedData] = useState<any>(null);

  const handleFilePick = () => inputRef.current?.click();

  const handleFileUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setModalState('loading');
    setShowLoading(true);

    try {
      const worker = await createWorker('eng');
      const ret = await worker.recognize(file);
      await worker.terminate();

      const commodityData = extractCommodityFields(ret.data.text);
      // console.log('Extracted OCR Data:', commodityData);

      const formData = mapOCRToFormData(commodityData);
      // console.log('Mapped Form Data:', formData);

      setExtractedData(formData);

      toast.success('Document scanned successfully');
      setModalState('done');
    } catch (error) {
      console.error('OCR Error:', error);
      toast.error('Failed to scan document');
      setShowLoading(false);
    }
  };

  return (
    <div className='flex h-screen w-full flex-col gap-0 lg:flex-row'>
      <div className='scrollbar-none flex w-full items-center justify-center overflow-y-auto p-4 lg:w-1/2 lg:border-r lg:border-gray-200'>
        <div className='flex w-full max-w-lg flex-col items-center gap-6 lg:gap-10'>
          <p className='text-center text-lg font-medium text-black sm:text-xl lg:text-3xl'>
            Upload your RFQ here
          </p>

          <Button
            className='flex w-full flex-col items-center justify-center rounded-[20px] border border-gray-200 bg-white p-8 hover:bg-white sm:w-[80%] sm:p-10 lg:h-[300px]'
            onClick={handleFilePick}
          >
            <UploadIcon />
            <p className='mt-3 text-center text-xs leading-tight text-grey-400 sm:text-sm'>
              Drag & drop your document
              <br />
              or click here to upload
            </p>
          </Button>

          <input
            ref={inputRef}
            type='file'
            accept='image/*,.pdf'
            className='hidden'
            onChange={handleFileUpload}
          />
        </div>
      </div>

      <div className='scrollbar-none min-h-[300px] w-full overflow-y-auto bg-gray-50 lg:min-h-0 lg:w-1/2'>
        <RequestQuotePDF
          formData={extractedData || {}}
          user={user}
          business={business}
          onDownload={() => toast.success('PDF downloaded successfully')}
        />
      </div>

      <LoadingModal
        open={showLoading}
        setOpen={setShowLoading}
        state={modalState}
        extractedData={extractedData}
      />
    </div>
  );
};
