// Loan offer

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
  name: string | null;
  source: string | null;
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
