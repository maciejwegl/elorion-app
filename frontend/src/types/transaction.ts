// Transactions data
export type TransactionsData = {
  transactions: Transaction[];
  locale: string;
  currency: string;
  timezone: string;
  fetchedAt: string;
};

// Sender and Recipient in transaction data
export type Counterparty = {
  name: string;
  accountNumber: string;
};

// Transaction data types

export type Transaction = {
  id: string;
  sender: Counterparty;
  recipient: Counterparty;
  title: string;
  type: string;
  accountId: string;
  accountName: string;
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
  date: string;
};
