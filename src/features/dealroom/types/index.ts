export type RequestsTableType = {
  id: string;
  created_by: string;
  business_id: string;
  description: string;
  quantity: number;
  categories?: string[] | string;
  measurement: string;
  shipping_terms: string;
  payment_terms: string;
  expiry_date: string;
  keywords: string[];
  status: 'open' | 'closed' | 'negotiating' | 'expired';
  responses?: number;
  created_at: string;
  updated_at: string;
  deleted_at: string;
};
export interface BusinessDetails {
  id: string;
  name: string;
}

export interface UserDetails {
  id: string;
  email: string;
  contact_type: string;
  contact: string;
}
export interface RFQ {
  id: string;
  created_by: string;
  business_id: string;
  item_name: string;
  description: string;
  hs_code: string;
  quantity: number;
  unit: string;
  quality_grade: string;
  product_grade: string;
  origin_country: string;
  brand: string;
  packaging_requirements: string;
  shelf_life: string;
  certification_required: string;
  pricing_terms: string[];
  preferred_currency: string;
  payment_terms: string;
  initial_payment_percent: number;
  final_payment_percent: number;
  delivery_location: string;
  port_of_loading: string;
  port_of_discharge: string;
  delivery_from: string;
  delivery_to: string;
  shipping_method: string;
  vessel_aircraft: string;
  order_frequency: string;
  documentation_required: string[];
  quality_standards: string[];
  status: 'open' | 'pending' | 'processing' | 'approved' | 'closed';
  created_at: string;
  updated_at: string;
  deleted_at: string;
  business_details: BusinessDetails;
  user_details: UserDetails;
}
export type RequestResponse = {
  id: string;
  created_by: string;
  seller_id: string;
  rfq_id: string;
  seller_name: string;
  quoted_price: number;
  quantity: number;
  measurement: string;
  delivery_date: string;
  shipping_terms: string;
  payment_terms: string;
  origin_country: string;
  origin_state: string;
  status: string;
  created_at: string;
  updated_at: string;
};

export type DealroomDocument = {
  id: string;
  url: string;
  name: string;
  created_by: string;
  rfq_id: string;
  created_at: string;
  updated_at: string;
};

export type TasksTableType = {
  id: string;
  created_by: string;
  created_by_first_name: string;
  created_by_middle_name: string;
  created_by_last_name: string;
  owner_type: string;
  owner_id: string;
  title: string;
  requested_document: string;
  status: string;
  created_at: string;
  updated_at: string;
};

export type CreateTaskModulePayload = {
  created_by: string;
  owner_type: string;
  owner_id: string;
  title: string;
  requested_document: string;
  status: string;
};
