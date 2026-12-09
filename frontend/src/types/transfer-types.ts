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
  identification?: { value?: string } | null;
};

export type TransferErrors = Partial<
  Record<keyof TransferValidationValues, string>
>;

export type TransferConfirmationStatus =
  | "pending"
  | "otp_required"
  | "completed"
  | "failed";

export type TransferConfirmationResponse = {
  status: TransferConfirmationStatus;
  transferId: string;
  // Pozostałe dane zwracane przez backend
};

export type TransferType = "internal" | "external";

export interface TransferDraft {
  type: TransferType;
  fromAccountId: string | null;
  toAccountId: string | null;

  recipient: {
    name: string;
    iban: string;
  };

  title: string;
  amount: string;
  date: string;
}

export interface TransferState {
  draft: TransferDraft;
}
