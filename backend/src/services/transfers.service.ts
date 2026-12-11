import { createHash } from "node:crypto";
import {
  finalizeTransfer,
  findBankAccountByIban,
  findPendingOperationById,
  insertPendingOperation,
  markExpiredPendingOperation,
  schedulePendingOperation,
} from "../repositories/transfers.repository";
import {
  PendingOperationType,
  PreparedTransfer,
  TransferConfirmationResponse,
  TransferRequest,
  TransferResponse,
} from "../types/transfer.types";
import { Account } from "../types/account.types";
import { HttpError } from "../middleware/error.middleware";
import { getAccountsByUserId } from "./accounts.service";
import { getToday, isValidDate } from "../utils/dateUtils";
import { validateIBAN } from "../utils/validateIban";
import {
  createOtpChallenge,
  verifyOtpChallenge,
  VerifyOtpResult,
} from "./otp.service";
import { sendOtpSms } from "./sms.service";
import { pool } from "../config/database";
import { CurrencyQuote } from "../types/currency.types";
import { createCurrencyQuote } from "./currency.service";
import { getUserMeService } from "./user.service";
import { findOtpChallengeById } from "../repositories/otp.repository";

export type RecipientVerificationStatus = "MATCH" | "CLOSE_MATCH" | "REJECTED";

export type RecipientVerificationResult = {
  status: RecipientVerificationStatus;
};

const PENDING_OPERATION_TTL_MINUTES = 10;
const OTP_DURATION_MS = 5 * 60 * 1000;

// Holder name normalization

function normalizeHolderName(name: string): string {
  return name.trim().replace(/\s+/g, " ").toLocaleLowerCase("pl-PL");
}

// IBAN normalization

function normalizeIban(iban: string): string {
  return iban.replace(/\s+/g, "").toUpperCase();
}

// Create transfer payload hash

function createTransferPayloadHash(transfer: PreparedTransfer): string {
  const payload = JSON.stringify(transfer);

  return createHash("sha256").update(payload).digest("hex");
}

// Find sender account

function findOwnedAcount(
  accounts: Account[],
  accountId: string | null,
): Account {
  if (!accountId) {
    throw new HttpError(400, "Account is required.");
  }

  const account = accounts.find((acc) => acc.id === accountId);

  if (!account) {
    throw new HttpError(400, "Account not found.");
  }

  if (account.status !== "ACTIVE") {
    throw new HttpError(400, "Account is not active");
  }
  return account;
}

// Transfer data validation

function validateTransferData(transfer: TransferRequest): TransferRequest {
  if (transfer.type !== "internal" && transfer.type !== "external") {
    throw new HttpError(400, "Invalid transfer type.");
  }

  if (
    typeof transfer.fromAccountId !== "string" ||
    !transfer.fromAccountId.trim()
  ) {
    throw new HttpError(400, "Source account is required.");
  }

  if (typeof transfer.title !== "string") {
    throw new HttpError(400, "Invalid transfer title.");
  }

  const title = transfer.title.trim();

  if (title.length < 2 || title.length > 140) {
    throw new HttpError(400, "Invalid transfer title.");
  }

  if (typeof transfer.amount !== "string") {
    throw new HttpError(400, "Invalid transfer amount.");
  }

  const amountInput = transfer.amount.trim();

  if (!/^\d+([.,]\d{1,2})?$/.test(amountInput)) {
    throw new HttpError(400, "Invalid transfer amount.");
  }

  const amount = Number(amountInput.replace(",", "."));

  if (!Number.isFinite(amount) || amount <= 0) {
    throw new HttpError(400, "Transfer amount must be greater than zero.");
  }

  if (typeof transfer.date !== "string") {
    throw new HttpError(400, "Invalid transfer date.");
  }

  const date = transfer.date.trim();

  if (!isValidDate(date)) {
    throw new HttpError(400, "Invalid transfer date.");
  }
  if (date < getToday()) {
    throw new HttpError(400, "Transfer date cannot be in the past.");
  }

  let recipient = {
    name: "",
    iban: "",
  };

  if (transfer.type === "external") {
    if (
      typeof transfer.recipient?.name !== "string" ||
      typeof transfer.recipient?.iban !== "string"
    ) {
      throw new HttpError(400, "Recipient details are required.");
    }

    const recipientName = transfer.recipient.name.trim();

    if (
      recipientName.length < 2 ||
      recipientName.length > 100 ||
      !/\p{L}/u.test(recipientName)
    ) {
      throw new HttpError(400, "Invalid recipient name.");
    }

    const recipientIban = normalizeIban(transfer.recipient.iban);

    if (!recipientIban) {
      throw new HttpError(400, "Recipient IBAN is required.");
    }

    const ibanError = validateIBAN(recipientIban);

    if (ibanError) {
      throw new HttpError(400, ibanError);
    }

    recipient = {
      name: recipientName,
      iban: recipientIban,
    };
  }

  return {
    ...transfer,
    fromAccountId: transfer.fromAccountId.trim(),
    toAccountId: transfer.type === "internal" ? transfer.toAccountId : null,
    recipient,
    title,
    amount: amount.toFixed(2),
    date,
  };
}

