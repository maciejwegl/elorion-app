import { mockBanksPool } from "../config/mockBanksDatabase";
import {
  BankAccountRow,
  DueScheduledTransfer,
  PendingOperationRow,
  PendingOperationType,
  PreparedTransfer,
  TransferAccountRow,
  TransferConfirmationResponse,
} from "../types/transfer.types";
import { pool } from "../config/database";
import { HttpError } from "../middleware/error.middleware";
import { getToday, isValidDate } from "../utils/dateUtils";
import { PoolClient } from "pg";

export async function findBankAccountByIban(
  iban: string,
): Promise<BankAccountRow | null> {
  const result = await mockBanksPool.query<BankAccountRow>(
    `
            SELECT
                account_number AS iban,
                holder_name,
                close_match_test_name,
                status
            FROM mock_bank_accounts
            WHERE account_number = $1
            LIMIT 1
        `,
    [iban.replace(/\s+/g, "").toUpperCase()],
  );
  return result.rows[0] ?? null;
}

export async function insertPendingOperation(
  userId: string,
  type: PendingOperationType,
  payload: PreparedTransfer,
  payloadHash: string,
  expiresAt: Date,
): Promise<PendingOperationRow> {
  const result = await pool.query(
    `
        INSERT INTO pending_operations (
            user_id,
            type, 
            payload,
            payload_hash,
            expires_at
        )
        VALUES ($1, $2, $3, $4, $5)
        RETURNING
            id,
            status,
            expires_at,
            created_at
    `,
    [userId, type, payload, payloadHash, expiresAt],
  );

  return result.rows[0];
}

export async function findPendingOperationById(
  operationId: string,
  userId: string,
): Promise<PendingOperationRow | null> {
  const result = await pool.query<PendingOperationRow>(
    `
        SELECT
            id,
            user_id,
            type,
            payload,
            payload_hash,
            status,
            expires_at,
            completed_at,
            created_at
        FROM pending_operations
        WHERE id = $1
          AND user_id = $2
        LIMIT 1
        `,
    [operationId, userId],
  );

  return result.rows[0] ?? null;
}

export async function markExpiredPendingOperation(
  operationId: string,
  userId: string,
): Promise<boolean> {
  const result = await pool.query(
    `
            UPDATE pending_operations
            SET status = 'EXPIRED'
            WHERE id = $1
              AND user_id = $2
              AND status = 'PENDING_AUTHORIZATION'
              AND expires_at <= NOW()
        `,
    [operationId, userId],
  );
  return result.rowCount === 1;
}

export async function schedulePendingOperation(
  operationId: string,
  userId: string,
  executionDate: string,
): Promise<boolean> {
  const result = await pool.query(
    `
      UPDATE pending_operations
        SET
          status = 'SCHEDULED',
          execution_date = $3
        WHERE id = $1
          AND user_id = $2
          AND status = 'PENDING_AUTHORIZATION'
          AND expires_at > NOW()
    `,
    [operationId, userId, executionDate],
  );

  return result.rowCount === 1;
}

/* ************* TRANSFER VALIDAITON *****************/

function validatePreparedTransfer(transfer: PreparedTransfer): void {
  if (
    (transfer.type !== "internal" && transfer.type !== "external") ||
    typeof transfer.sender?.name !== "string" ||
    typeof transfer.sender?.accountNumber !== "string" ||
    typeof transfer.recipient?.name !== "string" ||
    typeof transfer.recipient?.accountNumber !== "string" ||
    typeof transfer.title !== "string" ||
    transfer.title.length < 2 ||
    transfer.title.length > 140 ||
    !/^\d+(\.\d{1,2})?$/.test(transfer.amount) ||
    Number(transfer.amount) <= 0 ||
    !/^[A-Z]{3}$/.test(transfer.currency) ||
    !isValidDate(transfer.date)
  ) {
    throw new HttpError(400, "Invalid prepared transfer data.");
  }
}

function validatePendingOperation(
  operation: PendingOperationRow,
): "VALID" | "EXPIRED" {
  const expectedType =
    operation.payload.type === "external"
      ? "EXTERNAL_TRANSFER"
      : "INTERNAL_TRANSFER";

  if (operation.type !== expectedType) {
    throw new HttpError(409, "Transfer operation type mismatch.");
  }

  if (
    operation.status !== "PENDING_AUTHORIZATION" &&
    operation.status !== "SCHEDULED"
  ) {
    throw new HttpError(409, "Transfer cannot be executed.");
  }

  if (
    operation.status === "PENDING_AUTHORIZATION" &&
    operation.expires_at.getTime() <= Date.now()
  ) {
    return "EXPIRED";
  }

  if (operation.payload.date > getToday()) {
    throw new HttpError(409, "Incorrect transfer execution date.");
  }

  return "VALID";
}

