export type FundAccountDataType = {
  currency: {
    code: string;
    name: string;
    icon: React.FC<React.SVGProps<SVGElement>>;
  };
  account?: {
    balance: number;
    name: string;
    bank: string;
    number: string;
  };
};
