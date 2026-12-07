export type TransferValidationValues = {
  fromAccountId: string | null;
  toAccountId: string | null;
  recipientName: string;
  recipientIban: string;
  title: string;
  amount: string;
  date: string;
};

export type TransferAccount = {
  id: string;
  balance: number;
  status: string;
};

export type TransferErrors = Partial<
  Record<keyof TransferValidationValues, string>
>;
