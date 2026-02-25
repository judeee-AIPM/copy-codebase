import { TFunction } from '@/i18n/types';

export const measurementsList = (
  i18n: TFunction<'buy_dealroom.new_request'>
) => [
  {
    title: i18n('list_options.measurements.bags'),
    value: 'bags'
  },
  {
    title: i18n('list_options.measurements.boxes'),
    value: 'boxes'
  },
  {
    title: i18n('list_options.measurements.kilograms'),
    value: 'kilograms'
  },
  {
    title: i18n('list_options.measurements.tonnes'),
    value: 'tonnes'
  },
  {
    title: i18n('list_options.measurements.pieces'),
    value: 'pieces'
  }
];

export const shippingTermsList = (
  i18n: TFunction<'buy_dealroom.new_request'>
) => [
  {
    title: i18n('list_options.shipping_options.door_delivery'),
    value: 'door_delivery'
  },
  {
    title: i18n('list_options.shipping_options.duty_paid_delivery'),
    value: 'duty_paid_delivery'
  },
  {
    title: i18n('list_options.shipping_options.free_onboard'),
    value: 'free_onboard'
  },
  {
    title: i18n('list_options.shipping_options.free_alongside_delivery'),
    value: 'free_alongside_delivery'
  },
  {
    title: i18n('list_options.shipping_options.cost_insurance_freight'),
    value: 'cost_insurance_freight'
  }
];

export const paymentTermsList = (
  i18n: TFunction<'buy_dealroom.new_request'>
) => [
  {
    title: i18n('list_options.payment_options.part_payment'),
    value: 'part_payment'
  },
  {
    title: i18n('list_options.payment_options.escrow'),
    value: 'escrow'
  }
];
