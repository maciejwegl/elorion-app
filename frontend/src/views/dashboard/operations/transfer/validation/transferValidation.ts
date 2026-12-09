import type { TransferDraft } from "../../../../../features/operations/transfer/transferSlice";
import type {
  TransferAccount,
  TransferErrors,
  TransferValidationValues,
} from "../../../../../types/transfer-types";
import { validateIBAN } from "../../../../../utils/validateIban";

// HELPERS

function normalizeIban(value: string): string {
  return value.replace(/\s/g, "").toUpperCase();
}

function validateAmount(value: string): string {
  const amountValue = value.trim();

  if (!amountValue) {
    return "no_amount";
  }

  if (!/^\d+([.,]\d{1,2})?$/.test(amountValue)) {
    return "incorrect_amount";
  }

  const amount = Number(amountValue.replace(",", "."));

  if (!Number.isFinite(amount)) {
    return "incorrect_amount";
  }

  if (amount <= 0) {
    return "no_positive_amount";
  }

  return "";
}

function validateDate(value: string): string {
  if (!value) {
    return "no_date";
  }

  // Expected format: YYYY-MM-DD.
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return "invalid_date";
  }

  const utcDate = new Date(`${value}T00:00:00Z`);

  if (
    Number.isNaN(utcDate.getTime()) ||
    utcDate.toISOString().slice(0, 10) !== value
  ) {
    return "invalid_date";
  }

  const date = new Date(`${value}T00:00:00`);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (date < today) {
    return "date_in_past";
  }

  return "";
}

// TRANSFER FORM VALIDATION

export function getTransferValidationValues(
  draft: TransferDraft,
): TransferValidationValues {
  return {
    fromAccountId: draft.fromAccountId,
    toAccountId: draft.toAccountId,
    recipientName: draft.recipient.name,
    recipientIban: draft.recipient.iban,
    title: draft.title,
    amount: draft.amount,
    date: draft.date,
  };
}

export function validateTransferForm(
  values: TransferValidationValues,
  transferType: TransferDraft["type"],
): TransferErrors {
  const errors: TransferErrors = {};

  // Sender account
  if (!values.fromAccountId) {
    errors.fromAccountId = "no_sender_account";
  }

  // Recipient data
  if (transferType === "internal") {
    if (!values.toAccountId) {
      errors.toAccountId = "no_recipient_account";
    }
  } else {
    const recipientName = values.recipientName.trim();

    if (!recipientName) {
      errors.recipientName = "no_recipient_name";
    } else if (
      recipientName.length < 2 ||
      recipientName.length > 100 ||
      !/\p{L}/u.test(recipientName)
    ) {
      errors.recipientName = "invalid_recipient_name";
    }

    const recipientIban = values.recipientIban.trim();

    if (!recipientIban) {
      errors.recipientIban = "no_iban";
    } else {
      const ibanError = validateIBAN(recipientIban);

      if (ibanError) {
        errors.recipientIban = ibanError;
      }
    }
  }

  // Transfer title
  const title = values.title.trim();

  if (!title) {
    errors.title = "no_title";
  } else if (title.length < 2 || title.length > 100) {
    errors.title = "invalid_title";
  }

  // Amount
  const amountError = validateAmount(values.amount);

  if (amountError) {
    errors.amount = amountError;
  }

  // Transfer date
  const dateError = validateDate(values.date);

  if (dateError) {
    errors.date = dateError;
  }

  return errors;
}

// TRANSFER BUSINESS VALIDATION

export function validateTransferBusinessRules(
  values: TransferValidationValues,
  transferType: TransferDraft["type"],
  accounts: readonly TransferAccount[],
): TransferErrors {
  const errors: TransferErrors = {};

  // Sender account
  const senderAccount = accounts.find(
    (account) => account.id === values.fromAccountId,
  );

  if (values.fromAccountId && !senderAccount) {
    errors.fromAccountId = "invalid_sender_account";
  } else if (senderAccount && senderAccount.status.toLowerCase() !== "active") {
    errors.fromAccountId = "sender_account_inactive";
  }

  // Internal transfer recipient account
  if (transferType === "internal" && values.toAccountId) {
    if (values.fromAccountId === values.toAccountId) {
      errors.toAccountId = "same_account";
    }

    const recipientAccount = accounts.find(
      (account) => account.id === values.toAccountId,
    );

    if (!recipientAccount) {
      errors.toAccountId = "invalid_recipient_account";
    } else if (recipientAccount.status.toLowerCase() !== "active") {
      errors.toAccountId = "recipient_account_inactive";
    }
  }

  // Sufficient funds
  if (
    senderAccount &&
    !errors.fromAccountId &&
    !validateAmount(values.amount) &&
    Number(values.amount.replace(",", ".")) > senderAccount.balance
  ) {
    errors.amount = "insufficient_funds";
  }

  // External transfer to sender's own account
  const senderIban = senderAccount?.identification?.value;

  if (
    transferType === "external" &&
    senderIban &&
    values.recipientIban &&
    !validateIBAN(values.recipientIban) &&
    normalizeIban(values.recipientIban) === normalizeIban(senderIban)
  ) {
    errors.recipientIban = "same_account";
  }

  return errors;
}

// OTP VALIDATION

export function validateOtpCode(value: string): string {
  const code = value.trim();

  if (!code) {
    return "no_otp_code";
  }

  if (!/^\d{6}$/.test(code)) {
    return "invalid_otp_code";
  }

  return "";
}
