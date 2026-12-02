export type PaymentStatus = "ACTIVE" | "INACTIVE";

export type PaymentSort = "nextPaymentDate" | "amount" | "title";

export type PaymentQuery = {
  search?: string | undefined;
  status?: PaymentStatus | "all" | undefined;
  sort?: PaymentSort | undefined;
};

export type PaymentRow = {
  id: string;
  status: string;
  title: string;
  type: string;
  senderName: string;
  senderAccountNumber: string;
  recipientName: string;
  recipientAccountNumber: string;
  accountId: string;
  productId: string | null;
  productName: string | null;
  productType: string | null;
  categoryId: string | null;
  categoryName: string | null;
  amount: number;
  currency: string;
  frequency: string;
  startDate: string;
  nextPaymentDate: string;
  endDate: string | null;
  lastExecution: string | null;
  createdAt: Date;
};

export type PaymentCounterparty = {
  name: string;
  accountNumber: string;
};

export type PaymentProduct = {
  id: string;
  name: string;
  type: string;
};

export type PaymentCategory = {
  id: string;
  name: string;
};

export type Payment = {
  id: string;
  status: string;
  title: string;
  type: "recurring-payment";
  sender: PaymentCounterparty;
  recipient: PaymentCounterparty;
  accountId: string;
  product: PaymentProduct | null;
  category: PaymentCategory | null;
  amount: number;
  currency: string;
  frequency: string;
  startDate: string;
  nextPaymentDate: string;
  endDate: string | null;
  lastExecution: string | null;
};