async function getTransferAccounts(
  client: PoolClient,
  userId: string,
  transfer: PreparedTransfer,
): Promise<TransferAccountRow[]> {
  const accountNumbers = [
    transfer.sender.accountNumber,
    ...(transfer.type === "internal" ? [transfer.recipient.accountNumber] : []),
  ];

  const result = await client.query<TransferAccountRow>(
    `
      SELECT id, name, identification_value, currency, balance, status
      FROM accounts
      WHERE user_id = $1
        AND identification_value = ANY($2::text[])
      ORDER BY id
      FOR UPDATE
    `,
    [userId, accountNumbers],
  );

  return result.rows;
}

function findTransferAccount(
  accounts: TransferAccountRow[],
  accountNumber: string,
): TransferAccountRow | null {
  const matches = accounts.filter(
    (account) => account.identification_value === accountNumber,
  );

  if (matches.length > 1) {
    throw new HttpError(409, "Account number is ambiguous.");
  }

  return matches[0] ?? null;
}

function validateTransferAccounts(
  accounts: TransferAccountRow[],
  transfer: PreparedTransfer,
): {
  sourceAccount: TransferAccountRow;
  targetAccount: TransferAccountRow | null;
} {
  const sourceAccount = findTransferAccount(
    accounts,
    transfer.sender.accountNumber,
  );

  if (!sourceAccount) {
    throw new HttpError(404, "Source account not found.");
  }

  if (sourceAccount.status !== "ACTIVE") {
    throw new HttpError(409, "Source account is not active.");
  }

  if (sourceAccount.currency !== transfer.currency) {
    throw new HttpError(409, "Source account currency has changed.");
  }

  let targetAccount: TransferAccountRow | null = null;

  if (transfer.type === "internal") {
    targetAccount = findTransferAccount(
      accounts,
      transfer.recipient.accountNumber,
    );

    if (!targetAccount) {
      throw new HttpError(404, "Target account not found.");
    }

    if (sourceAccount.id === targetAccount.id) {
      throw new HttpError(400, "Source and target accounts must be different.");
    }

    if (targetAccount.status !== "ACTIVE") {
      throw new HttpError(409, "Target account is not active.");
    }

    if (sourceAccount.currency === targetAccount.currency) {
      if (transfer.conversion !== null) {
        throw new HttpError(409, "Unexpected currency conversion.");
      }
    } else {
      const conversion = transfer.conversion;

      if (
        !conversion ||
        conversion.fromCurrency !== sourceAccount.currency ||
        conversion.toCurrency !== targetAccount.currency ||
        Number(conversion.sourceAmount) !== Number(transfer.amount) ||
        !Number.isFinite(Number(conversion.targetAmount)) ||
        Number(conversion.targetAmount) <= 0 ||
        !Number.isFinite(Number(conversion.exchangeRate)) ||
        Number(conversion.exchangeRate) <= 0
      ) {
        throw new HttpError(409, "Invalid currency conversion data.");
      }
    }
  } else if (transfer.conversion !== null) {
    throw new HttpError(409, "External transfer cannot contain conversion.");
  }

  return { sourceAccount, targetAccount };
}

// Save transfer

async function executeTransfer(
  client: PoolClient,
  transferId: string,
  userId: string,
  transfer: PreparedTransfer,
  sourceAccount: TransferAccountRow,
  targetAccount: TransferAccountRow | null,
): Promise<void> {
  const amount = transfer.amount;

  const debitResult = await client.query(
    `
      UPDATE accounts
      SET balance = balance - $3::numeric
      WHERE id = $1
        AND user_id = $2
        AND status = 'ACTIVE'
        AND balance >= $3::numeric
      RETURNING id
    `,
    [sourceAccount.id, userId, amount],
  );

  if (debitResult.rowCount !== 1) {
    throw new HttpError(409, "Insufficient funds.");
  }

  await client.query(
    `
      INSERT INTO transactions (
        user_id,
        account_id,
        sender_name,
        sender_account_number,
        recipient_name,
        recipient_account_number,
        title,
        type,
        account_name,
        amount,
        currency,
        date,
        transfer_id
      )
      VALUES (
        $1, $2, $3, $4, $5, $6, $7,
        'outgoing-transfer',
        $8, -$9::numeric, $10,
        ($11::date::timestamp AT TIME ZONE 'Europe/Warsaw'),
        $12
      )
    `,
    [
      userId,
      sourceAccount.id,
      transfer.sender.name,
      transfer.sender.accountNumber,
      transfer.recipient.name,
      transfer.recipient.accountNumber,
      transfer.title,
      sourceAccount.name,
      amount,
      sourceAccount.currency,
      transfer.date,
      transferId,
    ],
  );

  if (!targetAccount) {
    return;
  }

  const targetAmount = transfer.conversion
    ? transfer.conversion.targetAmount
    : amount;

  const creditResult = await client.query(
    `
      UPDATE accounts
      SET balance = balance + $3::numeric
      WHERE id = $1
        AND user_id = $2
        AND status = 'ACTIVE'
    `,
    [targetAccount.id, userId, targetAmount],
  );

  if (creditResult.rowCount !== 1) {
    throw new HttpError(409, "Target account could not be credited.");
  }

  await client.query(
    `
      INSERT INTO transactions (
        user_id,
        account_id,
        sender_name,
        sender_account_number,
        recipient_name,
        recipient_account_number,
        title,
        type,
        account_name,
        amount,
        currency,
        date,
        transfer_id,
        exchange_rate,
        original_amount,
        original_currency
      )
      VALUES (
        $1, $2, $3, $4, $5, $6, $7,
        'incoming-transfer',
        $8, $9::numeric, $10,
        ($11::date::timestamp AT TIME ZONE 'Europe/Warsaw'),
        $12, $13, $14, $15
      )
    `,
    [
      userId,
      targetAccount.id,
      transfer.sender.name,
      transfer.sender.accountNumber,
      transfer.recipient.name,
      transfer.recipient.accountNumber,
      transfer.title,
      targetAccount.name,
      targetAmount,
      targetAccount.currency,
      transfer.date,
      transferId,
      transfer.conversion?.exchangeRate ?? null,
      transfer.conversion ? amount : null,
      transfer.conversion ? sourceAccount.currency : null,
    ],
  );
}

