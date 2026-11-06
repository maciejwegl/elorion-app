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
  number: string;
  lastFourDigits: string;
  expiryDate: string;
  status: string;
  creditLimit?: number;
  availableCredit?: number;
};

// Loan offer
export type LoanOffer = {
  minAmount: number;
  maxAmount: number;
  minInstallments: number;
  maxInstallments: number;
  fixedInterestRate: number;
  variableInterestRate: number;
  variableInterestMargin: number;
  currency: string;
  referenceRateIndicator: string;
  rateRevisionMonths: number;
  commission: {
    fixed: { type: string; value: number };
    variable: { type: string; value: number };
  };
  apr: number;
  status: string;
  validUntil: string;
  lastCalculatedAt: string;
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

export type ProductsData = {
  accounts: Account[];
  cards: Card[];
  loans: Loans;
  locale: string;
  currency: string;
  timezone: string;
};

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
