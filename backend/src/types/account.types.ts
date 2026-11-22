export type AccountStatus = "ACTIVE" | "INACTIVE" | "BLOCKED" | "CLOSED";

export type Account = {
  id: string;
  name: string;
  productType: string;
  identification: {
    type: string;
    value: string;
  };
  currency: string;
  balance: number;
  interestRate: number;
  status: AccountStatus;
  isPrimary: boolean;
};
