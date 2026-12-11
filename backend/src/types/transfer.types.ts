import { CurrencyQuote } from "./currency.types";

export type BankAccountRow = {
  iban: string;
  holder_name: string;
  close_match_test_name: string | null;
  status: "ACTIVE" | "INACTIVE";
};

export type RecipientVerificationStatus = "MATCH" | "CLOSE_MATCH" | "REJECTED";

export type TransferType = "internal" | "external";

export type PendingOperationType = "EXTERNAL_TRANSFER" | "INTERNAL_TRANSFER";

export type PendingOperationStatus =
  | "PENDING_AUTHORIZATION"
  | "SCHEDULED"
  | "COMPLETED"
  | "REJECTED"
  | "EXPIRED";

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

export interface PreparedTransfer {
  type: TransferType;
  sender: {
    name: string;
    accountNumber: string;
  };
  recipient: {
    name: string;
    accountNumber: string;
  };
  amount: string;
  currency: string;
  title: string;
  date: string;
  conversion: CurrencyQuote | null;
}

export interface TransferResponse {
  transferId: string;
  status: "PENDING";
  preparedTransfer: PreparedTransfer;
}

export interface TransferConfirmationResponse {
  transferId: string;
  challengeId: string | null;
  status: "PENDING" | "SCHEDULED" | "COMPLETED";
  requiresOtp: boolean;
}

export interface TransferOtpRequest {
  code: string;
}

export interface TransferOtpResponse {
  transferId: string;
  status: string;
}

export interface PendingOperationRow {
  id: string;
  user_id: string;
  type: PendingOperationType;
  payload: PreparedTransfer;
  payload_hash: string;
  status: PendingOperationStatus;
  expires_at: Date;
  completed_at: Date | null;
  created_at: Date;
}

export interface FinalizeAccountRow {
  id: string;
  name: string;
  identification_value: string;
  currency: string;
  balance: string;
  status: string;
}

export type TransferAccountRow = {
  id: string;
  name: string;
  identification_value: string;
  currency: string;
  balance: string;
  status: string;
};

export type DueScheduledTransfer = {
  id: string;
  user_id: string;
};
