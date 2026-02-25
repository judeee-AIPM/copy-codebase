'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { useTransition, useState, useEffect } from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import { toast } from 'sonner';
import { mutate } from 'swr';

import { createBuyRequest } from '@/features/dealroom/api';
import {
  requestQuoteFormSchema,
  type RequestQuoteFormValue
} from '@/features/dealroom/schemas';
import { businessStore } from '@/store/business.store';
import { userStore } from '@/store/user.store';

import { CommodityDetailsStep } from './commoditydetails';
import { QualityComplianceStep } from './compliancedetails';
import { DeliveryRequirementsStep } from './deliverydetails';
import { PricingTermsStep } from './pricingterms';
import RequestQuotePDF from './rfq-pdf-form';
import { StepIndicator } from './stepindicator';

const STEPS = [
  'Commodity details',
  'Pricing terms',
  'Delivery Requirements',
  'Quality and Compliance'
];

export const RequestQuoteForm = () => {
  const router = useRouter();
  const { user } = userStore();
  const { business } = businessStore();
  const [, startTransition] = useTransition();
  const [isLoading, setIsLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);

  const methods = useForm<RequestQuoteFormValue>({
    resolver: zodResolver(requestQuoteFormSchema()),
    mode: 'onTouched',
    defaultValues: {
      commodityDetails: {
        item_name: '',
        description: '',
        hs_code: '',
        quantity: undefined as any,
        unit: '',
        quality_grade: '',
        product_grade: '',
        origin_country: '',
        brand: '',
        packaging_requirements: '',
        shelf_life: '',
        certification_required: ''
      },
      pricingTerms: {
        pricing_terms: [],
        preferred_currency: '',
        payment_terms: '',
        initial_payment_percent: undefined as any,
        final_payment_percent: undefined as any
      },
      deliveryRequirements: {
        delivery_location: '',
        port_of_loading: '',
        port_of_discharge: '',
        delivery_from: null,
        delivery_to: null,
        shipping_method: '',
        vessel_aircraft: '',
        order_frequency: ''
      },
      qualityCompliance: {
        documentation_required: [],
        quality_standards: []
      }
    }
  });

  useEffect(() => {
    const extractedData = sessionStorage.getItem('rfq_extracted_data');
    if (extractedData) {
      try {
        const parsedData = JSON.parse(extractedData);

        methods.reset(parsedData);

        sessionStorage.removeItem('rfq_extracted_data');

        toast.success('Loaded extracted data from document');
      } catch (error) {
        console.error('Failed to load extracted data:', error);
        toast.error('Failed to load extracted data');
      }
    }
  }, [methods]);

  async function onSubmit(data: RequestQuoteFormValue) {
    startTransition(async () => {
      try {
        setIsLoading(true);

        const payload = {
          created_by: user?.id,
          business_id: business?.id,
          item_name: data.commodityDetails.item_name,
          description: data.commodityDetails.description,
          hs_code: data.commodityDetails.hs_code || '',
          quantity: data.commodityDetails.quantity,
          unit: data.commodityDetails.unit,
          quality_grade: data.commodityDetails.quality_grade || '',
          product_grade: data.commodityDetails.product_grade || '',
          origin_country: data.commodityDetails.origin_country || '',
          brand: data.commodityDetails.brand || '',
          packaging_requirements:
            data.commodityDetails.packaging_requirements || '',
          shelf_life: data.commodityDetails.shelf_life || '',
          certification_required:
            data.commodityDetails.certification_required || '',
          pricing_terms: data.pricingTerms.pricing_terms,
          preferred_currency: data.pricingTerms.preferred_currency,
          payment_terms: data.pricingTerms.payment_terms,
          initial_payment_percent: data.pricingTerms.initial_payment_percent,
          final_payment_percent: data.pricingTerms.final_payment_percent,
          delivery_location: data.deliveryRequirements.delivery_location,
          port_of_loading: data.deliveryRequirements.port_of_loading || '',
          port_of_discharge: data.deliveryRequirements.port_of_discharge || '',
          delivery_from: data.deliveryRequirements.delivery_from,
          delivery_to: data.deliveryRequirements.delivery_to,
          shipping_method: data.deliveryRequirements.shipping_method,
          vessel_aircraft: data.deliveryRequirements.vessel_aircraft || '',
          order_frequency: data.deliveryRequirements.order_frequency,
          documentation_required: data.qualityCompliance.documentation_required,
          quality_standards: data.qualityCompliance.quality_standards,
          status: 'open'
        };

        const res = await createBuyRequest(payload as any);

        if (business?.id) {
          mutate(`/request-for-quotes/business/${business.id}`);
        }
        mutate('/request-for-quotes');

        toast.success(res.message);
        router.back();
      } catch (error: any) {
        console.error('Submit error:', error);
        toast.error(error?.message || 'Failed to create request');
      } finally {
        setIsLoading(false);
      }
    });
  }

  const handleNext = async () => {
    if (currentStep < STEPS.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      const isValid = await methods.trigger();
      if (isValid) {
        methods.handleSubmit(onSubmit)();
      } else {
        toast.error('Please fill in all required fields');
      }
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    } else {
      router.back();
    }
  };

  const formData = methods.watch();

  return (
    <div className='flex w-full flex-col gap-0 lg:h-screen lg:flex-row lg:gap-6'>
      <div className='scrollbar-none w-full overflow-y-auto lg:w-1/2 lg:border-r lg:border-gray-200'>
        <div className='flex-1 p-4 sm:p-6 lg:p-12 lg:pt-20'>
          <FormProvider {...methods}>
            <form
              onSubmit={methods.handleSubmit(onSubmit)}
              className='w-full space-y-8'
            >
              <StepIndicator
                steps={STEPS}
                currentStep={currentStep}
                outlinedCompleted
              />

              {currentStep === 0 && (
                <CommodityDetailsStep
                  onNext={handleNext}
                  onBack={handleBack}
                  previousStepLabel={undefined}
                />
              )}

              {currentStep === 1 && (
                <PricingTermsStep
                  onNext={handleNext}
                  onBack={handleBack}
                  previousStepLabel={STEPS[0]}
                />
              )}

              {currentStep === 2 && (
                <DeliveryRequirementsStep
                  onNext={handleNext}
                  onBack={handleBack}
                  previousStepLabel={STEPS[1]}
                />
              )}

              {currentStep === 3 && (
                <QualityComplianceStep
                  onBack={handleBack}
                  onSubmit={handleNext}
                  isSubmitting={isLoading}
                  previousStepLabel={STEPS[2]}
                />
              )}
            </form>
          </FormProvider>
        </div>
      </div>

      <div className='scrollbar-none min-h-[300px] w-full overflow-y-auto bg-gray-50 lg:min-h-0 lg:w-1/2'>
        <RequestQuotePDF
          formData={formData}
          user={user}
          business={business}
          onDownload={() => toast.success('PDF downloaded successfully')}
        />
      </div>
    </div>
  );
};