// Verify recipient account in external database - external transfer

export async function verifyTransferRecipient(
  iban: string,
  holderName: string,
): Promise<RecipientVerificationResult> {
  const account = await findBankAccountByIban(iban);

  if (!account || account.status !== "ACTIVE") {
    return { status: "REJECTED" };
  }

  const normalizedInputName = normalizeHolderName(holderName);

  if (normalizedInputName === normalizeHolderName(account.holder_name)) {
    return { status: "MATCH" };
  }

  if (
    account.close_match_test_name !== null &&
    normalizedInputName === normalizeHolderName(account.close_match_test_name)
  ) {
    return { status: "CLOSE_MATCH" };
  }

  return { status: "REJECTED" };
}

// Prepare transfer function - 1st transfer request.

export async function prepareTransfer(
  userId: string,
  transfer: TransferRequest,
): Promise<TransferResponse> {
  const normalizedTransfer = validateTransferData(transfer);
  const accounts = await getAccountsByUserId(userId);
  const sourceAccount = findOwnedAcount(
    accounts,
    normalizedTransfer.fromAccountId,
  );

  let sender: PreparedTransfer["sender"];
  let recipient: PreparedTransfer["recipient"];
  let targetAccount: Account | null = null;

  if (normalizedTransfer.type === "internal") {
    targetAccount = findOwnedAcount(accounts, normalizedTransfer.toAccountId);

    if (sourceAccount.id === targetAccount.id) {
      throw new HttpError(400, "Source and target accounts must be different.");
    }

    sender = {
      name: sourceAccount.name,
      accountNumber: sourceAccount.identification.value,
    };

    recipient = {
      name: targetAccount.name,
      accountNumber: targetAccount.identification.value,
    };
  } else {
    const sourceIban = normalizeIban(sourceAccount.identification.value);

    if (
      sourceAccount.identification.type.toUpperCase() === "IBAN" &&
      sourceIban === normalizedTransfer.recipient.iban
    ) {
      throw new HttpError(
        400,
        "Recipient account cannot be the source account.",
      );
    }

    const verification = await verifyTransferRecipient(
      normalizedTransfer.recipient.iban,
      normalizedTransfer.recipient.name,
    );

    if (verification.status === "REJECTED") {
      throw new HttpError(400, "Recipient details could not be verified.");
    }

    const user = await getUserMeService(userId);

    sender = {
      name: `${user.firstName} ${user.lastName}`,
      accountNumber: sourceAccount.identification.value,
    };

    recipient = {
      name: normalizedTransfer.recipient.name,
      accountNumber: normalizedTransfer.recipient.iban,
    };
  }

  // Balance verification

  const amount = Number(normalizedTransfer.amount);

  const amountInMinorUnits = Math.round(amount * 100);
  const balanceInMinorUnits = Math.round(sourceAccount.balance * 100);

  if (amountInMinorUnits > balanceInMinorUnits) {
    throw new HttpError(400, "Insufficient funds.");
  }

  // Check pending operation type.

  const operationType: PendingOperationType =
    normalizedTransfer.type === "external"
      ? "EXTERNAL_TRANSFER"
      : "INTERNAL_TRANSFER";

  // Prepare currency conversion if internal transfer
  let conversion: CurrencyQuote | null = null;

  if (targetAccount && sourceAccount.currency !== targetAccount.currency) {
    conversion = await createCurrencyQuote({
      from: sourceAccount.currency,
      to: targetAccount.currency,
      amount: normalizedTransfer.amount,
    });
  }

  // Prepare confirmation data

  const preparedTransfer: PreparedTransfer = {
    type: normalizedTransfer.type,
    sender,
    recipient,
    amount: normalizedTransfer.amount,
    currency: sourceAccount.currency,
    title: normalizedTransfer.title,
    date: normalizedTransfer.date,
    conversion,
  };

  // Create payload hash

  const payloadHash = createTransferPayloadHash(preparedTransfer);

  // Set pending operation expiration date

  const expiresAt = new Date(
    Date.now() + PENDING_OPERATION_TTL_MINUTES * 60 * 1000,
  );

  // Save pending operation in database

  const operation = await insertPendingOperation(
    userId,
    operationType,
    preparedTransfer,
    payloadHash,
    expiresAt,
  );

  return {
    transferId: operation.id,
    status: "PENDING",
    preparedTransfer,
  };
}

