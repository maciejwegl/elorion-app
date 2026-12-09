export type BankAccountRow = {
  iban: string;
  holder_name: string;
  close_match_test_name: string | null;
  status: "ACTIVE" | "INACTIVE";
};

export type RecipientVerificationStatus = "MATCH" | "CLOSE_MATCH" | "REJECTED";

export type TransferType = "internal" | "external";

export type PendingOperationType = "EXTERNAL_TRANSFER" | "INTERNAL_TRANSFER";

export interface TransferRecipient {
  name: string;
  iban: string;
}

export interface TransferRequest {
  type: TransferType;
  fromAccountId: string | null;
  toAccountId: string | null;
  recipient: TransferRecipient;
  title: string;
  amount: string;
  date: string;
}

export interface TransferResponse {
  transferId: string;
  status: "PENDING";
}

export interface TransferConfirmationResponse {
  transferId: string;
  status: "PENDING";
  requiresOtp: boolean;
}

export interface TransferOtpRequest {
  code: string;
}

export interface TransferOtpResponse {
  transferId: string;
  status: string;
}
