export type AccountIdentification = {
  type?: string;
  value?: string;
  sortCode?: string;
  accountNumber?: string;
};

export type Account = {
  id: string;
  name: string;
  productType: string;
  balance: number;
  identification?: AccountIdentification | null;
};