// Mark operation as completed

async function completePendingOperation(
  client: PoolClient,
  transferId: string,
): Promise<void> {
  const result = await client.query(
    `
      UPDATE pending_operations
      SET status = 'COMPLETED',
          completed_at = NOW()
      WHERE id = $1
        AND status IN ('PENDING_AUTHORIZATION', 'SCHEDULED')
    `,
    [transferId],
  );

  if (result.rowCount !== 1) {
    throw new HttpError(409, "Transfer could not be completed.");
  }
}

export async function finalizeTransfer(
  transferId: string,
  userId: string,
): Promise<TransferConfirmationResponse> {
  const client = await pool.connect();
  let transactionStarted = false;

  try {
    await client.query("BEGIN");
    transactionStarted = true;

    const result = await client.query<PendingOperationRow>(
      `
        SELECT
          id,
          user_id,
          type,
          payload,
          payload_hash,
          status,
          expires_at,
          completed_at,
          created_at
        FROM pending_operations
        WHERE id = $1 AND user_id = $2
        FOR UPDATE
      `,
      [transferId, userId],
    );

    const operation = result.rows[0];

    if (!operation) {
      throw new HttpError(404, "Transfer not found.");
    }

    const operationStatus = validatePendingOperation(operation);

    try {
      if (operationStatus === "EXPIRED") {
        await client.query(
          `
            UPDATE pending_operations
            SET status = 'EXPIRED'
            WHERE id = $1
          `,
          [transferId],
        );

        await client.query("COMMIT");
        transactionStarted = false;

        throw new HttpError(410, "Transfer authorization has expired.");
      }

      const transfer = operation.payload;

      validatePreparedTransfer(transfer);

      const accounts = await getTransferAccounts(client, userId, transfer);

      const { sourceAccount, targetAccount } = validateTransferAccounts(
        accounts,
        transfer,
      );

      await executeTransfer(
        client,
        transferId,
        userId,
        transfer,
        sourceAccount,
        targetAccount,
      );

      await completePendingOperation(client, transferId);

      await client.query("COMMIT");
      transactionStarted = false;

      return {
        transferId,
        status: "COMPLETED",
        challengeId: null,
        requiresOtp: false,
      };
    } catch (error) {
      if (operation.status === "SCHEDULED" && error instanceof HttpError) {
        await client.query(
          `
            UPDATE pending_operations
            SET status = 'REJECTED'
            WHERE id = $1
            AND status = 'SCHEDULED'
          `,
          [transferId],
        );

        await client.query("COMMIT");
        transactionStarted = false;
      }

      throw error;
    }
  } catch (error) {
    if (transactionStarted) {
      await client.query("ROLLBACK");
    }

    throw error;
  } finally {
    client.release();
  }
}

export async function findDueScheduledTransfers(
  today: string,
  limit: number = 50,
): Promise<DueScheduledTransfer[]> {
  const result = await pool.query<DueScheduledTransfer>(
    `
      SELECT id, user_id
      FROM pending_operations
      WHERE status = 'SCHEDULED'
      AND execution_date <= $1::date
      ORDER BY execution_date ASC, created_at ASC
      LIMIT $2
    `,
    [today, limit],
  );

  return result.rows;
}