export async function verifyTransferOtp(
  userId: string,
  challengeId: string,
  code: string,
): Promise<VerifyOtpResult | TransferConfirmationResponse> {
  const otpResult = await verifyOtpChallenge(challengeId, code, {
    purpose: "EXTERNAL_TRANSFER",
    userId,
  });

  if (otpResult.status !== "VERIFIED") {
    return otpResult;
  }

  const transferId = otpResult.pendingOperationId;

  if (!transferId) {
    throw new HttpError(409, "OTP challenge is not associated with a transfer");
  }

  const operation = await findPendingOperationById(transferId, userId);

  if (!operation || operation.type !== "EXTERNAL_TRANSFER") {
    throw new HttpError(409, "Transfer operation is not available");
  }

  return processAuthorizedTransfer(transferId, userId, operation.payload);
}

// CONFIRM TRANSFER

export async function confirmTransfer(
  transferId: string,
  userId: string,
): Promise<TransferConfirmationResponse> {
  const operation = await findPendingOperationById(transferId, userId);

  if (!operation) {
    throw new HttpError(404, "Transfer not found.");
  }

  if (operation.status !== "PENDING_AUTHORIZATION") {
    throw new HttpError(409, "Transfer cannot be confirmed.");
  }

  if (operation.expires_at.getTime() <= Date.now()) {
    await markExpiredPendingOperation(transferId, userId);

    throw new HttpError(410, "Transfer authorization has expired.");
  }

  // External transfers require OTP authorization.
  if (operation.type === "EXTERNAL_TRANSFER") {
    const contactResult = await pool.query<{ phone: string }>(
      `
        SELECT phone
        FROM user_contact
        WHERE user_id = $1
          AND phone_verified_at IS NOT NULL
        LIMIT 1
      `,
      [userId],
    );

    const phone = contactResult.rows[0]?.phone;

    if (!phone) {
      throw new HttpError(403, "No verified phone number is available.");
    }

    const challenge = await createOtpChallenge({
      purpose: "EXTERNAL_TRANSFER",
      userId,
      pendingOperationId: transferId,
      phone,
      expiresAt: new Date(Date.now() + OTP_DURATION_MS),
    });

    await sendOtpSms(phone, challenge.code);

    return {
      transferId,
      status: "PENDING",
      challengeId: challenge.challengeId,
      requiresOtp: true,
    };
  }

  // Internal transfers do not require OTP authorization.

  return processAuthorizedTransfer(transferId, userId, operation.payload);
}

// Internal transfers do not require OTP authorization.

export async function processAuthorizedTransfer(
  transferId: string,
  userId: string,
  transfer: PreparedTransfer,
): Promise<TransferConfirmationResponse> {
  const today = getToday();

  // Schedule transfers with a future execution date.
  if (transfer.date > today) {
    const scheduled = await schedulePendingOperation(
      transferId,
      userId,
      transfer.date,
    );

    if (!scheduled) {
      throw new HttpError(409, "Transfer could not be scheduled.");
    }

    return {
      transferId,
      challengeId: null,
      status: "SCHEDULED",
      requiresOtp: false,
    };
  }

  return finalizeTransfer(transferId, userId);
}
