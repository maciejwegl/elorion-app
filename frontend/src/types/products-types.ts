// Account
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
  identification?: AccountIdentification | null;
  currency: string;
  balance: number;
  interestRate?: number;
  status: string;
  isPrimary: boolean;
};

//  Card
export type Card = {
  id: string;
  name: string;
  productType: string;
  designId: string;
  network: string;
  linkedAccountId: string;
  maskedNumber: string;
  lastFourDigits: string;
  expiryDate: string;
  status: string;
  creditLimit: number | null;
  availableCredit: number | null;
};

export type LoanComission = {
  fixed: { type: string; value: number };
  variable: { type: string; value: number };
};

// Loan offer
export type LoanOffer = {
  id: string;
  name: string;
  minAmount: number;
  maxAmount: number;
  minInstallments: number;
  maxInstallments: number;
  fixedInterestRate: number;
  variableInterestRate: number;
  variableInterestMargin: number;
  fixedInterestMargin: number;
  currency: string;
  referenceRateIndicator: string | null;
  rateRevisionMonths: number;
  commission: LoanComission;
  apr: number | null;
  status: string;
  validUntil: string | null;
  lastCalculatedAt: string | null;
};

//Loan Installment
export type RepaymentInstallment = {
  installmentNumber: number;
  dueDate: string;
  days: number;
  payment: number;
  principalPayment: number;
  interestPayment: number;
  remainingPrincipal: number;
};

//  Loan reference rate
export type ReferenceRate = {
  indicator: string;
  value: number;
  updatedAt: string;
  name?: string;
  source?: string;
};

// Active loan
export type ActiveLoan = {
  id: string;
  name: string;
  productType: string;
  principal: number;
  currency: string;
  purpose: string;
  interestType: string;
  interestRate: number;
  referenceRate: ReferenceRate;
  referenceRateIndicator: string;
  variableInterestMargin: number;
  rateRevisionMonths: number;
  installments: number;
  monthlyPayment: number;
  repaymentDay: number;
  repaymentAccountId: string;
  repaymentSchedule?: RepaymentInstallment[];
  nextPaymentDate: string;
  status: string;
  createdAt: string;
};

export type Loans = {
  offer: LoanOffer;
  activeLoans: ActiveLoan[];
};

export interface ProductsData {
  accounts: Account[] | undefined;
  cards: Card[] | undefined;
  loans: ActiveLoan[] | undefined;
  locale: string;
  currency: string;
  timezone: string;
}

export type ProductItem = {
  id: string;
  productType: "account" | "card" | "loan"; // klasa CSS `${productType}-item`
  logo?: string | null;
  name: string;
  secondary: string;
  badge?: string;
  isPrimary?: boolean;
  detailLabel: string;
  detailValue: string;
};

type QueryStatus = { isLoading: boolean; isError: boolean };

export type ProductsStatus = Record<
  "accounts" | "cards" | "loans",
  QueryStatus
>;
