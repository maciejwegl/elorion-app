// Payments data returned by the service.
export type PaymentsData = {
  payments: Payment[];
  locale: string;
  currency: string;
  timezone: string;
};

export type PaymentCounterparty = {
  name: string;
  accountNumber: string;
};

export type Payment = {
  id: string;
  status: string;
  title: string;
  type: "recurring-payment";
  sender: PaymentCounterparty;
  recipient: PaymentCounterparty;
  accountId: string;
  product: {
    id: string;
    name: string;
    type: string;
  };
  category: {
    id: string;
    name: string;
  };
  amount: number;
  currency: string;
  frequency: string;
  startDate: string;
  nextPaymentDate: string;
  endDate: string | null;
  lastExecution: string | null;
};
