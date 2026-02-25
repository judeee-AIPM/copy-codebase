import React from 'react';

import { DOWNLOADiCON, RFQCheck } from '@/assets/svgs';
import { Button } from '@/components/ui/button';

import { RFQForm } from './rfq-form';

interface FormData {
  commodityDetails?: {
    item_name?: string;
    description?: string;
    hs_code?: string;
    quantity?: number;
    unit?: string;
    quality_grade?: string;
    product_grade?: string;
    origin_country?: string;
    brand?: string;
    packaging_requirements?: string;
    shelf_life?: string;
    certification_required?: string;
  };
  pricingTerms?: {
    pricing_terms?: string[];
    preferred_currency?: string;
    payment_terms?: string;
    initial_payment_percent?: number;
    final_payment_percent?: number;
  };
  deliveryRequirements?: {
    delivery_location?: string;
    port_of_loading?: string;
    port_of_discharge?: string;
    delivery_from?: Date | string | null;
    delivery_to?: Date | string | null;
    shipping_method?: string;
    vessel_aircraft?: string;
    order_frequency?: string;
  };
  qualityCompliance?: {
    documentation_required?: string[];
    quality_standards?: string[];
  };
}

interface RequestQuotePDFProps {
  formData: FormData;
  onDownload?: () => void;
  user?: any;
  business?: any;
}

const convertFormDataToRFQ = (formData: FormData) => {
  return {
    item_name: formData?.commodityDetails?.item_name || '',
    description: formData?.commodityDetails?.description || '',
    hs_code: formData?.commodityDetails?.hs_code || '',
    quantity: formData?.commodityDetails?.quantity || 0,
    unit: formData?.commodityDetails?.unit || '',
    quality_grade: formData?.commodityDetails?.quality_grade || '',
    product_grade: formData?.commodityDetails?.product_grade || '',
    origin_country: formData?.commodityDetails?.origin_country || '',
    brand: formData?.commodityDetails?.brand || '',
    packaging_requirements:
      formData?.commodityDetails?.packaging_requirements || '',
    shelf_life: formData?.commodityDetails?.shelf_life || '',
    certification_required:
      formData?.commodityDetails?.certification_required || '',
    pricing_terms: formData?.pricingTerms?.pricing_terms || [],
    preferred_currency: formData?.pricingTerms?.preferred_currency || '',
    payment_terms: formData?.pricingTerms?.payment_terms || '',
    delivery_location: formData?.deliveryRequirements?.delivery_location || '',
    port_of_loading: formData?.deliveryRequirements?.port_of_loading || '',
    port_of_discharge: formData?.deliveryRequirements?.port_of_discharge || '',
    delivery_from: formData?.deliveryRequirements?.delivery_from || '',
    delivery_to: formData?.deliveryRequirements?.delivery_to || '',
    shipping_method: formData?.deliveryRequirements?.shipping_method || '',
    vessel_aircraft: formData?.deliveryRequirements?.vessel_aircraft || '',
    order_frequency: formData?.deliveryRequirements?.order_frequency || '',
    documentation_required:
      formData?.qualityCompliance?.documentation_required || [],
    quality_standards: formData?.qualityCompliance?.quality_standards || []
  };
};

const RequestQuotePDF: React.FC<RequestQuotePDFProps> = ({
  formData,
  onDownload
}) => {
  const rfqData = convertFormDataToRFQ(formData);

  const handleDownload = async () => {
    try {
      const html2canvas = (await import('html2canvas')).default;
      const jsPDF = (await import('jspdf')).default;

      const element = document.getElementById('rfq-preview');
      if (!element) return;

      const canvas = await html2canvas(element, { scale: 2, useCORS: true });
      const imgData = canvas.toDataURL('image/png');

      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const imgWidth = pdfWidth;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
      pdf.save(`request_quote_${Date.now()}.pdf`);

      if (onDownload) onDownload();
    } catch (err) {
      console.error('Error generating PDF:', err);
    }
  };

  return (
    <div className='min-h-screen bg-gray-50 p-4 lg:p-8'>
      <div className='mx-auto max-w-5xl'>
        <div className='mb-4 flex items-center justify-between'>
          <RFQCheck />

          <Button
            onClick={handleDownload}
            className='flex items-center gap-2 bg-white'
            variant='outline'
          >
            <DOWNLOADiCON />
            Download RFQ
          </Button>
        </div>

        <div id='rfq-preview'>
          <RFQForm rfq={rfqData as any} />
        </div>
      </div>
    </div>
  );
};

export default RequestQuotePDF;
