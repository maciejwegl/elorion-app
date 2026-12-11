import type {
  ConfirmTransferResponse,
  PrepareTransferResponse,
  TransferDraft,
  VerifyTransferOtpResponse,
} from "../types/transfer-types";
import { apiRequest } from "./apiRequest";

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
): Promise<ConfirmTransferResponse> {
  return apiRequest<ConfirmTransferResponse>(
    `/api/transfers/${encodeURIComponent(transferId)}/confirm`,
    { method: "POST" },
  );
}

export async function verifyTransferOtp(
  transferId: string,
  code: string,
): Promise<VerifyTransferOtpResponse> {
  return apiRequest<VerifyTransferOtpResponse>(
    `/api/transfers/${encodeURIComponent(transferId)}/verify-otp`,
    { method: "POST", body: { code } },
  );
}
