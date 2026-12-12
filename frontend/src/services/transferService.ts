import type {
  PrepareTransferResponse,
  RecipientVerificationResult,
  TransferConfirmationResponse,
  TransferDraft,
  VerifyTransferOtpResponse,
} from "../types/transfer-types";
import { apiRequest } from "./apiRequest";

export async function verifyTransferRecipient(
  iban: string,
  holderName: string,
): Promise<RecipientVerificationResult> {
  return apiRequest<RecipientVerificationResult>(
    "/api/transfers/verify-recipient",
    {
      method: "POST",
      body: { iban, holderName },
    },
  );
}

export async function prepareTransfer(
  draft: TransferDraft,
): Promise<PrepareTransferResponse> {
  return apiRequest<PrepareTransferResponse>("/api/transfers", {
    method: "POST",
    body: draft,
  });
}

export async function confirmTransfer(
  transferId: string,
): Promise<TransferConfirmationResponse> {
  return apiRequest<TransferConfirmationResponse>(
    `/api/transfers/${encodeURIComponent(transferId)}/confirm`,
    { method: "POST" },
  );
}

export async function verifyTransferOtp(
  challengeId: string,
  code: string,
): Promise<VerifyTransferOtpResponse> {
  return apiRequest<VerifyTransferOtpResponse>("/api/transfers/verify-otp", {
    method: "POST",
    body: { challengeId, code },
  });
}
