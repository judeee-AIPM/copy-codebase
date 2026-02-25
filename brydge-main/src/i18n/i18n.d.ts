/* eslint-disable @typescript-eslint/no-empty-object-type */

type DasbhoardTranslations =
  typeof import('../../translations/en/dashboard.json');
type AuthTranslations = typeof import('../../translations/en/auth.json');
type OverviewTranslations =
  typeof import('../../translations/en/overview.json');
type CommonTranslations = typeof import('../../translations/en/common.json');
type PaymentsTranslations =
  typeof import('../../translations/en/payments.json');
type InvoicesTranslations =
  typeof import('../../translations/en/invoices.json');
type WalletsTranslations = typeof import('../../translations/en/wallets.json');
type TradeFinanceTranslations =
  typeof import('../../translations/en/trade-finance.json');
type SettingsTranslations =
  typeof import('../../translations/en/settings.json');
type CustomersTranslations =
  typeof import('../../translations/en/customers.json');
type VendorsTranslations = typeof import('../../translations/en/vendors.json');
type BuyDealroomTranslations =
  typeof import('../../translations/en/buy-dealroom.json');

type Translations = DasbhoardTranslations &
  AuthTranslations &
  OverviewTranslations &
  CommonTranslations &
  WalletsTranslations &
  PaymentsTranslations &
  InvoicesTranslations &
  TradeFinanceTranslations &
  SettingsTranslations &
  CustomersTranslations &
  VendorsTranslations &
  BuyDealroomTranslations;

declare interface IntlMessages extends Translations {}
