import { z } from 'zod';

export const requestQuoteFormSchema = () =>
  z.object({
    commodityDetails: z.object({
      item_name: z.string().optional().default(''),
      description: z.string().optional().default(''),
      hs_code: z.string().optional().default(''),
      quantity: z.number().optional(),
      unit: z.string().optional().default(''),
      quality_grade: z.string().optional().default(''),
      product_grade: z.string().optional().default(''),
      origin_country: z.string().optional().default(''),
      brand: z.string().optional().default(''),
      packaging_requirements: z.string().optional().default(''),
      shelf_life: z.string().optional().default(''),
      certification_required: z.string().optional().default('')
    }),
    pricingTerms: z.object({
      pricing_terms: z.array(z.string()).optional().default([]),
      preferred_currency: z.string().optional().default(''),
      payment_terms: z.string().optional().default(''),
      initial_payment_percent: z.number().min(0).max(100).optional(),
      final_payment_percent: z.number().min(0).max(100).optional()
    }),
    deliveryRequirements: z.object({
      delivery_location: z.string().optional().default(''),
      port_of_loading: z.string().optional().default(''),
      port_of_discharge: z.string().optional().default(''),
      delivery_from: z.string().nullable().optional().default(null),
      delivery_to: z.string().nullable().optional().default(null),
      shipping_method: z.string().optional().default(''),
      vessel_aircraft: z.string().optional().default(''),
      order_frequency: z.string().optional().default('')
    }),
    qualityCompliance: z.object({
      documentation_required: z.array(z.string()).optional().default([]),
      quality_standards: z.array(z.string()).optional().default([])
    })
  });

export type RequestQuoteFormValue = z.infer<
  ReturnType<typeof requestQuoteFormSchema>
>;
