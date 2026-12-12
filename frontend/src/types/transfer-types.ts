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

export type PreparedTransfer = {
  type: TransferType;
  sender: { name: string; accountNumber: string };
  recipient: { name: string; accountNumber: string };
  amount: string;
  currency: string;
  title: string;
  date: string;
  conversion: {
    fromCurrency: string;
    toCurrency: string;
    sourceAmount: string;
    targetAmount: string;
    exchangeRate: string;
    rateDate: string;
    source: string;
    isStale: boolean;
  } | null;
};

export type PrepareTransferResponse = {
  transferId: string;
  status: "PENDING";
  preparedTransfer: PreparedTransfer;
};

export interface TransferConfirmationResponse {
  transferId: string;
  challengeId: string | null;
  status: "PENDING" | "SCHEDULED" | "COMPLETED";
  requiresOtp: boolean;
}

export type VerifyTransferOtpResponse = {
  transferId: string;
  status: "SCHEDULED" | "COMPLETED";
};

export type RecipientVerificationStatus = "MATCH" | "CLOSE_MATCH" | "REJECTED";

export type RecipientVerificationResult = {
  status: RecipientVerificationStatus;
};
