import { createHash } from "node:crypto";
import {
  findBankAccountByIban,
  insertPendingOperation,
} from "../repositories/transfers.repository";
import {
  PendingOperationType,
  TransferRequest,
  TransferResponse,
} from "../types/transfer.types";
import { Account } from "../types/account.types";
import { HttpError } from "../middleware/error.middleware";
import { getAccountsByUserId } from "./accounts.service";
import { getToday, isValidDate } from "../utils/dateUtils";
import { validateIBAN } from "../utils/validateIban";

export type RecipientVerificationStatus = "MATCH" | "CLOSE_MATCH" | "REJECTED";

export type RecipientVerificationResult = {
  status: RecipientVerificationStatus;
};

const PENDING_OPERATION_TTL_MINUTES = 10;

// Holder name normalization

function normalizeHolderName(name: string): string {
  return name.trim().replace(/\s+/g, " ").toLocaleLowerCase("pl-PL");
}

// IBAN normalization

function normalizeIban(iban: string): string {
  return iban.replace(/\s+/g, "").toUpperCase();
}

// Create transfer payload hash

function createTransferPayloadHash(transfer: TransferRequest): string {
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

    const recipientIban = transfer.recipient.iban.trim();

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
    normalizeHolderName(account.close_match_test_name)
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
  // Validate request data
  const normalizedTransfer = validateTransferData(transfer);

  // Get user's accounts
  const accounts = await getAccountsByUserId(userId);

  // Find and validate source account
  const sourceAccount = findOwnedAcount(
    accounts,
    normalizedTransfer.fromAccountId,
  );

  let targetAccount: Account | null = null;
  // Target account verification for internal transfer

  if (normalizedTransfer.type === "internal") {
    targetAccount = findOwnedAcount(accounts, normalizedTransfer.toAccountId);

    if (sourceAccount.id === targetAccount.id) {
      throw new HttpError(400, "Source and target accounts must be different.");
    }
  }

  // 6. Validate external recipient.
  if (normalizedTransfer.type === "external") {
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

  // Create payload hash

  const payloadHash = createTransferPayloadHash(transfer);

  // Set pending operation expiration date

  const expiresAt = new Date(
    Date.now() + PENDING_OPERATION_TTL_MINUTES * 60 * 1000,
  );

  const operation = await insertPendingOperation(
    userId,
    operationType,
    normalizedTransfer,
    payloadHash,
    expiresAt,
  );

  return {
    transferId: operation.id,
    status: "PENDING",
  };
}
