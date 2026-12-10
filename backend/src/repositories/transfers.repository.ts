import { mockBanksPool } from "../config/mockBanksDatabase";
import {
  BankAccountRow,
  PendingOperationRow,
  PendingOperationType,
  PreparedTransfer,
  TransferRequest,
  TransferType,
} from "../types/transfer.types";
import { pool } from "../config/database";

export async function findBankAccountByIban(
  iban: string,
): Promise<BankAccountRow | null> {
  const result = await mockBanksPool.query<BankAccountRow>(
    `
            SELECT
                iban,
                holder_name,
                close_match_test_name,
                status
            FROM mock_bank_accounts
            WHERE iban = $1
            LIMIT 1
        `,
    [iban],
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
