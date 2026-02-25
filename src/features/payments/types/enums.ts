export enum VendorTypes {
  individual = 'individual',
  business = 'business'
}

export enum PaymentMethods {
  bank = 'bank',
  mobile_money = 'mobile_money'
}

export enum PaymentTypes {
  cross_border = 'cross-border',
  local_payment = 'local'
}

export enum BankAccountTypes {
  individual = 'individual',
  corporate = 'corporate'
}

export enum ApprovalStatus {
  underReview = 'Under Review',
  failed = 'Failed',
  success = 'Successful',
  pending = 'Pending',
  approved = 'Approved',
  processing = 'Processing'
}

export enum TransactionType {
  pay_in = 0,
  pay_out = 1
}
